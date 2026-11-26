const { query, queryOne, run, saveDB } = require('../db/database');

/**
 * Returns current stock balance for all items or a specific item,
 * strictly derived from the stock_ledger.
 */
async function getStockBalances(itemId = null) {
    let sql = `
        SELECT 
            i.id,
            i.code,
            i.name,
            i.category,
            i.unit,
            i.hsn_code,
            i.reorder_level,
            i.selling_price,
            COALESCE(SUM(sl.quantity_change), 0.0) AS current_balance,
            COALESCE((
                SELECT sl2.running_balance 
                FROM stock_ledger sl2 
                WHERE sl2.item_id = i.id 
                ORDER BY sl2.id DESC LIMIT 1
            ), 0.0) AS last_running_balance,
            COALESCE((
                SELECT sl3.unit_rate 
                FROM stock_ledger sl3 
                WHERE sl3.item_id = i.id AND sl3.unit_rate > 0 
                ORDER BY sl3.id DESC LIMIT 1
            ), 0.0) AS latest_rate
        FROM items i
        LEFT JOIN stock_ledger sl ON sl.item_id = i.id
    `;

    const params = [];
    if (itemId) {
        sql += ` WHERE i.id = ? GROUP BY i.id`;
        params.push(itemId);
        return await queryOne(sql, params);
    } else {
        sql += ` GROUP BY i.id ORDER BY i.category, i.name`;
        return await query(sql);
    }
}

/**
 * Reconciles and verifies that SUM(quantity_change) matches last running_balance
 */
async function verifyLedgerIntegrity() {
    const balances = await getStockBalances();
    const discrepancies = [];
    for (const b of balances) {
        const sumDiff = Math.abs(b.current_balance - b.last_running_balance);
        if (sumDiff > 0.0001) {
            discrepancies.push({
                item: b.name,
                sum_change: b.current_balance,
                last_running_balance: b.last_running_balance
            });
        }
    }
    return {
        is_consistent: discrepancies.length === 0,
        discrepancies
    };
}

/**
 * Get full stock ledger movements, optionally filtered by item_id and date range
 */
async function getStockLedger(itemId = null, startDate = null, endDate = null) {
    let sql = `
        SELECT 
            sl.id,
            sl.transaction_date,
            sl.item_id,
            i.code AS item_code,
            i.name AS item_name,
            i.category,
            i.unit,
            sl.movement_type,
            sl.reference_type,
            sl.reference_id,
            sl.quantity_change,
            sl.running_balance,
            sl.unit_rate,
            sl.total_value,
            sl.batch_number,
            sl.expiry_date,
            sl.created_at
        FROM stock_ledger sl
        JOIN items i ON sl.item_id = i.id
        WHERE 1=1
    `;
    const params = [];
    if (itemId) {
        sql += ` AND sl.item_id = ?`;
        params.push(itemId);
    }
    if (startDate) {
        sql += ` AND sl.transaction_date >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        sql += ` AND sl.transaction_date <= ?`;
        params.push(endDate);
    }
    sql += ` ORDER BY sl.id ASC`;
    return await query(sql, params);
}

/**
 * Record a raw material or packaging purchase.
 * Updates stock_ledger atomically.
 */
async function recordPurchase({ supplier_id, item_id, quantity, unit_rate, purchase_date, notes }) {
    const item = await queryOne(`SELECT * FROM items WHERE id = ?`, [item_id]);
    if (!item) throw new Error(`Item ${item_id} not found`);

    const qty = parseFloat(quantity);
    const rate = parseFloat(unit_rate);
    const totalAmount = Number((qty * rate).toFixed(2));
    const dateStr = purchase_date || new Date().toISOString().split('T')[0];

    // Generate purchase number
    const countRow = await queryOne(`SELECT COUNT(*) as cnt FROM purchases`);
    const purchaseNumber = `PO/${new Date().getFullYear()}/${String(countRow.cnt + 1).padStart(4, '0')}`;

    const { lastId: purchaseId } = await run(
        `INSERT INTO purchases (purchase_number, supplier_id, purchase_date, item_id, quantity, unit_rate, total_amount, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [purchaseNumber, supplier_id, dateStr, item_id, qty, rate, totalAmount, notes || '']
    );

    // Current stock balance
    const stockInfo = await getStockBalances(item_id);
    const currentBal = stockInfo ? stockInfo.current_balance : 0;
    const newBal = Number((currentBal + qty).toFixed(4));

    // Stock ledger movement
    await run(
        `INSERT INTO stock_ledger (transaction_date, item_id, movement_type, reference_type, reference_id, quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at)
         VALUES (?, ?, 'purchase', 'purchase', ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [dateStr, item_id, purchaseNumber, qty, newBal, rate, totalAmount, `BATCH-PUR-${purchaseId}`, '']
    );

    saveDB();

    return {
        purchase_id: purchaseId,
        purchase_number: purchaseNumber,
        item_name: item.name,
        quantity: qty,
        unit_rate: rate,
        total_amount: totalAmount,
        new_balance: newBal
    };
}

/**
 * Calculates current weighted average cost for an item based on ledger inflows
 */
async function getWeightedAverageCost(itemId) {
    const inflows = await query(
        `SELECT quantity_change, unit_rate, total_value 
         FROM stock_ledger 
         WHERE item_id = ? AND quantity_change > 0 AND unit_rate > 0`,
        [itemId]
    );

    let totalQty = 0;
    let totalVal = 0;
    for (const inf of inflows) {
        totalQty += inf.quantity_change;
        totalVal += (inf.quantity_change * inf.unit_rate);
    }

    if (totalQty === 0) {
        const item = await queryOne(`SELECT * FROM items WHERE id = ?`, [itemId]);
        return item ? item.selling_price : 0;
    }
    return Number((totalVal / totalQty).toFixed(4));
}

module.exports = {
    getStockBalances,
    getStockLedger,
    verifyLedgerIntegrity,
    recordPurchase,
    getWeightedAverageCost
};
