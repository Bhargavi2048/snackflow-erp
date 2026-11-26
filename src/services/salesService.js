const { query, queryOne, run, saveDB } = require('../db/database');
const { getStockBalances } = require('./inventoryService');

const FACTORY_STATE = 'Tamil Nadu';
const FACTORY_STATE_CODE = '33';
const FACTORY_GSTIN = '33AAAAA0000A1Z5';

/**
 * Place an order (by salesman or mobile app)
 */
async function createOrder({
    salesman_id,
    customer_id,
    items = [], // array of { item_id, quantity, unit_price }
    order_date,
    notes = '',
    offline_synced = 0
}) {
    const customer = await queryOne(`SELECT * FROM parties WHERE id = ? AND type = 'customer'`, [customer_id]);
    if (!customer) throw new Error(`Customer ${customer_id} not found`);

    if (!items || items.length === 0) throw new Error('Order must contain at least one item');

    const dateStr = order_date || new Date().toISOString().split('T')[0];
    const countRow = await queryOne(`SELECT COUNT(*) as cnt FROM orders`);
    const orderNumber = `ORD/${new Date().getFullYear()}/${String(countRow.cnt + 1).padStart(4, '0')}`;

    const { lastId: orderId } = await run(
        `INSERT INTO orders (order_number, salesman_id, customer_id, order_date, status, notes, offline_synced, created_at)
         VALUES (?, ?, ?, ?, 'submitted', ?, ?, datetime('now'))`,
        [orderNumber, salesman_id, customer_id, dateStr, notes, offline_synced ? 1 : 0]
    );

    let totalOrderAmount = 0;
    const itemsCreated = [];

    for (const item of items) {
        const itemMaster = await queryOne(`SELECT * FROM items WHERE id = ?`, [item.item_id]);
        if (!itemMaster) throw new Error(`Item ${item.item_id} not found`);

        const qty = parseInt(item.quantity, 10);
        const price = item.unit_price !== undefined ? parseFloat(item.unit_price) : itemMaster.selling_price;
        const lineTotal = Number((qty * price).toFixed(2));
        totalOrderAmount += lineTotal;

        await run(
            `INSERT INTO order_items (order_id, item_id, quantity, unit_price, line_total)
             VALUES (?, ?, ?, ?, ?)`,
            [orderId, item.item_id, qty, price, lineTotal]
        );

        itemsCreated.push({
            item_id: item.item_id,
            item_name: itemMaster.name,
            quantity: qty,
            unit_price: price,
            line_total: lineTotal
        });
    }

    saveDB();

    // Check finished-goods stock coverage for instant feedback
    const stockCoverage = await checkOrderStockCoverage(orderId);

    return {
        order_id: orderId,
        order_number: orderNumber,
        customer_name: customer.name,
        customer_state: customer.state,
        order_date: dateStr,
        status: 'submitted',
        total_amount: Number(totalOrderAmount.toFixed(2)),
        items: itemsCreated,
        stock_coverage: stockCoverage
    };
}

/**
 * Check whether available finished goods stock covers the order
 */
async function checkOrderStockCoverage(orderId) {
    const orderItems = await query(`
        SELECT oi.*, i.name AS item_name, i.code AS item_code
        FROM order_items oi
        JOIN items i ON oi.item_id = i.id
        WHERE oi.order_id = ?
    `, [orderId]);

    const coverage = [];
    let isFullyCovered = true;

    for (const oi of orderItems) {
        const stockInfo = await getStockBalances(oi.item_id);
        const availableStock = stockInfo ? stockInfo.current_balance : 0;
        const shortage = Math.max(0, oi.quantity - availableStock);

        if (shortage > 0) {
            isFullyCovered = false;
        }

        coverage.push({
            item_id: oi.item_id,
            item_name: oi.item_name,
            ordered_quantity: oi.quantity,
            available_stock: availableStock,
            is_sufficient: availableStock >= oi.quantity,
            shortage: shortage
        });
    }

    return {
        order_id: orderId,
        is_fully_covered: isFullyCovered,
        items: coverage
    };
}

/**
 * Admin approves or rejects an order
 */
async function setOrderStatus(orderId, status, notes = '') {
    const validStatuses = ['approved', 'rejected', 'cancelled'];
    if (!validStatuses.includes(status)) throw new Error(`Invalid status ${status}`);

    const order = await queryOne(`SELECT * FROM orders WHERE id = ?`, [orderId]);
    if (!order) throw new Error(`Order ${orderId} not found`);

    await run(`UPDATE orders SET status = ?, notes = notes || ' ' || ? WHERE id = ?`, [status, notes, orderId]);
    saveDB();

    return { order_id: orderId, status };
}

