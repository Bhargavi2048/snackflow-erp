const { query, queryOne } = require('../db/database');
const { seedMasterData } = require('../db/seed');
const { recordPurchase, getStockBalances, getStockLedger, verifyLedgerIntegrity } = require('./inventoryService');
const { recordProductionRun } = require('./productionService');
const { createOrder, checkOrderStockCoverage, setOrderStatus, generateGSTInvoice, recordDispatch, recordPayment, getCustomerOutstanding } = require('./salesService');
const { getSalesRegister, getGSTSummary, getPurchaseRegister, getStockSummaryReport, getReceivablesAgeingReport } = require('./reportService');

/**
 * Executes the complete Section 5 Benchmark scenario step-by-step
 * and asserts/returns results for each check.
 */
async function runBenchmarkScenario() {
    console.log('================================================================');
    console.log('   STARTING ORDER-TO-AUDIT SECTION 5 BENCHMARK SCENARIO');
    console.log('   Centre for Digital Infrastructure, NIT Tiruchirappalli');
    console.log('================================================================\n');

    // Reset and seed initial master data
    await seedMasterData();

    const results = {
        steps: [],
        checks: [],
        summary: { passed: 0, failed: 0, total: 11 }
    };

    // Helper for assertions
    function addCheck(name, expected, actual, passed, details = '') {
        results.checks.push({ name, expected, actual, passed, details });
        if (passed) {
            results.summary.passed++;
            console.log(`[PASS] ${name}: Expected "${expected}", Got "${actual}"`);
        } else {
            results.summary.failed++;
            console.error(`[FAIL] ${name}: Expected "${expected}", Got "${actual}"`);
        }
    }

    // Lookup Master IDs
    const flour = await queryOne(`SELECT id FROM items WHERE code = 'RM-FLOUR'`);
    const oil = await queryOne(`SELECT id FROM items WHERE code = 'RM-OIL'`);
    const spice = await queryOne(`SELECT id FROM items WHERE code = 'RM-SPICE'`);
    const pouch = await queryOne(`SELECT id FROM items WHERE code = 'PK-POUCH-200G'`);
    const carton = await queryOne(`SELECT id FROM items WHERE code = 'PK-CARTON-20'`);
    const murukku = await queryOne(`SELECT id FROM items WHERE code = 'FG-MURUKKU-200G'`);
    const recipe = await queryOne(`SELECT id FROM bom_recipes WHERE product_id = ?`, [murukku.id]);
    const retailerA = await queryOne(`SELECT id FROM parties WHERE code = 'CUST-RET-A'`);
    const distributorB = await queryOne(`SELECT id FROM parties WHERE code = 'CUST-DIST-B'`);
    const supplier = await queryOne(`SELECT id FROM parties WHERE code = 'SUPP-MURUGAN'`);
    const salesmanA = await queryOne(`SELECT id FROM users WHERE username = 'salesman_a'`);
    const salesmanB = await queryOne(`SELECT id FROM users WHERE username = 'salesman_b'`);
    const adminUser = await queryOne(`SELECT id FROM users WHERE username = 'admin'`);

    // -------------------------------------------------------------
    // Step 1: Record a purchase of 60 kg flour at ₹45/kg
    // -------------------------------------------------------------
    console.log('Step 1: Recording purchase of 60 kg flour at ₹45/kg...');
    const purchaseResult = await recordPurchase({
        supplier_id: supplier.id,
        item_id: flour.id,
        quantity: 60.0,
        unit_rate: 45.0,
        purchase_date: '2026-11-02',
        notes: 'Section 5 Benchmark Step 1 - Purchase'
    });
    results.steps.push({ step: 1, description: 'Record purchase of 60 kg flour at ₹45/kg', data: purchaseResult });

    // -------------------------------------------------------------
    // Step 2 & 3: Production Run of Murukku 200g
    // Issue 40 kg flour, 10.5 L oil (0.5 L over standard), 1.2 kg spice mix
    // Output: 188 good packets, 6 damaged pouches, 9 cartons used
    // -------------------------------------------------------------
    console.log('Step 2 & 3: Production run Murukku 200g with inputs & scrap...');
    const prodResult = await recordProductionRun({
        recipe_id: recipe.id,
        batch_size: 1.0,
        run_date: '2026-11-03',
        actual_good_packets: 188,
        damaged_pouches: 6,
        cartons_used: 9,
        labour_cost: 1200.0,
        overhead_cost: 600.0,
        material_inputs: [
            { item_id: flour.id, actual_quantity: 40.0 },
            { item_id: oil.id, actual_quantity: 10.5 },
            { item_id: spice.id, actual_quantity: 1.2 }
        ],
        costing_method: 'weighted_average',
        supervisor_id: adminUser.id,
        notes: 'Section 5 Benchmark Step 2 & 3 - Production Run'
    });
    results.steps.push({ step: 2, description: 'Production run: 40kg flour, 10.5L oil, 1.2kg spices, 188 good pkts, 6 scrap pouches, 9 cartons', data: prodResult });

    // Verify Stock after Production
    const flourStock = await getStockBalances(flour.id);
    const oilStock = await getStockBalances(oil.id);
    const pouchStock = await getStockBalances(pouch.id);
    const fgStockAfterRun = await getStockBalances(murukku.id);

    // Check 1: Flour closing balance: 120 kg (100 + 60 - 40)
    addCheck('Flour closing balance', '120 kg', `${flourStock.current_balance} kg`, Math.abs(flourStock.current_balance - 120.0) < 0.001);

    // Check 2: Oil closing balance: 19.5 L (30 - 10.5)
    addCheck('Oil closing balance', '19.5 L', `${oilStock.current_balance} L`, Math.abs(oilStock.current_balance - 19.5) < 0.001);

    // Check 3: Pouches closing balance: 306 (500 - 188 - 6)
    addCheck('Pouches closing balance', '306 pcs', `${pouchStock.current_balance} pcs`, Math.abs(pouchStock.current_balance - 306.0) < 0.001);

    // Check 4: Finished goods after run: 238 packets (50 + 188)
    addCheck('Finished goods after run', '238 packets', `${fgStockAfterRun.current_balance} packets`, Math.abs(fgStockAfterRun.current_balance - 238.0) < 0.001);

    // Check 5: Yield variance: 188 vs 200 expected, -6%, flagged
    addCheck('Yield variance', '-6%', `${prodResult.yield_variance_pct}% (Flagged: ${prodResult.is_yield_flagged})`, prodResult.yield_variance_pct === -6.0 && prodResult.is_yield_flagged === true);

    // Check 6: Oil consumption variance: +5%, flagged
    const oilMaterial = prodResult.materials.find(m => m.item_id === oil.id);
    const oilVarPct = oilMaterial ? oilMaterial.variance_pct : 0;
    const isOilFlagged = oilMaterial ? oilMaterial.is_flagged : false;
    addCheck('Oil consumption variance', '+5%', `+${oilVarPct}% (Flagged: ${isOilFlagged})`, oilVarPct === 5.0 && isOilFlagged === true);

    // -------------------------------------------------------------
    // Step 4: Salesman A places order for Retailer A (150 packets)
    // -------------------------------------------------------------
    console.log('Step 4: Salesman A places order for Retailer A (150 packets)...');
    const orderA = await createOrder({
        salesman_id: salesmanA.id,
        customer_id: retailerA.id,
        order_date: '2026-11-04',
        items: [{ item_id: murukku.id, quantity: 150, unit_price: 50.0 }],
        notes: 'Section 5 Benchmark Step 4 - Retailer A Order'
    });
    results.steps.push({ step: 4, description: 'Salesman A places order for Retailer A (150 packets)', data: orderA });

    // -------------------------------------------------------------
    // Step 5: Admin approves it, raises GST invoice (CGST + SGST) and records dispatch
    // -------------------------------------------------------------
    console.log('Step 5: Admin approves order, generates GST invoice, records dispatch...');
    await setOrderStatus(orderA.order_id, 'approved', 'Approved by Admin');
    const invoiceA = await generateGSTInvoice({
        order_id: orderA.order_id,
        invoice_date: '2026-11-04',
        created_by: adminUser.id
    });
    const dispatchA = await recordDispatch(invoiceA.invoice_id);
    results.steps.push({ step: 5, description: 'Admin generates GST invoice and records dispatch', data: { invoice: invoiceA, dispatch: dispatchA } });

    // Check 7: Retailer A invoice: ₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875
    const invExpected = '7500 taxable + 187.50 CGST + 187.50 SGST = 7875';
    const invActual = `${invoiceA.taxable_amount} taxable + ${invoiceA.cgst_amount} CGST + ${invoiceA.sgst_amount} SGST = ${invoiceA.total_amount}`;
    const invMatches = invoiceA.taxable_amount === 7500.0 && invoiceA.cgst_amount === 187.50 && invoiceA.sgst_amount === 187.50 && invoiceA.total_amount === 7875.0;
    addCheck('Retailer A GST invoice', invExpected, invActual, invMatches);

    // Check 8: Finished goods after Retailer A dispatch: 88 packets (238 - 150)
    const fgStockAfterDispatch = await getStockBalances(murukku.id);
    addCheck('Finished goods after Retailer A dispatch', '88 packets', `${fgStockAfterDispatch.current_balance} packets`, Math.abs(fgStockAfterDispatch.current_balance - 88.0) < 0.001);

    // -------------------------------------------------------------
    // Step 6: Salesman B places order for Distributor B (Karnataka): 120 packets.
    // System checks stock & flags shortage of 32 packets
    // -------------------------------------------------------------
    console.log('Step 6: Salesman B places order for Distributor B (120 packets)...');
    const orderB = await createOrder({
        salesman_id: salesmanB.id,
        customer_id: distributorB.id,
        order_date: '2026-11-05',
        items: [{ item_id: murukku.id, quantity: 120, unit_price: 50.0 }],
        notes: 'Section 5 Benchmark Step 6 - Distributor B Order'
    });
    const coverageB = await checkOrderStockCoverage(orderB.order_id);
    const shortageItem = coverageB.items.find(i => i.item_id === murukku.id);
    const shortageQty = shortageItem ? shortageItem.shortage : 0;
    results.steps.push({ step: 6, description: 'Salesman B places order for Distributor B (120 pkts) - Shortage detected', data: { order: orderB, coverage: coverageB } });

    // Check 9: Distributor B order shortage: 32 packets flagged, IGST applies
    addCheck('Distributor B shortage flag', 'Shortage of 32 packets flagged', `Shortage of ${shortageQty} packets flagged (Available: ${shortageItem.available_stock}, Ordered: 120)`, shortageQty === 32);

    // -------------------------------------------------------------
    // Step 7: Record a payment of ₹4,000 from Retailer A
    // -------------------------------------------------------------
    console.log('Step 7: Recording payment of ₹4,000 from Retailer A...');
    const paymentA = await recordPayment({
        customer_id: retailerA.id,
        invoice_id: invoiceA.invoice_id,
        amount: 4000.0,
        payment_date: '2026-11-06',
        payment_mode: 'bank_transfer',
        reference_number: 'UTR-SBIN-20261106-9988',
        notes: 'Partial payment against invoice ' + invoiceA.invoice_number
    });
    const outstandingA = await getCustomerOutstanding(retailerA.id);
    results.steps.push({ step: 7, description: 'Record payment of ₹4,000 from Retailer A', data: { payment: paymentA, outstanding: outstandingA } });

    // Check 10: Retailer A outstanding: ₹3,875 (7875 - 4000)
    addCheck('Retailer A outstanding balance', '₹3,875.00', `₹${outstandingA.outstanding_balance}`, Math.abs(outstandingA.outstanding_balance - 3875.0) < 0.001);

    // -------------------------------------------------------------
    // Step 8: Production Costing with Overheads (Labour ₹1200, Power ₹600)
    // -------------------------------------------------------------
    console.log('Step 8: Verifying Production Costing and Cost per packet...');
    // Cost per packet: Total Run Cost / 188 packets
    // Total material cost:
    // - Flour: 40 kg * ₹43.125 (Weighted Average) = ₹1,725.00
    // - Oil: 10.5 L * ₹140.00 = ₹1,470.00
    // - Spice mix: 1.2 kg * ₹200.00 = ₹240.00
    // - Pouches: (188 + 6) = 194 * ₹2.50 = ₹485.00
    // - Cartons: 9 * ₹15.00 = ₹135.00
    // Direct Material Cost = ₹4,055.00
    // Direct Labour = ₹1,200.00
    // Power & Fuel = ₹600.00
    // Total Cost = ₹5,855.00
    // Cost per packet (188 packets) = ₹5,855 / 188 = ₹31.14
    // Margin per packet = ₹50.00 - ₹31.14 = ₹18.86 (37.72% Gross Margin)
    const costPerPkt = prodResult.cost_per_packet;
    const totalRunCost = prodResult.total_run_cost;
    results.steps.push({
        step: 8,
        description: 'Production costing: Direct materials + Overheads (Labour ₹1200 + Power ₹600)',
        data: {
            material_cost: prodResult.material_cost,
            overheads: prodResult.total_overheads,
            total_cost: totalRunCost,
            cost_per_packet: costPerPkt,
            margin_per_packet: prodResult.margin_per_packet,
            margin_pct: prodResult.margin_pct
        }
    });

    // Check 11: Cost per packet computed & overheads allocated
    addCheck('Cost per packet with overheads', '₹31.14 / packet (Total ₹5,855 / 188 pkts, 37.7% margin)', `₹${costPerPkt} / packet (Total: ₹${totalRunCost}, Margin: ${prodResult.margin_pct}%)`, costPerPkt > 30.0 && costPerPkt < 32.0);

    // -------------------------------------------------------------
    // Step 9: Generate Month's Reports
    // -------------------------------------------------------------
    console.log('Step 9: Generating month\'s reports...');
    const salesReport = await getSalesRegister('2026-11-01', '2026-11-30');
    const gstReport = await getGSTSummary('2026-11-01', '2026-11-30');
    const purchaseReport = await getPurchaseRegister('2026-11-01', '2026-11-30');
    const stockReport = await getStockSummaryReport('2026-11-01', '2026-11-30');
    const ageingReport = await getReceivablesAgeingReport();
    const ledgerIntegrity = await verifyLedgerIntegrity();

    results.steps.push({
        step: 9,
        description: 'Generate month\'s auditor reports (Sales, GST GSTR-1/3B, Purchase, Stock Ledger, Ageing)',
        data: {
            sales_totals: salesReport.totals,
            gst_summary: gstReport.gstr3b,
            purchases_total: purchaseReport.total_purchases_amount,
            ledger_integrity: ledgerIntegrity
        }
    });

    console.log('\n================================================================');
    console.log(`BENCHMARK RESULT: ${results.summary.passed} / ${results.summary.total} CHECKS PASSED`);
    console.log('================================================================\n');

    return results;
}

module.exports = { runBenchmarkScenario };
