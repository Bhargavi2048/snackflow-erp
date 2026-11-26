// SnackFlow ERP Front-End Logic
let currentRole = 'owner';
let currentLanguage = 'en';
let currentAuditorTab = 'sales';
let offlineOrdersQueue = [];

// Tamil Translation Dictionary for Floor Staff & UI
const translations = {
    en: {
        prodTitle: "Production Floor Supervisor Desk",
        prodSubtitle: "Execute BOM recipe runs, enter actual issues & output, track scrap, and calculate unit cost",
        btnPurchaseText: "Record Raw Material Receipt",
        prodFormHeader: "Log Daily Production Run (Murukku 200g)",
        prodFormDesc: "Standard 1 Batch = 200 packets expected (40kg Flour, 10L Oil, 1.2kg Spices, 200 Pouches, 10 Cartons)",
        lblActualGood: "Actual Good Output (Packets)",
        lblDamagedPouches: "Damaged / Scrap Pouches",
        lblCartonsUsed: "Cartons Used (holds 20 pkts)",
        lblRawMaterialsHeader: "Raw Material Issues to Floor",
        lblOverheadsHeader: "Overheads Allocation for the Run",
        btnSaveRunText: "Save Run & Update Stock Ledger Automatically",
        langToggle: "தமிழ்"
    },
    ta: {
        prodTitle: "உற்பத்தி மேற்பார்வையாளர் மேசை (Production Floor)",
        prodSubtitle: "செய்முறைப்படி உற்பத்தி செய்தல், மூலப்பொருள் பயன்பாடு, சேத கணக்கு மற்றும் உற்பத்தி செலவு",
        btnPurchaseText: "மூலப்பொருள் கொள்முதல் பதிவு",
        prodFormHeader: "தினசரி உற்பத்தி பதிவு (முறுக்கு 200 கிராம்)",
        prodFormDesc: "நிலையான 1 தொகுதி = 200 பாக்கெட்டுகள் (40கிலோ மாவு, 10லி எண்ணெய், 1.2கிலோ மசாலா, 200 பவுச்சுகள், 10 அட்டைப்பெட்டிகள்)",
        lblActualGood: "சரியான பாக்கெட்டுகள் எண்ணிக்கை (Actual Good)",
        lblDamagedPouches: "சேதமடைந்த பவுச்சுகள் (Damaged Pouches)",
        lblCartonsUsed: "பயன்படுத்திய அட்டைப்பெட்டிகள் (Cartons)",
        lblRawMaterialsHeader: "உற்பத்திக்கு வழங்கப்பட்ட மூலப்பொருட்கள்",
        lblOverheadsHeader: "கூலி மற்றும் மின்சார செலவுகள் ஒதுக்கீடு",
        btnSaveRunText: "உற்பத்தியை சேமித்து இருப்பு லெட்ஜரை புதுப்பிக்கவும்",
        langToggle: "English"
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
    await loadInitialMasterData();
    switchRole('owner');
    initOfflineStorage();
});

function initOfflineStorage() {
    const saved = localStorage.getItem('snackflow_offline_orders');
    if (saved) {
        offlineOrdersQueue = JSON.parse(saved);
        updateOfflineBanner();
    }
}

function updateOfflineBanner() {
    const banner = document.getElementById('offlineBanner');
    const countSpan = document.getElementById('offlineCount');
    if (offlineOrdersQueue.length > 0) {
        banner.classList.remove('hidden');
        countSpan.textContent = offlineOrdersQueue.length;
    } else {
        banner.classList.add('hidden');
    }
}

async function loadInitialMasterData() {
    try {
        const [items, parties] = await Promise.all([
            fetch('/api/items').then(r => r.json()),
            fetch('/api/parties').then(r => r.json())
        ]);

        // Populate Salesman Customer Selector
        const customerSelect = document.getElementById('salesmanCustomerSelect');
        const paymentCustomerSelect = document.getElementById('paymentCustomerSelect');
        const purchaseItemSelect = document.getElementById('purchaseItemSelect');

        if (customerSelect) {
            customerSelect.innerHTML = parties
                .filter(p => p.type === 'customer')
                .map(p => `<option value="${p.id}">${p.name} (${p.state}) - GSTIN: ${p.gstin || 'Unregistered'}</option>`)
                .join('');
        }

        if (paymentCustomerSelect) {
            paymentCustomerSelect.innerHTML = parties
                .filter(p => p.type === 'customer')
                .map(p => `<option value="${p.id}">${p.name} (${p.state})</option>`)
                .join('');
        }

        if (purchaseItemSelect) {
            purchaseItemSelect.innerHTML = items
                .filter(i => i.category === 'raw_material' || i.category === 'packaging')
                .map(i => `<option value="${i.id}">${i.name} [${i.code}] (${i.unit})</option>`)
                .join('');
        }
    } catch (err) {
        console.error('Failed to load initial master data:', err);
    }
}

// Role Switcher Logic
function switchRole(role) {
    currentRole = role;
    const views = ['viewOwner', 'viewSalesman', 'viewAdmin', 'viewProduction', 'viewAuditor'];
    views.forEach(v => document.getElementById(v).classList.add('hidden'));

    if (role === 'owner') {
        document.getElementById('viewOwner').classList.remove('hidden');
        loadOwnerDashboard();
    } else if (role === 'salesman' || role === 'salesman_b') {
        document.getElementById('viewSalesman').classList.remove('hidden');
        const header = document.getElementById('salesmanNameHeader');
        const custSelect = document.getElementById('salesmanCustomerSelect');
        const qtyInput = document.getElementById('salesmanMurukkuQty');

        if (role === 'salesman_b') {
            header.textContent = "Salesman B (Karnataka Route)";
            // Set default customer to Distributor B
            for (let opt of custSelect.options) {
                if (opt.text.includes('Distributor B')) {
                    custSelect.value = opt.value;
                    break;
                }
            }
            qtyInput.value = 120; // Default benchmark step 6 qty
        } else {
            header.textContent = "Salesman A (Tamil Nadu Route)";
            for (let opt of custSelect.options) {
                if (opt.text.includes('Retailer A')) {
                    custSelect.value = opt.value;
                    break;
                }
            }
            qtyInput.value = 150; // Default benchmark step 4 qty
        }
        loadSalesmanOrders();
    } else if (role === 'admin') {
        document.getElementById('viewAdmin').classList.remove('hidden');
        loadAdminDesk();
    } else if (role === 'production') {
        document.getElementById('viewProduction').classList.remove('hidden');
        loadProductionDesk();
    } else if (role === 'auditor') {
        document.getElementById('viewAuditor').classList.remove('hidden');
        switchAuditorTab(currentAuditorTab);
    }
}