/**
 * Raise GST Tax Invoice for an approved order
 */
async function generateGSTInvoice({ order_id, invoice_date, created_by }) {
    const order = await queryOne(`SELECT * FROM orders WHERE id = ?`, [order_id]);
    if (!order) throw new Error(`Order ${order_id} not found`);
    if (order.status !== 'approved' && order.status !== 'submitted') {
        throw new Error(`Cannot invoice order in status: ${order.status}`);
    }

    const customer = await queryOne(`SELECT * FROM parties WHERE id = ?`, [order.customer_id]);
    const orderItems = await query(`
        SELECT oi.*, i.name, i.code, i.hsn_code, i.gst_rate
        FROM order_items oi
        JOIN items i ON oi.item_id = i.id
        WHERE oi.order_id = ?
    `, [order_id]);

    const dateStr = invoice_date || new Date().toISOString().split('T')[0];
    const isInterstate = customer.state !== FACTORY_STATE;
    const placeOfSupply = `${customer.state_code}-${customer.state}`;

    // Invoice numbering sequence by FY
    const fy = '2024-25';
    const countRow = await queryOne(`SELECT COUNT(*) as cnt FROM invoices WHERE financial_year = ?`, [fy]);
    const invoiceNumber = `INV/${fy}/${String(countRow.cnt + 1).padStart(4, '0')}`;

    let totalTaxable = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let grandTotal = 0;

    const invoiceLines = [];

    for (const oi of orderItems) {
        const taxableVal = Number((oi.quantity * oi.unit_price).toFixed(2));
        const gstRate = oi.gst_rate || 5.0;

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isInterstate) {
            igst = Number(((taxableVal * gstRate) / 100).toFixed(2));
        } else {
            cgst = Number(((taxableVal * (gstRate / 2)) / 100).toFixed(2));
            sgst = Number(((taxableVal * (gstRate / 2)) / 100).toFixed(2));
        }

        const lineTotal = Number((taxableVal + cgst + sgst + igst).toFixed(2));

        totalTaxable += taxableVal;
        totalCgst += cgst;
        totalSgst += sgst;
        totalIgst += igst;
        grandTotal += lineTotal;

        invoiceLines.push({
            item_id: oi.item_id,
            hsn_code: oi.hsn_code,
            quantity: oi.quantity,
            unit_price: oi.unit_price,
            taxable_value: taxableVal,
            gst_rate: gstRate,
            cgst_amount: cgst,
            sgst_amount: sgst,
            igst_amount: igst,
            line_total: lineTotal
        });
    }

    totalTaxable = Number(totalTaxable.toFixed(2));
    totalCgst = Number(totalCgst.toFixed(2));
    totalSgst = Number(totalSgst.toFixed(2));
    totalIgst = Number(totalIgst.toFixed(2));
    grandTotal = Number(grandTotal.toFixed(2));

    const { lastId: invoiceId } = await run(
        `INSERT INTO invoices (
            invoice_number, financial_year, order_id, customer_id, invoice_date,
            place_of_supply, is_interstate, taxable_amount, cgst_amount, sgst_amount, igst_amount,
            total_amount, status, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'posted', ?, datetime('now'))`,
        [
            invoiceNumber, fy, order_id, order.customer_id, dateStr,
            placeOfSupply, isInterstate ? 1 : 0, totalTaxable, totalCgst, totalSgst, totalIgst,
            grandTotal, created_by
        ]
    );

    for (const line of invoiceLines) {
        await run(
            `INSERT INTO invoice_items (
                invoice_id, item_id, hsn_code, quantity, unit_price,
                taxable_value, gst_rate, cgst_amount, sgst_amount, igst_amount, line_total
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                invoiceId, line.item_id, line.hsn_code, line.quantity, line.unit_price,
                line.taxable_value, line.gst_rate, line.cgst_amount, line.sgst_amount, line.igst_amount, line.line_total
            ]
        );
    }

    // Update order status to invoiced
    await run(`UPDATE orders SET status = 'invoiced' WHERE id = ?`, [order_id]);

    saveDB();

    return {
        invoice_id: invoiceId,
        invoice_number: invoiceNumber,
        order_id: order_id,
        customer_name: customer.name,
        customer_gstin: customer.gstin,
        customer_state: customer.state,
        factory_gstin: FACTORY_GSTIN,
        is_interstate: isInterstate,
        taxable_amount: totalTaxable,
        cgst_amount: totalCgst,
        sgst_amount: totalSgst,
        igst_amount: totalIgst,
        total_amount: grandTotal,
        items: invoiceLines
    };
}

/**
 * Record dispatch of an invoiced order:
 * Decrements finished-goods stock in stock_ledger
 */
async function recordDispatch(invoiceId) {
    const invoice = await queryOne(`SELECT * FROM invoices WHERE id = ?`, [invoiceId]);
    if (!invoice) throw new Error(`Invoice ${invoiceId} not found`);

    const order = await queryOne(`SELECT * FROM orders WHERE id = ?`, [invoice.order_id]);
    const items = await query(`
        SELECT ii.*, i.name AS item_name
        FROM invoice_items ii
        JOIN items i ON ii.item_id = i.id
        WHERE ii.invoice_id = ?
    `, [invoiceId]);

    const dispatchResults = [];

    for (const item of items) {
        const stockInfo = await getStockBalances(item.item_id);
        const currentBal = stockInfo ? stockInfo.current_balance : 0;
        const newBal = Number((currentBal - item.quantity).toFixed(4));

        // Deduct from stock ledger
        await run(
            `INSERT INTO stock_ledger (
                transaction_date, item_id, movement_type, reference_type, reference_id,
                quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at
            ) VALUES (?, ?, 'sales_dispatch', 'invoice', ?, ?, ?, ?, ?, '', '', datetime('now'))`,
            [invoice.invoice_date, item.item_id, invoice.invoice_number, -item.quantity, newBal, item.unit_price, -item.taxable_value]
        );

        dispatchResults.push({
            item_id: item.item_id,
            item_name: item.item_name,
            dispatched_quantity: item.quantity,
            remaining_balance: newBal
        });
    }

    if (order) {
        await run(`UPDATE orders SET status = 'dispatched' WHERE id = ?`, [order.id]);
    }

    saveDB();

    return {
        invoice_id: invoiceId,
        invoice_number: invoice.invoice_number,
        status: 'dispatched',
        dispatched_items: dispatchResults
    };
}

/**
 * Cancel a posted invoice with a credit note (Audit Requirement: Never delete posted invoices!)
 */
async function cancelInvoiceWithCreditNote(invoiceId, reason, cancelledBy) {
    const invoice = await queryOne(`SELECT * FROM invoices WHERE id = ?`, [invoiceId]);
    if (!invoice) throw new Error(`Invoice ${invoiceId} not found`);
    if (invoice.status === 'cancelled') throw new Error(`Invoice already cancelled`);

    const creditNoteRef = `CN/${invoice.financial_year}/${invoice.invoice_number.split('/').pop()}`;

    await run(
        `UPDATE invoices 
         SET status = 'cancelled', cancellation_reason = ?, credit_note_ref = ?
         WHERE id = ?`,
        [reason || 'Cancelled by Admin', creditNoteRef, invoiceId]
    );

    // Reverse dispatch if it was dispatched
    const order = await queryOne(`SELECT * FROM orders WHERE id = ?`, [invoice.order_id]);
    if (order && order.status === 'dispatched') {
        const items = await query(`SELECT * FROM invoice_items WHERE invoice_id = ?`, [invoiceId]);
        for (const it of items) {
            const stockInfo = await getStockBalances(it.item_id);
            const currentBal = stockInfo ? stockInfo.current_balance : 0;
            const newBal = Number((currentBal + it.quantity).toFixed(4));

            await run(
                `INSERT INTO stock_ledger (
                    transaction_date, item_id, movement_type, reference_type, reference_id,
                    quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at
                ) VALUES (date('now'), ?, 'adjustment', 'invoice', ?, ?, ?, ?, ?, '', '', datetime('now'))`,
                [it.item_id, creditNoteRef, it.quantity, newBal, it.unit_price, it.taxable_value]
            );
        }
        await run(`UPDATE orders SET status = 'cancelled' WHERE id = ?`, [order.id]);
    }

    // Audit log
    await run(
        `INSERT INTO audit_logs (entity_type, entity_id, action, performed_by, details, created_at)
         VALUES ('invoice', ?, 'cancel_credit_note', ?, ?, datetime('now'))`,
        [invoice.invoice_number, cancelledBy || 'admin', `Cancelled with Credit Note ${creditNoteRef}. Reason: ${reason}`]
    );

    saveDB();

    return {
        invoice_number: invoice.invoice_number,
        credit_note_ref: creditNoteRef,
        status: 'cancelled'
    };
}

/**
 * Record customer payment
 */
async function recordPayment({
    customer_id,
    invoice_id = null,
    amount,
    payment_date,
    payment_mode = 'bank_transfer',
    reference_number = '',
    notes = ''
}) {
    const customer = await queryOne(`SELECT * FROM parties WHERE id = ?`, [customer_id]);
    if (!customer) throw new Error(`Customer ${customer_id} not found`);

    const amt = parseFloat(amount);
    if (amt <= 0) throw new Error('Payment amount must be greater than zero');

    const dateStr = payment_date || new Date().toISOString().split('T')[0];
    const countRow = await queryOne(`SELECT COUNT(*) as cnt FROM payments`);
    const paymentNumber = `PAY/${new Date().getFullYear()}/${String(countRow.cnt + 1).padStart(4, '0')}`;

    const { lastId: paymentId } = await run(
        `INSERT INTO payments (payment_number, customer_id, invoice_id, payment_date, amount, payment_mode, reference_number, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [paymentNumber, customer_id, invoice_id, dateStr, amt, payment_mode, reference_number, notes]
    );

    saveDB();

    // Calculate customer's updated balance
    const outstanding = await getCustomerOutstanding(customer_id);

    return {
        payment_id: paymentId,
        payment_number: paymentNumber,
        customer_name: customer.name,
        amount: amt,
        payment_date: dateStr,
        payment_mode: payment_mode,
        customer_outstanding: outstanding.outstanding_balance
    };
}

/**
 * Computes customer's total invoiced, total paid, and net outstanding balance
 */
async function getCustomerOutstanding(customerId) {
    const invoices = await query(
        `SELECT COALESCE(SUM(total_amount), 0.0) AS total_invoiced 
         FROM invoices 
         WHERE customer_id = ? AND status = 'posted'`,
        [customerId]
    );

    const payments = await query(
        `SELECT COALESCE(SUM(amount), 0.0) AS total_paid 
         FROM payments 
         WHERE customer_id = ?`,
        [customerId]
    );

    const totalInvoiced = invoices[0] ? Number(invoices[0].total_invoiced.toFixed(2)) : 0;
    const totalPaid = payments[0] ? Number(payments[0].total_paid.toFixed(2)) : 0;
    const outstanding = Number((totalInvoiced - totalPaid).toFixed(2));

    return {
        customer_id: customerId,
        total_invoiced: totalInvoiced,
        total_paid: totalPaid,
        outstanding_balance: outstanding
    };
}

/**
 * Get all orders with items and coverage
 */
async function getOrders(salesmanId = null) {
    let sql = `
        SELECT o.*, p.name AS customer_name, p.state AS customer_state, p.gstin AS customer_gstin,
               u.full_name AS salesman_name,
               (SELECT COALESCE(SUM(line_total), 0.0) FROM order_items WHERE order_id = o.id) AS total_amount,
               (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) AS total_packets
        FROM orders o
        JOIN parties p ON o.customer_id = p.id
        LEFT JOIN users u ON o.salesman_id = u.id
        WHERE 1=1
    `;
    const params = [];
    if (salesmanId) {
        sql += ` AND o.salesman_id = ?`;
        params.push(salesmanId);
    }
    sql += ` ORDER BY o.id DESC`;

    const orders = await query(sql, params);
    for (const ord of orders) {
        ord.items = await query(`
            SELECT oi.*, i.name AS item_name, i.code AS item_code
            FROM order_items oi
            JOIN items i ON oi.item_id = i.id
            WHERE oi.order_id = ?
        `, [ord.id]);
        ord.coverage = await checkOrderStockCoverage(ord.id);
    }
    return orders;
}

/**
 * Get all invoices
 */
async function getInvoices(customerId = null) {
    let sql = `
        SELECT inv.*, p.name AS customer_name, p.gstin AS customer_gstin, p.state AS customer_state, p.address AS customer_address,
               o.order_number
        FROM invoices inv
        JOIN parties p ON inv.customer_id = p.id
        LEFT JOIN orders o ON inv.order_id = o.id
        WHERE 1=1
    `;
    const params = [];
    if (customerId) {
        sql += ` AND inv.customer_id = ?`;
        params.push(customerId);
    }
    sql += ` ORDER BY inv.id DESC`;

    const invoices = await query(sql, params);
    for (const inv of invoices) {
        inv.items = await query(`
            SELECT ii.*, i.name AS item_name, i.code AS item_code
            FROM invoice_items ii
            JOIN items i ON ii.item_id = i.id
            WHERE ii.invoice_id = ?
        `, [inv.id]);
    }
    return invoices;
}

module.exports = {
    createOrder,
    checkOrderStockCoverage,
    setOrderStatus,
    generateGSTInvoice,
    recordDispatch,
    cancelInvoiceWithCreditNote,
    recordPayment,
    getCustomerOutstanding,
    getOrders,
    getInvoices,
    FACTORY_STATE,
    FACTORY_GSTIN
};
