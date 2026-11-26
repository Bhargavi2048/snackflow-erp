const assert = require('assert');
const { seedMasterData } = require('../src/db/seed');
const { getStockBalances, recordPurchase, verifyLedgerIntegrity } = require('../src/services/inventoryService');
const { createOrder, generateGSTInvoice, setOrderStatus, getCustomerOutstanding } = require('../src/services/salesService');
const { queryOne } = require('../src/db/database');

async function testTaxAndStock() {
    console.log('--- Running Tax & Stock Mathematical Tests ---');

    await seedMasterData();

    // 1. Check Opening Balances
    const flour = await queryOne(`SELECT id FROM items WHERE code = 'RM-FLOUR'`);
    const flourStock = await getStockBalances(flour.id);
    assert.strictEqual(flourStock.current_balance, 100.0, 'Opening flour stock must be 100 kg');

    const murukku = await queryOne(`SELECT id FROM items WHERE code = 'FG-MURUKKU-200G'`);
    const murukkuStock = await getStockBalances(murukku.id);
    assert.strictEqual(murukkuStock.current_balance, 50.0, 'Opening Murukku stock must be 50 pkts');

    // 2. Intra-State GST Math Test (Tamil Nadu to Tamil Nadu: CGST 2.5% + SGST 2.5%)
    const retailerA = await queryOne(`SELECT id FROM parties WHERE code = 'CUST-RET-A'`);
    const salesmanA = await queryOne(`SELECT id FROM users WHERE username = 'salesman_a'`);
    const admin = await queryOne(`SELECT id FROM users WHERE username = 'admin'`);

    const order1 = await createOrder({
        salesman_id: salesmanA.id,
        customer_id: retailerA.id,
        order_date: '2026-11-01',
        items: [{ item_id: murukku.id, quantity: 10, unit_price: 50.0 }]
    });

    await setOrderStatus(order1.order_id, 'approved');
    const invoice1 = await generateGSTInvoice({
        order_id: order1.order_id,
        invoice_date: '2026-11-01',
        created_by: admin.id
    });

    // 10 * 50 = 500 taxable. 2.5% CGST = 12.50, 2.5% SGST = 12.50. Total = 525.00
    assert.strictEqual(invoice1.taxable_amount, 500.0);
    assert.strictEqual(invoice1.cgst_amount, 12.50);
    assert.strictEqual(invoice1.sgst_amount, 12.50);
    assert.strictEqual(invoice1.igst_amount, 0.0);
    assert.strictEqual(invoice1.total_amount, 525.0);
    console.log('✓ Intra-state GST maths passed (CGST 2.5% + SGST 2.5%)');

    // 3. Inter-State GST Math Test (Tamil Nadu to Karnataka: IGST 5.0%)
    const distributorB = await queryOne(`SELECT id FROM parties WHERE code = 'CUST-DIST-B'`);
    const order2 = await createOrder({
        salesman_id: salesmanA.id,
        customer_id: distributorB.id,
        order_date: '2026-11-01',
        items: [{ item_id: murukku.id, quantity: 20, unit_price: 50.0 }]
    });

    await setOrderStatus(order2.order_id, 'approved');
    const invoice2 = await generateGSTInvoice({
        order_id: order2.order_id,
        invoice_date: '2026-11-01',
        created_by: admin.id
    });

    // 20 * 50 = 1000 taxable. 5% IGST = 50.00. Total = 1050.00
    assert.strictEqual(invoice2.taxable_amount, 1000.0);
    assert.strictEqual(invoice2.cgst_amount, 0.0);
    assert.strictEqual(invoice2.sgst_amount, 0.0);
    assert.strictEqual(invoice2.igst_amount, 50.0);
    assert.strictEqual(invoice2.total_amount, 1050.0);
    console.log('✓ Inter-state GST maths passed (IGST 5.0%)');

    // 4. Ledger Integrity Check
    const integrity = await verifyLedgerIntegrity();
    assert.strictEqual(integrity.is_consistent, true, 'Stock ledger sum must exactly match running balances');
    console.log('✓ Stock ledger audit integrity passed');

    console.log('All Tax & Stock tests passed successfully!\n');
}

if (require.main === module) {
    testTaxAndStock().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = { testTaxAndStock };
