const { query, queryOne, run, saveDB } = require('../db/database');
const { getStockBalances, getWeightedAverageCost } = require('./inventoryService');

const VARIANCE_TOLERANCE_PCT = 3.0; // 3% tolerance threshold

/**
 * Retrieve recipe details with standard BOM materials
 */
async function getRecipeDetails(recipeId) {
    const recipe = await queryOne(`
        SELECT r.*, i.name AS product_name, i.code AS product_code, i.unit AS product_unit, i.selling_price
        FROM bom_recipes r
        JOIN items i ON r.product_id = i.id
        WHERE r.id = ?
    `, [recipeId]);

    if (!recipe) throw new Error(`Recipe ${recipeId} not found`);

    const items = await query(`
        SELECT bi.*, i.name AS item_name, i.code AS item_code, i.category, i.unit,
               COALESCE((
                   SELECT sl.unit_rate 
                   FROM stock_ledger sl 
                   WHERE sl.item_id = bi.item_id AND sl.unit_rate > 0 
                   ORDER BY sl.id DESC LIMIT 1
               ), 0.0) AS latest_rate
        FROM bom_items bi
        JOIN items i ON bi.item_id = i.id
        WHERE bi.recipe_id = ?
    `, [recipeId]);

    return { ...recipe, items };
}

/**
 * Execute a production run:
 * - Records production run
 * - Issues materials to stock_ledger (reducing raw/packaging stock)
 * - Adds finished goods to stock_ledger (increasing finished stock)
 * - Computes planned vs actual variance
 * - Allocates overheads (labour, power) and computes cost per packet
 */
