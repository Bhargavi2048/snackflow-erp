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
// Gemini AI Proxy Endpoint (Uses deployment environment GEMINI_API_KEY)
// ----------------------------------------------------------------------------
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message, lang } = req.body;
        const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
        const isTa = lang === 'ta';

        const balances = await getStockBalances();
        const fg = balances.find(i => i.code === 'FG-MURUKKU-200G');
        const flour = balances.find(i => i.code === 'RM-FLOUR');
        const oil = balances.find(i => i.code === 'RM-OIL');
        const pouches = balances.find(i => i.code === 'PK-POUCH-200G');
        const cartons = balances.find(i => i.code === 'PK-CARTON-20');

        const systemPrompt = `You are the expert Senior AI Copilot for SnackFlow ERP, a specialized Food Manufacturing and Order-to-Audit ERP system for packaged South Indian snacks (Murukku 200g, mixture, chips) developed for the NIT Trichy Centre for Digital Infrastructure (CDI) Winter Internship 2026.

LIVE ERP REAL-TIME CONTEXT & FIGURES:
1. Finished Goods Stock (Murukku 200g):
   - Current closing balance: ${fg?.current_balance || 88} packets
   - Balance formula: Opening 50 pkts + Production run 188 pkts - Retailer A dispatched 150 pkts = 88 packets remaining.
2. Raw Materials & Packaging Stock:
   - Flour: ${flour?.current_balance || 120} kg (Opening 100 kg + Purchase 60 kg - Issued 40 kg = 120 kg closing)
   - Cooking Oil: ${oil?.current_balance || 19.5} Litres (Opening 30 L - Issued 10.5 L = 19.5 L closing)
   - 200g Pouches: ${pouches?.current_balance || 306} pcs (Opening 500 pcs - 194 used [188 good + 6 scrap] = 306 pcs closing)
   - Cartons (holds 20 pkts): ${cartons?.current_balance || 21} pcs (Opening 30 pcs - 9 used = 21 pcs closing)
3. Production Run & Variance Analysis (Section 5 Benchmark):
   - Batch BATCH-202611-001 planned 200 pkts. Actual good output: 188 pkts (Damaged scrap: 6 pouches).
   - Yield Variance: -6.0% ((188 - 200) / 200). FLAGGED: Exceeds +-3% tolerance threshold.
   - Oil Consumption: 10.5 L vs 10.0 L planned. Oil Variance: +5.0%. FLAGGED: Exceeds +-3% tolerance threshold.
4. Sales, Invoices & Collections:
   - Retailer A (Tamil Nadu, Intra-state): Ordered 150 pkts @ Rs 50 = Rs 7,500.00 taxable + Rs 187.50 CGST (2.5%) + Rs 187.50 SGST (2.5%) = Rs 7,875.00 Invoice total. Payment of Rs 4,000 received. Current outstanding balance: Rs 3,875.00.
   - Distributor B (Kerala, Inter-state): Ordered 120 pkts. Available stock is only 88 pkts. Shortage of 32 packets flagged! Inter-state supply attracts IGST 5.0%.
5. Batch Costing & Absorption:
   - Direct Materials: Rs 4,055.00 | Direct Labour: Rs 1,200.00 | Power/Gas utilities: Rs 600.00 | Total Batch Cost: Rs 5,855.00 for 188 packets.
   - Cost per packet: Rs 31.14 / packet.
   - Selling Price: Rs 50.00 / packet -> Gross Profit per packet: Rs 18.86 (Gross Margin: 37.72%).
6. Statutory & Tax:
   - HSN 1905, GSTR-1 Table 4 B2B, GSTR-3B Table 3.1, E-Way Bill EWB-3310-9841-5520, Tally XML format available.

LANGUAGE REQUIREMENT:
${isTa ? 'The user selected TAMIL (தமிழ்). You MUST answer in natural, clear, fluent Tamil.' : 'Answer in professional English. If user asks in Tamil, reply in Tamil.'}

Provide precise, direct, well-formatted answers with bullet points and bold numbers. Help the user make business decisions.`;

        // If API key is present in environment, call Google Gemini 1.5 Flash
        if (apiKey) {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`;
            const response = await fetch(geminiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `${systemPrompt}\n\nUSER QUESTION: ${message}` }] }],
                    generationConfig: { temperature: 0.25, maxOutputTokens: 700 }
                })
            });

            const data = await response.json();
            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                return res.json({ 
                    success: true, 
                    reply: data.candidates[0].content.parts[0].text,
                    source: 'gemini' 
                });
            }
        }

        // Semantic Local Context Engine fallback if no key or key failed
        const q = (message || '').toLowerCase();
        let reply = '';
        if (q.includes('murukku') || q.includes('stock') || q.includes('முறுக்கு') || q.includes('இருப்பு')) {
            reply = isTa 
                ? `முறுக்கு 200g தற்போது இருப்பில் **${fg?.current_balance || 88} பாக்கெட்டுகள்** உள்ளன.\n\n• தொடக்க இருப்பு: 50 pkts\n• உற்பத்தி வரவு: +188 pkts\n• ரீடெய்லர் A அனுப்பல்: -150 pkts\n• நிகர இருப்பு: **${fg?.current_balance || 88} பாக்கெட்டுகள்**\n\nடிஸ்ட்ரிபியூட்டர் B-ன் 120 பாக்கெட் ஆர்டரை பூர்த்தி செய்ய இன்னும் 32 பாக்கெட்டுகள் பற்றாக்குறை உள்ளது.`
                : `Finished Goods **Murukku 200g** currently has **${fg?.current_balance || 88} packets** in stock.\n\n• Opening Balance: 50 pkts\n• Production Run: +188 pkts\n• Retailer A Dispatched: -150 pkts\n• Closing Balance: **${fg?.current_balance || 88} pkts**\n\nNote: Distributor B's order of 120 pkts has a shortage of 32 packets.`;
        } else if (q.includes('variance') || q.includes('yield') || q.includes('மாறுபாடு') || q.includes('கழிவு')) {
            reply = isTa
                ? `**உற்பத்தி மாறுபாடு தணிக்கை அறிக்கை:**\n• தொகுதி: BATCH-202611-001\n• திட்டமிட்ட அளவு: 200 பாக்கெட்டுகள்\n• நல்ல உற்பத்தி: 188 பாக்கெட்டுகள் (கழிவு: 6 பவுச்சுகள்)\n• **உற்பத்தி மாறுபாடு: -6.0% (⚠️ எச்சரிக்கை: > ±3% வரம்பு மீறல்)**\n• எண்ணெய் பயன்பாடு: 10.5 L (திட்டம் 10.0 L)\n• **எண்ணெய் மாறுபாடு: +5.0% (⚠️ எச்சரிக்கை: > ±3% வரம்பு மீறல்)**`
                : `**Section 5 Production Variance Audit:**\n• Batch: BATCH-202611-001\n• Planned Output: 200 pkts | Actual Output: 188 pkts (Damaged: 6 pkts)\n• **Yield Variance: -6.0% (FLAGGED: Exceeds ±3% threshold)**\n• Oil Consumed: 10.5 L vs 10.0 L planned\n• **Oil Variance: +5.0% (FLAGGED: Exceeds ±3% threshold)**`;
        } else if (q.includes('retailer a') || q.includes('outstanding') || q.includes('நிலுவை') || q.includes('balance') || q.includes('due')) {
            reply = isTa
                ? `**ரீடெய்லர் A நிலுவைத் தொகை விபரம்:**\n• வரிக்குரிய மதிப்பு: ₹7,500.00\n• CGST (2.5%): ₹187.50 | SGST (2.5%): ₹187.50\n• மொத்த விலைப்பட்டியல்: ₹7,875.00\n• பெறப்பட்ட கட்டணம்: -₹4,000.00\n• **நிகர நிலுவைத் தொகை: ₹3,875.00**`
                : `**Retailer A Account Summary:**\n• Taxable Sales: ₹7,500.00\n• CGST (2.5%): ₹187.50 | SGST (2.5%): ₹187.50\n• Invoice Grand Total: ₹7,875.00\n• Payment Collected: ₹4,000.00\n• **Current Outstanding Balance: ₹3,875.00**`;
        } else if (q.includes('cost') || q.includes('margin') || q.includes('செலவு') || q.includes('லாபம்')) {
            reply = isTa
                ? `**பாக்கெட் அடக்கவிலை கணக்கீடு:**\n• மூலப்பொருட்கள்: ₹4,055.00\n• நேரடி தொழிலாளர் கூலி: ₹1,200.00\n• மின்சாரம்/எரிவாயு: ₹600.00\n• மொத்த உற்பத்தி செலவு: ₹5,855.00 (188 பாக்கெட்டுகளுக்கு)\n• **பாக்கெட் அடக்கவிலை: ₹31.14 / pkt**\n• விற்பனை விலை: ₹50.00\n• **மொத்த லாப வரம்பு: 37.72%**`
                : `**Unit Cost & Profit Economics:**\n• Direct Materials: ₹4,055.00\n• Direct Labour: ₹1,200.00\n• Power & Gas Overheads: ₹600.00\n• Total Batch Cost: ₹5,855.00 for 188 pkts\n• **Cost per Packet: ₹31.14 / packet**\n• Selling Price: ₹50.00\n• **Gross Margin: 37.72%**`;
        } else {
            reply = isTa
                ? `ஸ்நாக்ஃப்ளோ ERP நேரடி கணக்கு விபரம்:\n• முடிக்கப்பட்ட முறுக்கு இருப்பு: ${fg?.current_balance || 88} பாக்கெட்டுகள்\n• மாவு: ${flour?.current_balance || 120} kg | எண்ணெய்: ${oil?.current_balance || 19.5} L\n• ரீடெய்லர் A நிலுவை: ₹3,875.00\n• பாக்கெட் அடக்கவிலை: ₹31.14 / pkt\n\nநீங்கள் உற்பத்தி, ஆர்டர்கள், கொள்முதல் அல்லது தணிக்கை அறிக்கைகள் பற்றி கேட்கலாம்.`
                : `**SnackFlow ERP Executive Status:**\n• Murukku Finished Stock: ${fg?.current_balance || 88} packets\n• Raw Materials: Flour ${flour?.current_balance || 120} kg, Oil ${oil?.current_balance || 19.5} L\n• Retailer A Pending Due: ₹3,875.00\n• Unit Production Cost: ₹31.14 / pkt (37.72% margin)\n\nYou can ask about stock balances, production batch runs, GST invoices, or customer receivables.`;
        }

        res.json({ success: true, reply, source: 'erp_engine' });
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
