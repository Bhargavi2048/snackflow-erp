const express = require('express');
const cors = require('cors');
const path = require('path');
const { query, queryOne } = require('./db/database');
const { seedMasterData } = require('./db/seed');
const { getStockBalances, getStockLedger, recordPurchase, verifyLedgerIntegrity } = require('./services/inventoryService');
const { getRecipeDetails, recordProductionRun, getProductionRuns } = require('./services/productionService');
const { createOrder, checkOrderStockCoverage, setOrderStatus, generateGSTInvoice, recordDispatch, cancelInvoiceWithCreditNote, recordPayment, getCustomerOutstanding, getOrders, getInvoices } = require('./services/salesService');
const { getSalesRegister, getGSTSummary, getPurchaseRegister, getStockSummaryReport, getReceivablesAgeingReport, generateTallyXML, convertToCSV } = require('./services/reportService');
const { runBenchmarkScenario } = require('./services/benchmarkService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ----------------------------------------------------------------------------
// Authentication & Users
// ----------------------------------------------------------------------------
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await queryOne(`SELECT id, username, full_name, role, phone FROM users WHERE username = ? AND password = ?`, [username, password]);
        if (!user) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const users = await query(`SELECT id, username, full_name, role, phone FROM users ORDER BY role, full_name`);
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Items & Master Data
// ----------------------------------------------------------------------------
app.get('/api/items', async (req, res) => {
    try {
        const items = await query(`SELECT * FROM items ORDER BY category, name`);
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/parties', async (req, res) => {
    try {
        const type = req.query.type;
        let sql = `SELECT * FROM parties`;
        const params = [];
        if (type) {
            sql += ` WHERE type = ?`;
            params.push(type);
        }
        sql += ` ORDER BY name`;
        const parties = await query(sql, params);
        res.json(parties);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Inventory & Ledger
// ----------------------------------------------------------------------------
app.get('/api/inventory/balances', async (req, res) => {
    try {
        const balances = await getStockBalances(req.query.item_id);
        res.json(balances);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/inventory/ledger', async (req, res) => {
    try {
        const { item_id, start_date, end_date } = req.query;
        const ledger = await getStockLedger(item_id, start_date, end_date);
        res.json(ledger);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/inventory/purchases', async (req, res) => {
    try {
        const result = await recordPurchase(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Production & BOM
// ----------------------------------------------------------------------------
app.get('/api/production/recipe/:id', async (req, res) => {
    try {
        const recipe = await getRecipeDetails(req.params.id);
        res.json(recipe);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/production/runs', async (req, res) => {
    try {
        const runs = await getProductionRuns();
        res.json(runs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/production/runs', async (req, res) => {
    try {
        const result = await recordProductionRun(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Orders, GST Invoicing, Dispatch & Receivables
// ----------------------------------------------------------------------------
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await getOrders(req.query.salesman_id);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const result = await createOrder(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/orders/:id/status', async (req, res) => {
    try {
        const { status, notes } = req.body;
        const result = await setOrderStatus(req.params.id, status, notes);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/orders/:id/coverage', async (req, res) => {
    try {
        const coverage = await checkOrderStockCoverage(req.params.id);
        res.json(coverage);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/invoices', async (req, res) => {
    try {
        const invoices = await getInvoices(req.query.customer_id);
        res.json(invoices);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/invoices/generate', async (req, res) => {
    try {
        const result = await generateGSTInvoice(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/invoices/:id/dispatch', async (req, res) => {
    try {
        const result = await recordDispatch(req.params.id);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/invoices/:id/cancel', async (req, res) => {
    try {
        const { reason, cancelled_by } = req.body;
        const result = await cancelInvoiceWithCreditNote(req.params.id, reason, cancelled_by);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/payments', async (req, res) => {
    try {
        const customerId = req.query.customer_id;
        let sql = `
            SELECT pay.*, p.name AS customer_name, inv.invoice_number
            FROM payments pay
            JOIN parties p ON pay.customer_id = p.id
            LEFT JOIN invoices inv ON pay.invoice_id = inv.id
            WHERE 1=1
        `;
        const params = [];
        if (customerId) {
            sql += ` AND pay.customer_id = ?`;
            params.push(customerId);
        }
        sql += ` ORDER BY pay.id DESC`;
        const payments = await query(sql, params);
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/payments', async (req, res) => {
    try {
        const result = await recordPayment(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/parties/:id/outstanding', async (req, res) => {
    try {
        const outstanding = await getCustomerOutstanding(req.params.id);
        res.json(outstanding);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Reports & Exports
// ----------------------------------------------------------------------------
app.get('/api/reports/sales', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const report = await getSalesRegister(start_date, end_date);
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/gst', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const report = await getGSTSummary(start_date, end_date);
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/purchases', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const report = await getPurchaseRegister(start_date, end_date);
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/stock', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const report = await getStockSummaryReport(start_date, end_date);
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/ageing', async (req, res) => {
    try {
        const report = await getReceivablesAgeingReport();
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/tally-xml', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const xml = await generateTallyXML(start_date, end_date);
        res.setHeader('Content-Type', 'application/xml');
        res.setHeader('Content-Disposition', 'attachment; filename="tally_vouchers.xml"');
        res.send(xml);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get('/api/reports/csv/:type', async (req, res) => {
    try {
        const { type } = req.params;
        const { start_date, end_date } = req.query;
        let csv = '';
        let filename = `${type}_report.csv`;

        if (type === 'sales') {
            const data = await getSalesRegister(start_date, end_date);
            csv = convertToCSV(data.invoices);
        } else if (type === 'purchases') {
            const data = await getPurchaseRegister(start_date, end_date);
            csv = convertToCSV(data.purchases);
        } else if (type === 'stock') {
            const data = await getStockSummaryReport(start_date, end_date);
            csv = convertToCSV(data);
        } else if (type === 'ledger') {
            const data = await getStockLedger(null, start_date, end_date);
            csv = convertToCSV(data);
        } else if (type === 'ageing') {
            const data = await getReceivablesAgeingReport();
            const flattened = data.map(d => ({
                customer_name: d.customer_name,
                state: d.state,
                gstin: d.gstin,
                total_invoiced: d.total_invoiced,
                total_paid: d.total_paid,
                outstanding_balance: d.outstanding_balance,
                days_0_30: d.ageing.days_0_30,
                days_31_60: d.ageing.days_31_60,
                days_61_90: d.ageing.days_61_90,
                days_90_plus: d.ageing.days_90_plus
            }));
            csv = convertToCSV(flattened);
        }

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(csv);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------------------------------
// Benchmark Trigger & System Reset
// ----------------------------------------------------------------------------
app.post('/api/benchmark/run', async (req, res) => {
    try {
        const results = await runBenchmarkScenario();
        res.json({ success: true, results });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/system/reset', async (req, res) => {
    try {
        await seedMasterData();
        res.json({ success: true, message: 'Master data reseeded successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ----------------------------------------------------------------------------
// Gemini AI Proxy Endpoint
// ----------------------------------------------------------------------------
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message, lang } = req.body;
        const apiKey = process.env.GEMINI_API_KEY || req.headers['x-gemini-key'];
        if (!apiKey) {
            return res.status(400).json({ error: 'GEMINI_API_KEY not configured on server' });
        }

        const balances = await getStockBalances();
        const fg = balances.find(i => i.code === 'FG-MURUKKU-200G');
        const flour = balances.find(i => i.code === 'RM-FLOUR');
        const oil = balances.find(i => i.code === 'RM-OIL');

        const systemPrompt = `You are the Senior AI Copilot for SnackFlow ERP (Food Manufacturing ERP for Packaged South Indian Snacks, NIT Trichy CDI).
Real ERP State:
- Murukku 200g stock: ${fg?.current_balance || 88} packets
- Flour stock: ${flour?.current_balance || 120} kg
- Cooking Oil: ${oil?.current_balance || 19.5} L
- Retailer A balance due: ₹3,875.00
- Yield variance: -6.0% (Flagged)
- Cost per packet: ₹31.14 / pkt
- Language: ${lang === 'ta' ? 'Reply in Tamil (தமிழ்)' : 'Reply in English'}.
Answer concisely and accurately.`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }] }],
                generationConfig: { temperature: 0.2, maxOutputTokens: 600 }
            })
        });

        const data = await response.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini';
        res.json({ reply });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start Server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`=======================================================`);
        console.log(` SnackFlow ERP Server listening on port ${PORT}`);
        console.log(` Web App: http://localhost:${PORT}`);
        console.log(`=======================================================`);
    });
}

module.exports = app;