async function recordProductionRun({
    recipe_id,
    batch_size = 1.0,
    run_date,
    actual_good_packets,
    damaged_pouches = 0,
    cartons_used = 0,
    labour_cost = 0,
    overhead_cost = 0,
    material_inputs = [], // array of { item_id, actual_quantity }
    costing_method = 'weighted_average',
    supervisor_id = null,
    notes = ''
}) {
    const recipe = await getRecipeDetails(recipe_id);
    const expectedYield = Math.round(recipe.expected_yield_packets * batch_size);
    const actualGood = parseInt(actual_good_packets, 10);
    const damaged = parseInt(damaged_pouches, 10) || 0;
    const cartons = parseInt(cartons_used, 10) || 0;
    const dateStr = run_date || new Date().toISOString().split('T')[0];

    // Compute yield variance %
    const yieldVariancePct = Number((((actualGood - expectedYield) / expectedYield) * 100).toFixed(2));
    const isYieldFlagged = Math.abs(yieldVariancePct) > VARIANCE_TOLERANCE_PCT;

    // Generate run number
    const countRow = await queryOne(`SELECT COUNT(*) as cnt FROM production_runs`);
    const runNumber = `RUN/${new Date().getFullYear()}/${String(countRow.cnt + 1).padStart(4, '0')}`;
    const batchNumber = `BATCH-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(countRow.cnt + 1).padStart(3, '0')}`;
    const expiryDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 90 days shelf life

    // Insert initial production run header
    const { lastId: runId } = await run(
        `INSERT INTO production_runs (
            run_number, recipe_id, product_id, run_date, batch_size,
            expected_yield, actual_good_packets, damaged_pouches, cartons_used,
            yield_variance_pct, labour_cost, overhead_cost, costing_method,
            supervisor_id, batch_number, expiry_date, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [
            runNumber, recipe_id, recipe.product_id, dateStr, batch_size,
            expectedYield, actualGood, damaged, cartons,
            yieldVariancePct, labour_cost, overhead_cost, costing_method,
            supervisor_id, batchNumber, expiryDate, notes
        ]
    );

    // Process materials consumption
    let totalMaterialCost = 0;
    const runMaterialsProcessed = [];

    // Map input materials for quick lookup
    const inputMap = {};
    for (const inp of material_inputs) {
        inputMap[inp.item_id] = parseFloat(inp.actual_quantity);
    }

    for (const bomItem of recipe.items) {
        const plannedQty = Number((bomItem.standard_quantity * batch_size).toFixed(4));
        let actualQty = plannedQty;

        // Custom inputs or damaged/cartons adjustments
        if (inputMap[bomItem.item_id] !== undefined) {
            actualQty = inputMap[bomItem.item_id];
        } else if (bomItem.unit === 'piece' && bomItem.item_code.includes('POUCH')) {
            // Pouches consumed = actual good packets + damaged scrap
            actualQty = actualGood + damaged;
        } else if (bomItem.unit === 'piece' && bomItem.item_code.includes('CARTON')) {
            actualQty = cartons > 0 ? cartons : Math.ceil(actualGood / 20);
        }

        // Material rate based on chosen costing method
        let unitRate = 0;
        if (costing_method === 'weighted_average') {
            unitRate = await getWeightedAverageCost(bomItem.item_id);
        } else {
            // Last purchase or opening rate
            unitRate = bomItem.latest_rate || 0;
        }

        const materialCost = Number((actualQty * unitRate).toFixed(2));
        totalMaterialCost += materialCost;

        // Consumption variance %
        const variancePct = Number((((actualQty - plannedQty) / plannedQty) * 100).toFixed(2));
        const isFlagged = Math.abs(variancePct) > VARIANCE_TOLERANCE_PCT ? 1 : 0;

        await run(
            `INSERT INTO production_run_materials (
                run_id, item_id, planned_quantity, actual_quantity, unit, unit_rate, total_cost, variance_pct, is_flagged
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [runId, bomItem.item_id, plannedQty, actualQty, bomItem.unit, unitRate, materialCost, variancePct, isFlagged]
        );

        // Deduct material from stock ledger
        const stockInfo = await getStockBalances(bomItem.item_id);
        const currentBal = stockInfo ? stockInfo.current_balance : 0;
        const newBal = Number((currentBal - actualQty).toFixed(4));

        await run(
            `INSERT INTO stock_ledger (
                transaction_date, item_id, movement_type, reference_type, reference_id,
                quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at
            ) VALUES (?, ?, 'production_issue', 'production_run', ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
            [dateStr, bomItem.item_id, runNumber, -actualQty, newBal, unitRate, -materialCost, batchNumber, '']
        );

        runMaterialsProcessed.push({
            item_id: bomItem.item_id,
            item_name: bomItem.item_name,
            unit: bomItem.unit,
            planned_qty: plannedQty,
            actual_qty: actualQty,
            unit_rate: unitRate,
            cost: materialCost,
            variance_pct: variancePct,
            is_flagged: isFlagged === 1
        });
    }

    // Add Finished Goods to stock ledger
    const fgStockInfo = await getStockBalances(recipe.product_id);
    const currentFgBal = fgStockInfo ? fgStockInfo.current_balance : 0;
    const newFgBal = Number((currentFgBal + actualGood).toFixed(4));

    const totalOverheads = Number((parseFloat(labour_cost) + parseFloat(overhead_cost)).toFixed(2));
    const totalRunCost = Number((totalMaterialCost + totalOverheads).toFixed(2));
    const costPerPacket = actualGood > 0 ? Number((totalRunCost / actualGood).toFixed(2)) : 0;

    await run(
        `INSERT INTO stock_ledger (
            transaction_date, item_id, movement_type, reference_type, reference_id,
            quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at
        ) VALUES (?, ?, 'production_receipt', 'production_run', ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [dateStr, recipe.product_id, runNumber, actualGood, newFgBal, costPerPacket, totalRunCost, batchNumber, expiryDate]
    );

    // Update run totals
    await run(
        `UPDATE production_runs 
         SET material_cost = ?, total_run_cost = ?, cost_per_packet = ?
         WHERE id = ?`,
        [totalMaterialCost, totalRunCost, costPerPacket, runId]
    );

    saveDB();

    const sellingPrice = recipe.selling_price || 50.0;
    const grossMarginAmount = Number((sellingPrice - costPerPacket).toFixed(2));
    const grossMarginPct = Number(((grossMarginAmount / sellingPrice) * 100).toFixed(2));

    return {
        run_id: runId,
        run_number: runNumber,
        batch_number: batchNumber,
        product_name: recipe.product_name,
        expected_yield: expectedYield,
        actual_good_packets: actualGood,
        yield_variance_pct: yieldVariancePct,
        is_yield_flagged: isYieldFlagged,
        damaged_pouches: damaged,
        cartons_used: cartons,
        materials: runMaterialsProcessed,
        material_cost: totalMaterialCost,
        labour_cost: parseFloat(labour_cost),
        overhead_cost: parseFloat(overhead_cost),
        total_overheads: totalOverheads,
        total_run_cost: totalRunCost,
        cost_per_packet: costPerPacket,
        selling_price: sellingPrice,
        margin_per_packet: grossMarginAmount,
        margin_pct: grossMarginPct,
        fg_new_balance: newFgBal
    };
}

/**
 * Get all production runs with material breakdown and variance
 */
async function getProductionRuns() {
    const runs = await query(`
        SELECT pr.*, i.name AS product_name, i.code AS product_code, u.full_name AS supervisor_name
        FROM production_runs pr
        JOIN items i ON pr.product_id = i.id
        LEFT JOIN users u ON pr.supervisor_id = u.id
        ORDER BY pr.id DESC
    `);

    for (const r of runs) {
        r.materials = await query(`
            SELECT prm.*, i.name AS item_name, i.code AS item_code
            FROM production_run_materials prm
            JOIN items i ON prm.item_id = i.id
            WHERE prm.run_id = ?
        `, [r.id]);
    }

    return runs;
}

module.exports = {
    getRecipeDetails,
    recordProductionRun,
    getProductionRuns,
    VARIANCE_TOLERANCE_PCT
};