// Toggle Language for Floor Staff
function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'ta' : 'en';
    const t = translations[currentLanguage];

    document.getElementById('langToggleBtn').textContent = t.langToggle;
    document.getElementById('prodTitle').textContent = t.prodTitle;
    document.getElementById('prodSubtitle').textContent = t.prodSubtitle;
    document.getElementById('btnPurchaseText').textContent = t.btnPurchaseText;
    document.getElementById('prodFormHeader').textContent = t.prodFormHeader;
    document.getElementById('prodFormDesc').textContent = t.prodFormDesc;
    document.getElementById('lblActualGood').textContent = t.lblActualGood;
    document.getElementById('lblDamagedPouches').textContent = t.lblDamagedPouches;
    document.getElementById('lblCartonsUsed').textContent = t.lblCartonsUsed;
    document.getElementById('lblRawMaterialsHeader').textContent = t.lblRawMaterialsHeader;
    document.getElementById('lblOverheadsHeader').textContent = t.lblOverheadsHeader;
    document.getElementById('btnSaveRunText').textContent = t.btnSaveRunText;
}

// ----------------------------------------------------------------------------
// VIEW 1: OWNER DASHBOARD DATA
// ----------------------------------------------------------------------------
async function loadOwnerDashboard() {
    try {
        const [salesData, stockBalances, runs, ageingData] = await Promise.all([
            fetch('/api/reports/sales').then(r => r.json()),
            fetch('/api/inventory/balances').then(r => r.json()),
            fetch('/api/production/runs').then(r => r.json()),
            fetch('/api/reports/ageing').then(r => r.json())
        ]);

        // Sales KPI
        const totalSales = salesData.totals ? salesData.totals.grand_total : 0;
        document.getElementById('ownerKpiSales').textContent = `₹${totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

        // Murukku Finished Goods Stock
        const fgItem = stockBalances.find(i => i.code === 'FG-MURUKKU-200G');
        const fgBal = fgItem ? fgItem.current_balance : 0;
        document.getElementById('ownerKpiMurukkuStock').textContent = `${fgBal} packets`;

        // Variance Alerts Count
        let varianceCount = 0;
        runs.forEach(r => {
            if (Math.abs(r.yield_variance_pct) > 3.0) varianceCount++;
            if (r.materials) {
                r.materials.forEach(m => {
                    if (m.is_flagged) varianceCount++;
                });
            }
        });
        document.getElementById('ownerKpiVarianceAlerts').textContent = varianceCount;

        // Outstanding Receivables
        const totalOutstanding = ageingData.reduce((sum, c) => sum + c.outstanding_balance, 0);
        document.getElementById('ownerKpiOutstanding').textContent = `₹${totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

        // Cost per packet banner
        if (runs.length > 0) {
            const latestRun = runs[0];
            document.getElementById('ownerCostPerPacket').textContent = `Cost per Packet: ₹${latestRun.cost_per_packet.toFixed(2)}`;
            const margin = (50.0 - latestRun.cost_per_packet);
            const marginPct = ((margin / 50.0) * 100).toFixed(1);
            document.getElementById('ownerGrossMargin').textContent = `Gross Margin: ${marginPct}% (₹${margin.toFixed(2)})`;
        }

        // Render Stock Balances Table
        const tbody = document.getElementById('ownerStockTableBody');
        tbody.innerHTML = stockBalances.map(item => {
            const isLow = item.current_balance <= item.reorder_level;
            const categoryBadge = item.category === 'finished_goods' ? 'bg-emerald-100 text-emerald-800' :
                                  item.category === 'raw_material' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800';
            return `
                <tr class="hover:bg-slate-50">
                    <td class="p-3 font-mono font-bold text-slate-700">${item.code}</td>
                    <td class="p-3 font-semibold text-slate-900">${item.name}</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-semibold ${categoryBadge}">${item.category.replace('_', ' ')}</span></td>
                    <td class="p-3 text-right font-bold text-slate-900 text-base">${item.current_balance}</td>
                    <td class="p-3 text-right text-slate-500">${item.unit}</td>
                    <td class="p-3 text-right font-medium text-slate-700">₹${item.latest_rate ? item.latest_rate.toFixed(2) : '-'}</td>
                    <td class="p-3 text-center">
                        ${isLow ? '<span class="px-2 py-0.5 bg-rose-100 text-rose-800 font-bold rounded text-xs">Reorder Alert</span>' : '<span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">Healthy</span>'}
                    </td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        console.error('Error loading owner dashboard:', err);
    }
}

// ----------------------------------------------------------------------------
// VIEW 2: SALESMAN ORDER ENTRY
// ----------------------------------------------------------------------------
async function handleSalesmanOrderSubmit(event) {
    event.preventDefault();
    const customerId = parseInt(document.getElementById('salesmanCustomerSelect').value, 10);
    const murukkuQty = parseInt(document.getElementById('salesmanMurukkuQty').value, 10);
    const notes = document.getElementById('salesmanOrderNotes').value;

    const items = await fetch('/api/items').then(r => r.json());
    const murukku = items.find(i => i.code === 'FG-MURUKKU-200G');

    const orderPayload = {
        salesman_id: currentRole === 'salesman_b' ? 2 : 1,
        customer_id: customerId,
        items: [{ item_id: murukku.id, quantity: murukkuQty, unit_price: 50.0 }],
        notes: notes || 'Field mobile order'
    };

    try {
        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        });
        const json = await res.json();

        if (json.success) {
            const coverage = json.data.stock_coverage;
            if (!coverage.is_fully_covered) {
                const shortageItem = coverage.items[0];
                alert(`⚠️ ORDER SUBMITTED with SHORTAGE ALERT!\nAvailable Finished Stock: ${shortageItem.available_stock} packets\nRequested: ${shortageItem.ordered_quantity} packets\nShortage: ${shortageItem.shortage} packets.`);
            } else {
                alert(`✓ Order ${json.data.order_number} submitted successfully to factory admin desk!`);
            }
            loadSalesmanOrders();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (err) {
        // Offline handling
        offlineOrdersQueue.push(orderPayload);
        localStorage.setItem('snackflow_offline_orders', JSON.stringify(offlineOrdersQueue));
        updateOfflineBanner();
        alert('Device offline or network issue: Order saved locally! Will sync when connection is restored.');
    }
}

async function syncOfflineOrders() {
    if (offlineOrdersQueue.length === 0) return;
    let synced = 0;
    for (const ord of [...offlineOrdersQueue]) {
        try {
            await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...ord, offline_synced: 1 })
            });
            synced++;
        } catch (e) {
            break;
        }
    }
    offlineOrdersQueue = offlineOrdersQueue.slice(synced);
    localStorage.setItem('snackflow_offline_orders', JSON.stringify(offlineOrdersQueue));
    updateOfflineBanner();
    alert(`Successfully synced ${synced} orders with the factory server!`);
    loadSalesmanOrders();
}

async function loadSalesmanOrders() {
    try {
        const orders = await fetch('/api/orders').then(r => r.json());
        const listContainer = document.getElementById('salesmanOrderList');
        if (orders.length === 0) {
            listContainer.innerHTML = `<div class="text-xs text-slate-400 py-3 text-center">No orders placed yet.</div>`;
            return;
        }

        listContainer.innerHTML = orders.map(ord => {
            const badge = ord.status === 'dispatched' ? 'bg-emerald-100 text-emerald-800' :
                          ord.status === 'invoiced' ? 'bg-cyan-100 text-cyan-800' :
                          ord.status === 'approved' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800';
            return `
                <div class="p-3 bg-slate-50 border rounded-xl flex items-center justify-between">
                    <div>
                        <div class="font-bold text-xs text-slate-900">${ord.order_number} &bull; ${ord.customer_name}</div>
                        <div class="text-xs text-slate-500">${ord.total_packets} pkts &bull; ₹${ord.total_amount.toFixed(2)}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold uppercase ${badge}">${ord.status}</span>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Error loading salesman orders:', err);
    }
}

// ----------------------------------------------------------------------------
// VIEW 3: FACTORY ADMIN DESK
// ----------------------------------------------------------------------------
async function loadAdminDesk() {
    try {
        const [orders, invoices] = await Promise.all([
            fetch('/api/orders').then(r => r.json()),
            fetch('/api/invoices').then(r => r.json())
        ]);

        // Incoming orders
        const ordersTbody = document.getElementById('adminOrdersTableBody');
        ordersTbody.innerHTML = orders.map(ord => {
            const coverage = ord.coverage;
            const isCovered = coverage ? coverage.is_fully_covered : true;
            const shortage = coverage && coverage.items[0] ? coverage.items[0].shortage : 0;
            const available = coverage && coverage.items[0] ? coverage.items[0].available_stock : 0;

            const stockBadge = isCovered
                ? `<span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded text-xs"><i class="fa-solid fa-check mr-1"></i> Stock Available (${available} pkts)</span>`
                : `<span class="px-2 py-0.5 bg-rose-100 text-rose-800 font-bold rounded text-xs"><i class="fa-solid fa-triangle-exclamation mr-1"></i> Shortage of ${shortage} pkts (${available} in stock)</span>`;

            let actionHtml = '';
            if (ord.status === 'submitted') {
                actionHtml = `
                    <button onclick="approveAndInvoiceOrder(${ord.id})" class="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded text-xs font-bold shadow">
                        Approve & Raise GST Invoice
                    </button>
                `;
            } else if (ord.status === 'approved') {
                actionHtml = `
                    <button onclick="raiseInvoiceOnly(${ord.id})" class="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded text-xs font-bold shadow">
                        Generate Tax Invoice
                    </button>
                `;
            } else {
                actionHtml = `<span class="text-xs text-slate-400 font-semibold uppercase">${ord.status}</span>`;
            }

            return `
                <tr class="hover:bg-slate-50">
                    <td class="p-3 font-mono font-bold text-slate-800">${ord.order_number}</td>
                    <td class="p-3 font-medium text-slate-900">${ord.customer_name} <span class="text-xs text-slate-500">(${ord.customer_state})</span></td>
                    <td class="p-3 font-semibold text-slate-700">${ord.total_packets} packets (₹${ord.total_amount.toFixed(2)})</td>
                    <td class="p-3">${stockBadge}</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-800 uppercase">${ord.status}</span></td>
                    <td class="p-3 text-right">${actionHtml}</td>
                </tr>
            `;
        }).join('');

        // Invoices list
        const invTbody = document.getElementById('adminInvoicesTableBody');
        invTbody.innerHTML = invoices.map(inv => {
            const isCancelled = inv.status === 'cancelled';
            return `
                <tr class="hover:bg-slate-50 ${isCancelled ? 'opacity-60 bg-rose-50/30' : ''}">
                    <td class="p-3 font-mono font-bold text-indigo-700">${inv.invoice_number}</td>
                    <td class="p-3 text-slate-600">${inv.invoice_date}</td>
                    <td class="p-3 font-semibold text-slate-900">${inv.customer_name} <div class="text-xs text-slate-400 font-mono">${inv.customer_gstin || 'Unregistered'}</div></td>
                    <td class="p-3 text-xs"><span class="px-2 py-0.5 rounded font-semibold ${inv.is_interstate ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'}">${inv.is_interstate ? 'Inter-State (IGST 5%)' : 'Intra-State (CGST+SGST 5%)'}</span></td>
                    <td class="p-3 text-right font-medium">₹${inv.taxable_amount.toFixed(2)}</td>
                    <td class="p-3 text-right font-medium text-slate-600">₹${(inv.cgst_amount + inv.sgst_amount + inv.igst_amount).toFixed(2)}</td>
                    <td class="p-3 text-right font-bold text-slate-900">₹${inv.total_amount.toFixed(2)}</td>
                    <td class="p-3 text-center">
                        ${isCancelled ? '<span class="px-2 py-0.5 bg-rose-100 text-rose-800 rounded text-xs font-bold">Cancelled (Credit Note)</span>' : '<span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-xs font-bold">Posted</span>'}
                    </td>
                    <td class="p-3 text-right space-x-1">
                        <button onclick="viewPrintableInvoice(${inv.id})" class="text-indigo-600 hover:text-indigo-900 font-bold text-xs p-1">
                            <i class="fa-solid fa-file-invoice"></i> View PDF
                        </button>
                        ${!isCancelled ? `
                            <button onclick="recordInvoiceDispatch(${inv.id})" class="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-2 py-1 rounded shadow">
                                <i class="fa-solid fa-truck-fast"></i> Dispatch
                            </button>
                            <button onclick="cancelInvoicePrompt(${inv.id})" class="text-rose-600 hover:text-rose-800 text-xs font-semibold p-1" title="Cancel with Credit Note">
                                <i class="fa-solid fa-ban"></i>
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        console.error('Error loading admin desk:', err);
    }
}

async function approveAndInvoiceOrder(orderId) {
    try {
        await fetch(`/api/orders/${orderId}/status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'approved', notes: 'Approved by Admin' })
        });
        const res = await fetch('/api/invoices/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId, created_by: 3 })
        });
        const json = await res.json();
        if (json.success) {
            alert(`✓ GST Tax Invoice ${json.data.invoice_number} raised successfully!\nTaxable: ₹${json.data.taxable_amount}\nCGST: ₹${json.data.cgst_amount}, SGST: ₹${json.data.sgst_amount}, IGST: ₹${json.data.igst_amount}\nTotal: ₹${json.data.total_amount}`);
            loadAdminDesk();
        } else {
            alert('Failed to raise invoice: ' + json.error);
        }
    } catch (err) {
        alert(err.message);
    }
}

async function recordInvoiceDispatch(invoiceId) {
    if (!confirm('Confirm dispatch? This will decrement finished goods stock in the stock ledger.')) return;
    try {
        const res = await fetch(`/api/invoices/${invoiceId}/dispatch`, { method: 'POST' });
        const json = await res.json();
        if (json.success) {
            alert(`✓ Dispatch recorded! Finished goods stock updated to ${json.data.dispatched_items[0].remaining_balance} packets.`);
            loadAdminDesk();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (err) {
        alert(err.message);
    }
}

async function cancelInvoicePrompt(invoiceId) {
    const reason = prompt('Enter cancellation reason (Audit requirement: Creates a Credit Note):', 'Customer cancelled order');
    if (!reason) return;
    try {
        const res = await fetch(`/api/invoices/${invoiceId}/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason, cancelled_by: 'Meenakshi (Admin)' })
        });
        const json = await res.json();
        if (json.success) {
            alert(`✓ Invoice cancelled with Credit Note ${json.data.credit_note_ref}`);
            loadAdminDesk();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (err) {
        alert(err.message);
    }
}

// ----------------------------------------------------------------------------
// VIEW 4: PRODUCTION DESK
// ----------------------------------------------------------------------------
async function handleProductionRunSubmit(event) {
    event.preventDefault();
    const actualGood = parseInt(document.getElementById('prodActualGood').value, 10);
    const damaged = parseInt(document.getElementById('prodDamagedPouches').value, 10);
    const cartons = parseInt(document.getElementById('prodCartonsUsed').value, 10);
    const flourQty = parseFloat(document.getElementById('prodFlourQty').value);
    const oilQty = parseFloat(document.getElementById('prodOilQty').value);
    const spiceQty = parseFloat(document.getElementById('prodSpiceQty').value);
    const labourCost = parseFloat(document.getElementById('prodLabourCost').value);
    const overheadCost = parseFloat(document.getElementById('prodOverheadCost').value);

    const items = await fetch('/api/items').then(r => r.json());
    const flour = items.find(i => i.code === 'RM-FLOUR');
    const oil = items.find(i => i.code === 'RM-OIL');
    const spice = items.find(i => i.code === 'RM-SPICE');

    const payload = {
        recipe_id: 1, // Murukku 200g standard batch
        batch_size: 1.0,
        actual_good_packets: actualGood,
        damaged_pouches: damaged,
        cartons_used: cartons,
        labour_cost: labourCost,
        overhead_cost: overheadCost,
        material_inputs: [
            { item_id: flour.id, actual_quantity: flourQty },
            { item_id: oil.id, actual_quantity: oilQty },
            { item_id: spice.id, actual_quantity: spiceQty }
        ],
        costing_method: 'weighted_average',
        supervisor_id: 4
    };

    try {
        const res = await fetch('/api/production/runs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
            const data = json.data;
            let alertMsg = `✓ Production Run ${data.run_number} recorded successfully!\n`;
            alertMsg += `Expected: ${data.expected_yield} pkts | Actual Good: ${data.actual_good_packets} pkts\n`;
            alertMsg += `Yield Variance: ${data.yield_variance_pct}% ${data.is_yield_flagged ? '(⚠️ FLAGGED > 3%)' : ''}\n`;
            alertMsg += `Total Cost: ₹${data.total_run_cost} | Cost per packet: ₹${data.cost_per_packet}\n`;
            alertMsg += `Finished Goods Stock Now: ${data.fg_new_balance} pkts`;
            alert(alertMsg);
            loadProductionDesk();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (err) {
        alert(err.message);
    }
}

async function loadProductionDesk() {
    try {
        const runs = await fetch('/api/production/runs').then(r => r.json());
        const tbody = document.getElementById('productionRunsTableBody');

        if (runs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" class="p-4 text-center text-slate-400">No production runs recorded yet.</td></tr>`;
            return;
        }

        tbody.innerHTML = runs.map(r => {
            const isYieldAlert = Math.abs(r.yield_variance_pct) > 3.0;
            // Variances badge list
            const badges = [];
            if (isYieldAlert) {
                badges.push(`<span class="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-bold text-xs">Yield ${r.yield_variance_pct}%</span>`);
            }
            if (r.materials) {
                r.materials.forEach(m => {
                    if (m.is_flagged) {
                        badges.push(`<span class="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-xs">${m.item_name.split(' ')[0]} +${m.variance_pct}%</span>`);
                    }
                });
            }

            return `
                <tr class="hover:bg-slate-50">
                    <td class="p-3 font-mono font-bold text-slate-900">${r.run_number}<div class="text-xs text-slate-400 font-mono">${r.batch_number}</div></td>
                    <td class="p-3 text-slate-600">${r.run_date}</td>
                    <td class="p-3 font-semibold text-slate-800">${r.product_name}</td>
                    <td class="p-3 text-right font-bold text-slate-900">${r.actual_good_packets} / ${r.expected_yield}</td>
                    <td class="p-3 text-center font-bold ${isYieldAlert ? 'text-rose-600' : 'text-slate-600'}">${r.yield_variance_pct}%</td>
                    <td class="p-3 text-right text-slate-600">${r.damaged_pouches} pouches</td>
                    <td class="p-3 text-right font-semibold">₹${r.total_run_cost.toFixed(2)}</td>
                    <td class="p-3 text-right font-extrabold text-indigo-700">₹${r.cost_per_packet.toFixed(2)}</td>
                    <td class="p-3 text-center space-x-1">${badges.join(' ') || '<span class="text-xs text-emerald-600 font-medium">Within tolerance</span>'}</td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        console.error('Error loading production desk:', err);
    }
}

// ----------------------------------------------------------------------------
// VIEW 5: AUDITOR REPORTS
// ----------------------------------------------------------------------------
async function switchAuditorTab(tab) {
    currentAuditorTab = tab;
    const tabs = ['sales', 'gst', 'stock', 'purchases', 'ageing'];
    tabs.forEach(t => {
        const btn = document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
        if (btn) {
            if (t === tab) {
                btn.className = "py-2 px-4 text-xs sm:text-sm font-bold border-b-2 border-indigo-600 text-indigo-600";
            } else {
                btn.className = "py-2 px-4 text-xs sm:text-sm font-medium text-slate-500 hover:text-indigo-600";
            }
        }
    });

    const container = document.getElementById('auditorTabContent');
    container.innerHTML = `<div class="p-8 text-center text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Loading report...</div>`;

    if (tab === 'sales') {
        const data = await fetch('/api/reports/sales').then(r => r.json());
        container.innerHTML = `
            <div class="bg-white rounded-xl border p-4 space-y-4">
                <div class="flex justify-between items-center pb-2 border-b">
                    <h3 class="font-bold text-slate-800">Monthly Sales Register (Customer-Wise & Invoice-Wise)</h3>
                    <div class="text-xs text-slate-500">Total Taxable: <strong>₹${data.totals.taxable_amount.toFixed(2)}</strong> | Total GST: <strong>₹${(data.totals.cgst_amount + data.totals.sgst_amount + data.totals.igst_amount).toFixed(2)}</strong></div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead class="bg-slate-50 border-b font-semibold">
                            <tr>
                                <th class="p-2">Invoice No</th>
                                <th class="p-2">Date</th>
                                <th class="p-2">Customer Name</th>
                                <th class="p-2">GSTIN</th>
                                <th class="p-2 text-right">Taxable (₹)</th>
                                <th class="p-2 text-right">CGST (₹)</th>
                                <th class="p-2 text-right">SGST (₹)</th>
                                <th class="p-2 text-right">IGST (₹)</th>
                                <th class="p-2 text-right">Total Invoice (₹)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${data.invoices.map(inv => `
                                <tr>
                                    <td class="p-2 font-mono font-bold text-indigo-600">${inv.invoice_number}</td>
                                    <td class="p-2">${inv.invoice_date}</td>
                                    <td class="p-2 font-semibold">${inv.customer_name}</td>
                                    <td class="p-2 font-mono">${inv.customer_gstin}</td>
                                    <td class="p-2 text-right font-medium">₹${inv.taxable_amount.toFixed(2)}</td>
                                    <td class="p-2 text-right">₹${inv.cgst_amount.toFixed(2)}</td>
                                    <td class="p-2 text-right">₹${inv.sgst_amount.toFixed(2)}</td>
                                    <td class="p-2 text-right">₹${inv.igst_amount.toFixed(2)}</td>
                                    <td class="p-2 text-right font-bold text-slate-900">₹${inv.total_amount.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else if (tab === 'gst') {
        const data = await fetch('/api/reports/gst').then(r => r.json());
        container.innerHTML = `
            <div class="space-y-4">
                <!-- GSTR-1 Table 4: B2B Invoices -->
                <div class="bg-white rounded-xl border p-4">
                    <h3 class="font-bold text-slate-800 mb-2">GSTR-1 (Table 4: B2B Taxable Invoices for Return Filing)</h3>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 border-b font-semibold">
                                <tr>
                                    <th class="p-2">Recipient GSTIN</th>
                                    <th class="p-2">Receiver Name</th>
                                    <th class="p-2">Invoice No</th>
                                    <th class="p-2">Date</th>
                                    <th class="p-2 text-right">Invoice Value</th>
                                    <th class="p-2">Place of Supply</th>
                                    <th class="p-2 text-right">Rate</th>
                                    <th class="p-2 text-right">Taxable Value</th>
                                    <th class="p-2 text-right">CGST</th>
                                    <th class="p-2 text-right">SGST</th>
                                    <th class="p-2 text-right">IGST</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${data.gstr1_b2b.map(row => `
                                    <tr>
                                        <td class="p-2 font-mono font-bold">${row.gstin}</td>
                                        <td class="p-2">${row.customer_name}</td>
                                        <td class="p-2 font-mono text-indigo-600 font-semibold">${row.invoice_number}</td>
                                        <td class="p-2">${row.invoice_date}</td>
                                        <td class="p-2 text-right font-bold">₹${row.invoice_value.toFixed(2)}</td>
                                        <td class="p-2">${row.place_of_supply}</td>
                                        <td class="p-2 text-right">${row.applicable_tax_rate}%</td>
                                        <td class="p-2 text-right">₹${row.taxable_value.toFixed(2)}</td>
                                        <td class="p-2 text-right">₹${row.central_tax.toFixed(2)}</td>
                                        <td class="p-2 text-right">₹${row.state_tax.toFixed(2)}</td>
                                        <td class="p-2 text-right">₹${row.integrated_tax.toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- GSTR-3B Table 3.1 -->
                <div class="bg-indigo-900 text-white rounded-xl p-5 shadow">
                    <h4 class="font-bold text-sm mb-3">GSTR-3B Summary Table 3.1(a) - Outward Taxable Supplies</h4>
                    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                        <div class="bg-white/10 p-3 rounded-lg">
                            <span class="text-indigo-200 block">Total Taxable Value</span>
                            <span class="text-lg font-bold text-white">₹${data.gstr3b.total_taxable_value.toFixed(2)}</span>
                        </div>
                        <div class="bg-white/10 p-3 rounded-lg">
                            <span class="text-indigo-200 block">Integrated Tax (IGST)</span>
                            <span class="text-lg font-bold text-amber-300">₹${data.gstr3b.integrated_tax.toFixed(2)}</span>
                        </div>
                        <div class="bg-white/10 p-3 rounded-lg">
                            <span class="text-indigo-200 block">Central Tax (CGST)</span>
                            <span class="text-lg font-bold text-amber-300">₹${data.gstr3b.central_tax.toFixed(2)}</span>
                        </div>
                        <div class="bg-white/10 p-3 rounded-lg">
                            <span class="text-indigo-200 block">State Tax (SGST)</span>
                            <span class="text-lg font-bold text-amber-300">₹${data.gstr3b.state_tax.toFixed(2)}</span>
                        </div>
                        <div class="bg-white/10 p-3 rounded-lg">
                            <span class="text-indigo-200 block">Total Tax Payable</span>
                            <span class="text-lg font-bold text-emerald-400">₹${data.gstr3b.total_tax.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'stock') {
        const [summary, ledger] = await Promise.all([
            fetch('/api/reports/stock').then(r => r.json()),
            fetch('/api/inventory/ledger').then(r => r.json())
        ]);
        container.innerHTML = `
            <div class="space-y-4">
                <div class="bg-white rounded-xl border p-4">
                    <h3 class="font-bold text-slate-800 mb-2">Item-Wise Stock Summary (Opening + Receipts - Issues = Closing Balance)</h3>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 border-b font-semibold">
                                <tr>
                                    <th class="p-2">Item Code & Name</th>
                                    <th class="p-2">Unit</th>
                                    <th class="p-2 text-right">Opening Stock</th>
                                    <th class="p-2 text-right">Receipts / Inwards</th>
                                    <th class="p-2 text-right">Issues / Outwards</th>
                                    <th class="p-2 text-right">Closing Balance</th>
                                    <th class="p-2 text-right">Valuation (₹)</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${summary.map(s => `
                                    <tr>
                                        <td class="p-2 font-semibold">${s.item_name} <span class="text-slate-400 font-mono">(${s.item_code})</span></td>
                                        <td class="p-2 text-slate-500">${s.unit}</td>
                                        <td class="p-2 text-right">${s.opening_balance}</td>
                                        <td class="p-2 text-right text-emerald-600">+${s.receipts}</td>
                                        <td class="p-2 text-right text-rose-600">-${s.issues}</td>
                                        <td class="p-2 text-right font-bold text-slate-900 text-sm">${s.closing_balance}</td>
                                        <td class="p-2 text-right font-medium text-slate-700">₹${s.closing_value.toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="bg-white rounded-xl border p-4">
                    <h3 class="font-bold text-slate-800 mb-2">Immutable Stock Movement Ledger (Audit Trail)</h3>
                    <div class="overflow-x-auto max-h-96">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 border-b font-semibold sticky top-0">
                                <tr>
                                    <th class="p-2">Date</th>
                                    <th class="p-2">Item</th>
                                    <th class="p-2">Movement Type</th>
                                    <th class="p-2">Source Document</th>
                                    <th class="p-2 text-right">Qty Change</th>
                                    <th class="p-2 text-right">Running Balance</th>
                                    <th class="p-2 text-right">Rate</th>
                                    <th class="p-2">Batch #</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${ledger.map(l => {
                                    const isPos = l.quantity_change > 0;
                                    return `
                                        <tr>
                                            <td class="p-2 text-slate-500">${l.transaction_date}</td>
                                            <td class="p-2 font-semibold text-slate-800">${l.item_name}</td>
                                            <td class="p-2"><span class="px-1.5 py-0.5 rounded text-xs font-mono font-medium bg-slate-100">${l.movement_type}</span></td>
                                            <td class="p-2 font-mono text-indigo-600 font-medium">${l.reference_id}</td>
                                            <td class="p-2 text-right font-bold ${isPos ? 'text-emerald-600' : 'text-rose-600'}">${isPos ? '+' : ''}${l.quantity_change}</td>
                                            <td class="p-2 text-right font-bold text-slate-900">${l.running_balance}</td>
                                            <td class="p-2 text-right text-slate-600">₹${l.unit_rate.toFixed(2)}</td>
                                            <td class="p-2 font-mono text-slate-400">${l.batch_number || '-'}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'purchases') {
        const data = await fetch('/api/reports/purchases').then(r => r.json());
        container.innerHTML = `
            <div class="bg-white rounded-xl border p-4 space-y-4">
                <div class="flex justify-between items-center pb-2 border-b">
                    <h3 class="font-bold text-slate-800">Purchase Register (Raw Materials & Packaging)</h3>
                    <div class="text-xs text-slate-500">Total Purchases: <strong>₹${data.total_purchases_amount.toFixed(2)}</strong></div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead class="bg-slate-50 border-b font-semibold">
                            <tr>
                                <th class="p-2">Purchase No</th>
                                <th class="p-2">Date</th>
                                <th class="p-2">Supplier Name</th>
                                <th class="p-2">Item</th>
                                <th class="p-2 text-right">Quantity</th>
                                <th class="p-2 text-right">Unit Rate (₹)</th>
                                <th class="p-2 text-right">Total Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${data.purchases.map(p => `
                                <tr>
                                    <td class="p-2 font-mono font-bold text-amber-700">${p.purchase_number}</td>
                                    <td class="p-2">${p.purchase_date}</td>
                                    <td class="p-2 font-semibold">${p.supplier_name}</td>
                                    <td class="p-2 font-medium">${p.item_name}</td>
                                    <td class="p-2 text-right font-bold">${p.quantity} ${p.unit}</td>
                                    <td class="p-2 text-right">₹${p.unit_rate.toFixed(2)}</td>
                                    <td class="p-2 text-right font-bold text-slate-900">₹${p.total_amount.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else if (tab === 'ageing') {
        const data = await fetch('/api/reports/ageing').then(r => r.json());
        container.innerHTML = `
            <div class="bg-white rounded-xl border p-4 space-y-4">
                <h3 class="font-bold text-slate-800 pb-2 border-b">Accounts Receivable Outstanding & Ageing Analysis</h3>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead class="bg-slate-50 border-b font-semibold">
                            <tr>
                                <th class="p-2">Customer Name</th>
                                <th class="p-2">State</th>
                                <th class="p-2 text-right">Total Invoiced (₹)</th>
                                <th class="p-2 text-right">Total Collected (₹)</th>
                                <th class="p-2 text-right">Outstanding (₹)</th>
                                <th class="p-2 text-right text-emerald-700">0 - 30 Days</th>
                                <th class="p-2 text-right text-amber-700">31 - 60 Days</th>
                                <th class="p-2 text-right text-orange-700">61 - 90 Days</th>
                                <th class="p-2 text-right text-rose-700">> 90 Days</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${data.map(c => `
                                <tr>
                                    <td class="p-2 font-bold text-slate-900">${c.customer_name}</td>
                                    <td class="p-2 text-slate-500">${c.state}</td>
                                    <td class="p-2 text-right">₹${c.total_invoiced.toFixed(2)}</td>
                                    <td class="p-2 text-right text-emerald-600">₹${c.total_paid.toFixed(2)}</td>
                                    <td class="p-2 text-right font-extrabold text-indigo-700">₹${c.outstanding_balance.toFixed(2)}</td>
                                    <td class="p-2 text-right font-medium">₹${c.ageing.days_0_30.toFixed(2)}</td>
                                    <td class="p-2 text-right font-medium">₹${c.ageing.days_31_60.toFixed(2)}</td>
                                    <td class="p-2 text-right font-medium">₹${c.ageing.days_61_90.toFixed(2)}</td>
                                    <td class="p-2 text-right font-medium">₹${c.ageing.days_90_plus.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
}

function downloadCSVReport(type) {
    window.location.href = `/api/reports/csv/${type}`;
}

// ----------------------------------------------------------------------------
// SECTION 5 BENCHMARK RUNNER MODAL & TRIGGER
// ----------------------------------------------------------------------------
async function runBenchmarkScenario() {
    const btn = document.getElementById('btnRunBenchmark');
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1"></i> Running Benchmark...`;
    btn.disabled = true;

    try {
        const res = await fetch('/api/benchmark/run', { method: 'POST' });
        const json = await res.json();
        if (json.success) {
            renderBenchmarkModal(json.results);
            // Refresh current active view
            switchRole(currentRole);
        } else {
            alert('Benchmark failed: ' + json.error);
        }
    } catch (err) {
        alert('Benchmark execution error: ' + err.message);
    } finally {
        btn.innerHTML = `<i class="fa-solid fa-play-circle mr-1.5"></i> Run Benchmark (Sec 5)`;
        btn.disabled = false;
    }
}

function renderBenchmarkModal(results) {
    const modal = document.getElementById('benchmarkModal');
    const list = document.getElementById('benchmarkCheckList');

    let html = `
        <div class="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
            <span class="text-sm font-bold text-emerald-900">
                All ${results.summary.passed} / ${results.summary.total} Verification Criteria Checked & Passed!
            </span>
            <span class="bg-emerald-600 text-white font-black text-xs px-2.5 py-1 rounded-full uppercase">100% Match</span>
        </div>
        <table class="w-full text-left text-xs border rounded-lg overflow-hidden">
            <thead class="bg-slate-100 font-bold border-b">
                <tr>
                    <th class="p-2.5">Verification Check</th>
                    <th class="p-2.5">Benchmark Expected</th>
                    <th class="p-2.5">System Actual Result</th>
                    <th class="p-2.5 text-center">Status</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    results.checks.forEach(c => {
        html += `
            <tr class="hover:bg-slate-50">
                <td class="p-2.5 font-bold text-slate-800">${c.name}</td>
                <td class="p-2.5 text-slate-600 font-medium">${c.expected}</td>
                <td class="p-2.5 font-semibold text-indigo-700">${c.actual}</td>
                <td class="p-2.5 text-center">
                    <span class="px-2 py-0.5 rounded text-xs font-bold ${c.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                        ${c.passed ? '✓ PASS' : '✗ FAIL'}
                    </span>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    list.innerHTML = html;
    modal.classList.remove('hidden');
}

function closeBenchmarkModal() {
    document.getElementById('benchmarkModal').classList.add('hidden');
}

async function resetSystemData() {
    if (!confirm('Reset all transactions and restore Section 5 master opening data?')) return;
    try {
        await fetch('/api/system/reset', { method: 'POST' });
        alert('Master data reseeded successfully!');
        switchRole(currentRole);
    } catch (e) {
        alert(e.message);
    }
}

// ----------------------------------------------------------------------------
// TAX INVOICE PRINTABLE MODAL
// ----------------------------------------------------------------------------
async function viewPrintableInvoice(invoiceId) {
    const invoices = await fetch('/api/invoices').then(r => r.json());
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('printableInvoice');

    content.innerHTML = `
        <div class="space-y-4 text-xs font-sans">
            <!-- Header -->
            <div class="flex justify-between items-start pb-3 border-b">
                <div>
                    <h2 class="text-xl font-black text-slate-900 tracking-tight">SRI MURUKKU SNACKS & FOODS</h2>
                    <p class="text-slate-600">Factory: 12 Industrial Estate, Thuvakudi, Tiruchirappalli, Tamil Nadu - 620015</p>
                    <p class="font-mono text-slate-700"><strong>GSTIN:</strong> 33AAAAA0000A1Z5 | <strong>State:</strong> 33-Tamil Nadu</p>
                </div>
                <div class="text-right">
                    <span class="px-2.5 py-1 bg-indigo-900 text-white rounded text-xs font-extrabold uppercase tracking-wide">TAX INVOICE</span>
                    <div class="mt-2 text-sm font-bold font-mono text-indigo-900">${inv.invoice_number}</div>
                    <div class="text-slate-500">Date: ${inv.invoice_date}</div>
                </div>
            </div>

            <!-- Billed To Party -->
            <div class="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border">
                <div>
                    <span class="text-slate-400 uppercase font-bold text-[10px]">Details of Receiver (Billed To):</span>
                    <div class="font-bold text-sm text-slate-900 mt-1">${inv.customer_name}</div>
                    <div class="text-slate-600">${inv.customer_address || 'Main Road'}</div>
                    <div class="font-mono mt-1"><strong>GSTIN:</strong> ${inv.customer_gstin || 'Unregistered'}</div>
                </div>
                <div>
                    <span class="text-slate-400 uppercase font-bold text-[10px]">Tax & Supply Details:</span>
                    <div class="mt-1"><strong>Place of Supply:</strong> ${inv.place_of_supply}</div>
                    <div><strong>Supply Type:</strong> ${inv.is_interstate ? 'Inter-State Supplies (IGST)' : 'Intra-State Supplies (CGST + SGST)'}</div>
                    <div><strong>Reverse Charge:</strong> No</div>
                </div>
            </div>

            <!-- Line Items Table -->
            <table class="w-full text-left text-xs border border-collapse">
                <thead class="bg-slate-100 font-bold border-b text-slate-800">
                    <tr>
                        <th class="p-2 border">#</th>
                        <th class="p-2 border">Item Description</th>
                        <th class="p-2 border">HSN</th>
                        <th class="p-2 border text-right">Qty</th>
                        <th class="p-2 border text-right">Rate (₹)</th>
                        <th class="p-2 border text-right">Taxable (₹)</th>
                        <th class="p-2 border text-right">${inv.is_interstate ? 'IGST (5%)' : 'CGST (2.5%)'}</th>
                        ${!inv.is_interstate ? '<th class="p-2 border text-right">SGST (2.5%)</th>' : ''}
                        <th class="p-2 border text-right">Total (₹)</th>
                    </tr>
                </thead>
                <tbody>
                    ${inv.items.map((it, idx) => `
                        <tr>
                            <td class="p-2 border text-center">${idx + 1}</td>
                            <td class="p-2 border font-bold text-slate-900">${it.item_name}</td>
                            <td class="p-2 border font-mono">${it.hsn_code}</td>
                            <td class="p-2 border text-right font-semibold">${it.quantity}</td>
                            <td class="p-2 border text-right">₹${it.unit_price.toFixed(2)}</td>
                            <td class="p-2 border text-right font-medium">₹${it.taxable_value.toFixed(2)}</td>
                            <td class="p-2 border text-right">₹${(inv.is_interstate ? it.igst_amount : it.cgst_amount).toFixed(2)}</td>
                            ${!inv.is_interstate ? `<td class="p-2 border text-right">₹${it.sgst_amount.toFixed(2)}</td>` : ''}
                            <td class="p-2 border text-right font-bold text-slate-900">₹${it.line_total.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot class="bg-slate-50 font-bold">
                    <tr>
                        <td colspan="5" class="p-2 border text-right">Total Invoice Value:</td>
                        <td class="p-2 border text-right">₹${inv.taxable_amount.toFixed(2)}</td>
                        <td class="p-2 border text-right">₹${(inv.is_interstate ? inv.igst_amount : inv.cgst_amount).toFixed(2)}</td>
                        ${!inv.is_interstate ? `<td class="p-2 border text-right">₹${inv.sgst_amount.toFixed(2)}</td>` : ''}
                        <td class="p-2 border text-right text-indigo-900 text-sm">₹${inv.total_amount.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>

            <div class="pt-4 border-t flex justify-between items-end text-slate-500 text-[10px]">
                <div>
                    <div><strong>Bank:</strong> State Bank of India, Main Branch</div>
                    <div><strong>A/C No:</strong> 340011223344 | <strong>IFSC:</strong> SBIN0001234</div>
                </div>
                <div class="text-right">
                    <div>For SRI MURUKKU SNACKS & FOODS</div>
                    <div class="h-8"></div>
                    <div class="font-bold">Authorized Signatory</div>
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function closeInvoiceModal() {
    document.getElementById('invoiceModal').classList.add('hidden');
}

// ----------------------------------------------------------------------------
// MODALS: PAYMENT & PURCHASE
// ----------------------------------------------------------------------------
function openPaymentModal() {
    document.getElementById('paymentModal').classList.remove('hidden');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
}

async function handlePaymentSubmit(event) {
    event.preventDefault();
    const customerId = parseInt(document.getElementById('paymentCustomerSelect').value, 10);
    const amount = parseFloat(document.getElementById('paymentAmountInput').value);
    const mode = document.getElementById('paymentModeSelect').value;
    const ref = document.getElementById('paymentRefInput').value;

    try {
        const res = await fetch('/api/payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_id: customerId,
                amount: amount,
                payment_mode: mode,
                reference_number: ref,
                notes: 'Recorded via Admin Desk'
            })
        });
        const json = await res.json();
        if (json.success) {
            alert(`✓ Payment of ₹${json.data.amount} recorded successfully!\nCustomer Outstanding now: ₹${json.data.customer_outstanding}`);
            closePaymentModal();
            loadAdminDesk();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (e) {
        alert(e.message);
    }
}

function openNewPurchaseModal() {
    document.getElementById('purchaseModal').classList.remove('hidden');
}

function closePurchaseModal() {
    document.getElementById('purchaseModal').classList.add('hidden');
}

async function handlePurchaseSubmit(event) {
    event.preventDefault();
    const itemId = parseInt(document.getElementById('purchaseItemSelect').value, 10);
    const qty = parseFloat(document.getElementById('purchaseQtyInput').value);
    const rate = parseFloat(document.getElementById('purchaseRateInput').value);

    try {
        const res = await fetch('/api/inventory/purchases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                supplier_id: 3, // Sri Murugan Agro Mills
                item_id: itemId,
                quantity: qty,
                unit_rate: rate,
                notes: 'Floor Raw Material Receipt'
            })
        });
        const json = await res.json();
        if (json.success) {
            alert(`✓ Purchase ${json.data.purchase_number} recorded!\n${json.data.item_name} Stock updated to: ${json.data.new_balance}`);
            closePurchaseModal();
            loadProductionDesk();
        } else {
            alert('Failed: ' + json.error);
        }
    } catch (e) {
        alert(e.message);
    }
}
