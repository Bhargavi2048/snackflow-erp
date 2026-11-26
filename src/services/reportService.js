const { query } = require('../db/database');
const { getStockBalances, getStockLedger } = require('./inventoryService');
const { getCustomerOutstanding } = require('./salesService');

/**
 * Monthly Sales Register (Customer-wise & Invoice-wise)
 */
async function getSalesRegister(startDate = null, endDate = null) {
    let sql = `
        SELECT 
            inv.id,
            inv.invoice_number,
            inv.invoice_date,
            inv.customer_id,
            p.name AS customer_name,
            p.gstin AS customer_gstin,
            p.state AS customer_state,
            inv.place_of_supply,
            inv.is_interstate,
            inv.taxable_amount,
            inv.cgst_amount,
            inv.sgst_amount,
            inv.igst_amount,
            inv.total_amount,
            inv.status,
            inv.credit_note_ref,
            (SELECT COALESCE(SUM(quantity), 0) FROM invoice_items WHERE invoice_id = inv.id) AS total_packets
        FROM invoices inv
        JOIN parties p ON inv.customer_id = p.id
        WHERE 1=1
    `;
    const params = [];
    if (startDate) {
        sql += ` AND inv.invoice_date >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        sql += ` AND inv.invoice_date <= ?`;
        params.push(endDate);
    }
    sql += ` ORDER BY inv.id ASC`;

    const invoices = await query(sql, params);

    // Customer-wise summary
    const customerMap = {};
    let totalTaxable = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let grandTotal = 0;

    for (const inv of invoices) {
        if (inv.status === 'posted') {
            totalTaxable += inv.taxable_amount;
            totalCgst += inv.cgst_amount;
            totalSgst += inv.sgst_amount;
            totalIgst += inv.igst_amount;
            grandTotal += inv.total_amount;

            if (!customerMap[inv.customer_id]) {
                customerMap[inv.customer_id] = {
                    customer_name: inv.customer_name,
                    gstin: inv.customer_gstin,
                    state: inv.customer_state,
                    invoices_count: 0,
                    packets_sold: 0,
                    taxable_amount: 0,
                    total_amount: 0
                };
            }
            customerMap[inv.customer_id].invoices_count += 1;
            customerMap[inv.customer_id].packets_sold += inv.total_packets;
            customerMap[inv.customer_id].taxable_amount += inv.taxable_amount;
            customerMap[inv.customer_id].total_amount += inv.total_amount;
        }
    }

    return {
        invoices,
        customer_summary: Object.values(customerMap),
        totals: {
            taxable_amount: Number(totalTaxable.toFixed(2)),
            cgst_amount: Number(totalCgst.toFixed(2)),
            sgst_amount: Number(totalSgst.toFixed(2)),
            igst_amount: Number(totalIgst.toFixed(2)),
            grand_total: Number(grandTotal.toFixed(2))
        }
    };
}

/**
 * GST Summary mapping directly to GSTR-1 & GSTR-3B
 */
async function getGSTSummary(startDate = null, endDate = null) {
    const sales = await getSalesRegister(startDate, endDate);
    const activeInvoices = sales.invoices.filter(inv => inv.status === 'posted');

    // GSTR-1 Table 4: B2B Invoices
    const gstr1_b2b = activeInvoices.map(inv => ({
        gstin: inv.customer_gstin,
        customer_name: inv.customer_name,
        invoice_number: inv.invoice_number,
        invoice_date: inv.invoice_date,
        invoice_value: inv.total_amount,
        place_of_supply: inv.place_of_supply,
        reverse_charge: 'N',
        applicable_tax_rate: 5.0,
        taxable_value: inv.taxable_amount,
        integrated_tax: inv.igst_amount,
        central_tax: inv.cgst_amount,
        state_tax: inv.sgst_amount,
        cess_amount: 0.0
    }));

    // GSTR-3B Table 3.1: Details of Outward Supplies
    const gstr3b = {
        nature_of_supplies: '3.1(a) Outward taxable supplies (other than zero rated, nil rated and exempted)',
        total_taxable_value: sales.totals.taxable_amount,
        integrated_tax: sales.totals.igst_amount,
        central_tax: sales.totals.cgst_amount,
        state_tax: sales.totals.sgst_amount,
        cess: 0.0,
        total_tax: Number((sales.totals.cgst_amount + sales.totals.sgst_amount + sales.totals.igst_amount).toFixed(2))
    };

    return {
        gstr1_b2b,
        gstr3b,
        totals: sales.totals
    };
}

/**
 * Purchase Register
 */
async function getPurchaseRegister(startDate = null, endDate = null) {
    let sql = `
        SELECT 
            p.id,
            p.purchase_number,
            p.purchase_date,
            pt.name AS supplier_name,
            pt.gstin AS supplier_gstin,
            pt.state AS supplier_state,
            i.code AS item_code,
            i.name AS item_name,
            i.unit,
            p.quantity,
            p.unit_rate,
            p.total_amount,
            p.notes
        FROM purchases p
        JOIN parties pt ON p.supplier_id = pt.id
        JOIN items i ON p.item_id = i.id
        WHERE 1=1
    `;
    const params = [];
    if (startDate) {
        sql += ` AND p.purchase_date >= ?`;
        params.push(startDate);
    }
    if (endDate) {
        sql += ` AND p.purchase_date <= ?`;
        params.push(endDate);
    }
    sql += ` ORDER BY p.id ASC`;

    const purchases = await query(sql, params);
    const totalPurchases = purchases.reduce((sum, item) => sum + item.total_amount, 0);

    return {
        purchases,
        total_purchases_amount: Number(totalPurchases.toFixed(2))
    };
}

/**
 * Stock Summary Report (Opening + Receipts - Issues = Closing Balance)
 */
async function getStockSummaryReport(startDate = null, endDate = null) {
    const items = await query(`SELECT * FROM items ORDER BY category, name`);
    const summary = [];

    for (const it of items) {
        // Opening balance before startDate
        let openingQty = 0;
        let openingVal = 0;
        if (startDate) {
            const opRows = await query(
                `SELECT COALESCE(SUM(quantity_change), 0.0) AS op_qty, COALESCE(SUM(total_value), 0.0) AS op_val 
                 FROM stock_ledger 
                 WHERE item_id = ? AND transaction_date < ?`,
                [it.id, startDate]
            );
            openingQty = opRows[0] ? opRows[0].op_qty : 0;
            openingVal = opRows[0] ? opRows[0].op_val : 0;
        } else {
            const opRows = await query(
                `SELECT COALESCE(SUM(quantity_change), 0.0) AS op_qty, COALESCE(SUM(total_value), 0.0) AS op_val 
                 FROM stock_ledger 
                 WHERE item_id = ? AND movement_type = 'opening'`,
                [it.id]
            );
            openingQty = opRows[0] ? opRows[0].op_qty : 0;
            openingVal = opRows[0] ? opRows[0].op_val : 0;
        }

        // Period Receipts (inwards)
        let inSql = `SELECT COALESCE(SUM(quantity_change), 0.0) AS in_qty, COALESCE(SUM(total_value), 0.0) AS in_val 
                     FROM stock_ledger 
                     WHERE item_id = ? AND quantity_change > 0`;
        const inParams = [it.id];
        if (startDate) {
            inSql += ` AND transaction_date >= ?`;
            inParams.push(startDate);
        } else {
            inSql += ` AND movement_type != 'opening'`;
        }
        if (endDate) {
            inSql += ` AND transaction_date <= ?`;
            inParams.push(endDate);
        }
        const inRows = await query(inSql, inParams);
        const receiptsQty = inRows[0] ? inRows[0].in_qty : 0;
        const receiptsVal = inRows[0] ? inRows[0].in_val : 0;

        // Period Issues/Dispatches (outwards)
        let outSql = `SELECT COALESCE(SUM(ABS(quantity_change)), 0.0) AS out_qty, COALESCE(SUM(ABS(total_value)), 0.0) AS out_val 
                      FROM stock_ledger 
                      WHERE item_id = ? AND quantity_change < 0`;
        const outParams = [it.id];
        if (startDate) {
            outSql += ` AND transaction_date >= ?`;
            outParams.push(startDate);
        }
        if (endDate) {
            outSql += ` AND transaction_date <= ?`;
            outParams.push(endDate);
        }
        const outRows = await query(outSql, outParams);
        const issuesQty = outRows[0] ? outRows[0].out_qty : 0;
        const issuesVal = outRows[0] ? outRows[0].out_val : 0;

        const closingQty = Number((openingQty + receiptsQty - issuesQty).toFixed(4));
        const closingVal = Number((openingVal + receiptsVal - issuesVal).toFixed(2));

        summary.push({
            item_id: it.id,
            item_code: it.code,
            item_name: it.name,
            category: it.category,
            unit: it.unit,
            opening_balance: openingQty,
            receipts: receiptsQty,
            issues: issuesQty,
            closing_balance: closingQty,
            closing_value: closingVal
        });
    }

    return summary;
}

/**
 * Receivables Ageing Report
 */
async function getReceivablesAgeingReport() {
    const customers = await query(`SELECT * FROM parties WHERE type = 'customer' ORDER BY name`);
    const today = new Date();
    const ageingReport = [];

    for (const cust of customers) {
        const outstanding = await getCustomerOutstanding(cust.id);
        const customerInvoices = await query(
            `SELECT * FROM invoices WHERE customer_id = ? AND status = 'posted' ORDER BY invoice_date ASC`,
            [cust.id]
        );

        let bucket0_30 = 0;
        let bucket31_60 = 0;
        let bucket61_90 = 0;
        let bucket90Plus = 0;

        let remOutstanding = outstanding.outstanding_balance;

        // Allocate outstanding across invoices starting from newest or oldest
        for (let i = customerInvoices.length - 1; i >= 0; i--) {
            if (remOutstanding <= 0) break;
            const inv = customerInvoices[i];
            const invDate = new Date(inv.invoice_date);
            const diffDays = Math.floor((today - invDate) / (1000 * 60 * 60 * 24));
            const alloc = Math.min(remOutstanding, inv.total_amount);

            if (diffDays <= 30) bucket0_30 += alloc;
            else if (diffDays <= 60) bucket31_60 += alloc;
            else if (diffDays <= 90) bucket61_90 += alloc;
            else bucket90Plus += alloc;

            remOutstanding -= alloc;
        }

        if (remOutstanding > 0) {
            bucket0_30 += remOutstanding;
        }

        ageingReport.push({
            customer_id: cust.id,
            customer_name: cust.name,
            state: cust.state,
            gstin: cust.gstin,
            total_invoiced: outstanding.total_invoiced,
            total_paid: outstanding.total_paid,
            outstanding_balance: outstanding.outstanding_balance,
            ageing: {
                days_0_30: Number(bucket0_30.toFixed(2)),
                days_31_60: Number(bucket31_60.toFixed(2)),
                days_61_90: Number(bucket61_90.toFixed(2)),
                days_90_plus: Number(bucket90Plus.toFixed(2))
            }
        });
    }

    return ageingReport;
}

/**
 * Tally-Compatible XML Generation
 */
async function generateTallyXML(startDate = null, endDate = null) {
    const sales = await getSalesRegister(startDate, endDate);
    const activeInvoices = sales.invoices.filter(i => i.status === 'posted');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<ENVELOPE>\n  <HEADER>\n    <TALLYREQUEST>Import Data</TALLYREQUEST>\n  </HEADER>\n  <BODY>\n    <IMPORTDATA>\n      <REQUESTDESC>\n        <REPORTNAME>Vouchers</REPORTNAME>\n      </REQUESTDESC>\n      <REQUESTDATA>\n`;

    for (const inv of activeInvoices) {
        const tallyDate = inv.invoice_date.replace(/-/g, '');
        xml += `        <TALLYMESSAGE xmlns:UDF="TallyUDF">\n`;
        xml += `          <VOUCHER VCHTYPE="Sales" ACTION="Create">\n`;
        xml += `            <DATE>${tallyDate}</DATE>\n`;
        xml += `            <VOUCHERNUMBER>${inv.invoice_number}</VOUCHERNUMBER>\n`;
        xml += `            <PARTYLEDGERNAME>${inv.customer_name}</PARTYLEDGERNAME>\n`;
        xml += `            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>\n`;
        xml += `            <ALLLEDGERENTRIES.LIST>\n`;
        xml += `              <LEDGERNAME>${inv.customer_name}</LEDGERNAME>\n`;
        xml += `              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n`;
        xml += `              <AMOUNT>-${inv.total_amount}</AMOUNT>\n`;
        xml += `            </ALLLEDGERENTRIES.LIST>\n`;
        xml += `            <ALLLEDGERENTRIES.LIST>\n`;
        xml += `              <LEDGERNAME>Sales - Snack Products</LEDGERNAME>\n`;
        xml += `              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n`;
        xml += `              <AMOUNT>${inv.taxable_amount}</AMOUNT>\n`;
        xml += `            </ALLLEDGERENTRIES.LIST>\n`;
        if (inv.cgst_amount > 0) {
            xml += `            <ALLLEDGERENTRIES.LIST>\n`;
            xml += `              <LEDGERNAME>Output CGST @ 2.5%</LEDGERNAME>\n`;
            xml += `              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n`;
            xml += `              <AMOUNT>${inv.cgst_amount}</AMOUNT>\n`;
            xml += `            </ALLLEDGERENTRIES.LIST>\n`;
            xml += `            <ALLLEDGERENTRIES.LIST>\n`;
            xml += `              <LEDGERNAME>Output SGST @ 2.5%</LEDGERNAME>\n`;
            xml += `              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n`;
            xml += `              <AMOUNT>${inv.sgst_amount}</AMOUNT>\n`;
            xml += `            </ALLLEDGERENTRIES.LIST>\n`;
        }
        if (inv.igst_amount > 0) {
            xml += `            <ALLLEDGERENTRIES.LIST>\n`;
            xml += `              <LEDGERNAME>Output IGST @ 5.0%</LEDGERNAME>\n`;
            xml += `              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n`;
            xml += `              <AMOUNT>${inv.igst_amount}</AMOUNT>\n`;
            xml += `            </ALLLEDGERENTRIES.LIST>\n`;
        }
        xml += `          </VOUCHER>\n`;
        xml += `        </TALLYMESSAGE>\n`;
    }

    xml += `      </REQUESTDATA>\n    </IMPORTDATA>\n  </BODY>\n</ENVELOPE>`;
    return xml;
}

/**
 * Utility to convert array of objects into CSV
 */
function convertToCSV(dataArray, columns = null) {
    if (!dataArray || dataArray.length === 0) return '';
    const keys = columns || Object.keys(dataArray[0]);
    const header = keys.join(',');
    const rows = dataArray.map(row => {
        return keys.map(k => {
            let val = row[k];
            if (val === null || val === undefined) val = '';
            val = String(val).replace(/"/g, '""');
            if (val.includes(',') || val.includes('\n') || val.includes('"')) {
                return `"${val}"`;
            }
            return val;
        }).join(',');
    });
    return [header, ...rows].join('\r\n');
}

module.exports = {
    getSalesRegister,
    getGSTSummary,
    getPurchaseRegister,
    getStockSummaryReport,
    getReceivablesAgeingReport,
    generateTallyXML,
    convertToCSV
};
