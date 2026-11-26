const fs = require('fs');
const path = require('path');

const translationsCode = fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8');
const loginPageCode = fs.readFileSync(path.join(__dirname, 'LoginPage.js'), 'utf8');
const chatbotCode = fs.readFileSync(path.join(__dirname, 'ChatbotWidget.js'), 'utf8');
let currentAppCode = fs.readFileSync('public/react_app.js', 'utf8');

// Find where function App() starts
const appIdx = currentAppCode.indexOf('function App() {');
if (appIdx === -1) {
    console.error('Cannot find function App()');
    process.exit(1);
}

let appAndSubcomponents = currentAppCode.substring(appIdx);

// 1. Add authentication states and methods inside App()
const oldAppHeader = `function App() {
    const [currentModule, setCurrentModule] = useState('dashboard');
    const [currentRole, setCurrentRole] = useState('ROLE_OWNER');
    const [lang, setLang] = useState('en');
    const [sidebarOpen, setSidebarOpen] = useState(true);`;

const newAppHeader = `function App() {
    const [currentModule, setCurrentModule] = useState('dashboard');
    const [currentRole, setCurrentRole] = useState('ROLE_OWNER');
    const [lang, setLang] = useState('en');
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Authentication State (Session Persisted)
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return sessionStorage.getItem('snackflow_auth') === 'true';
    });
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem('snackflow_user')) || {
                username: 'admin',
                role: 'ROLE_OWNER',
                name: 'Karthik Raman (Factory Admin)'
            };
        } catch (e) {
            return { username: 'admin', role: 'ROLE_OWNER', name: 'Karthik Raman (Factory Admin)' };
        }
    });

    const handleLogin = (user) => {
        setIsAuthenticated(true);
        setCurrentUser(user);
        setCurrentRole(user.role);
        sessionStorage.setItem('snackflow_auth', 'true');
        sessionStorage.setItem('snackflow_user', JSON.stringify(user));
        if (user.role === 'ROLE_SALESMAN') setCurrentModule('salesOrders');
        else if (user.role === 'ROLE_PRODUCTION') setCurrentModule('production');
        else if (user.role === 'ROLE_AUDITOR') setCurrentModule('reports');
        else setCurrentModule('dashboard');
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        sessionStorage.removeItem('snackflow_auth');
        sessionStorage.removeItem('snackflow_user');
    };`;

appAndSubcomponents = appAndSubcomponents.replace(oldAppHeader, newAppHeader);

// 2. Add if (!isAuthenticated) return <LoginPage ... /> right after const t = translations[lang];
const tTarget = `const t = translations[lang];`;
const tReplacement = `const t = translations[lang];

    // If not authenticated, show Dedicated Multi-Role Login Page first
    if (!isAuthenticated) {
        return (
            <LoginPage 
                onLogin={handleLogin}
                lang={lang}
                setLang={setLang}
                t={t}
            />
        );
    }`;

appAndSubcomponents = appAndSubcomponents.replace(tTarget, tReplacement);

// 3. Update topbar header: add Logout button & update role select
const oldRoleSelect = `<div className="flex items-center bg-slate-100 border rounded-lg px-2.5 py-1 text-xs">
                            <i className="fa-solid fa-user-tag text-indigo-600 mr-2"></i>
                            <select
                                value={currentRole}
                                onChange={e => {
                                    const r = e.target.value;
                                    setCurrentRole(r);
                                    if (r === 'ROLE_SALESMAN') setCurrentModule('salesOrders');
                                    else if (r === 'ROLE_PRODUCTION') setCurrentModule('production');
                                    else if (r === 'ROLE_AUDITOR') setCurrentModule('reports');
                                    else if (r === 'ROLE_ADMIN') setCurrentModule('salesOrders');
                                    else setCurrentModule('dashboard');
                                }}
                                className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
                            >
                                <option value="ROLE_OWNER">👑 Owner (Full Overview)</option>
                                <option value="ROLE_ADMIN">🏢 Factory Admin</option>
                                <option value="ROLE_SALESMAN">📱 Salesman (Mobile)</option>
                                <option value="ROLE_PRODUCTION">🏭 Production Supervisor</option>
                                <option value="ROLE_AUDITOR">📊 Auditor / CA</option>
                            </select>
                        </div>`;

const newRoleSelect = `<div className="flex items-center bg-slate-100 border rounded-lg px-2.5 py-1 text-xs">
                            <i className="fa-solid fa-user-tag text-indigo-600 mr-2"></i>
                            <select
                                value={currentRole}
                                onChange={e => {
                                    const r = e.target.value;
                                    setCurrentRole(r);
                                    if (r === 'ROLE_SALESMAN') setCurrentModule('salesOrders');
                                    else if (r === 'ROLE_PRODUCTION') setCurrentModule('production');
                                    else if (r === 'ROLE_AUDITOR') setCurrentModule('reports');
                                    else if (r === 'ROLE_ADMIN') setCurrentModule('salesOrders');
                                    else setCurrentModule('dashboard');
                                }}
                                className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
                            >
                                <option value="ROLE_OWNER">👑 {t.adminRole}</option>
                                <option value="ROLE_ADMIN">🏢 {t.adminRole}</option>
                                <option value="ROLE_SALESMAN">📱 {t.salesRole}</option>
                                <option value="ROLE_PRODUCTION">🏭 {t.prodRole}</option>
                                <option value="ROLE_AUDITOR">📊 {t.auditRole}</option>
                            </select>
                        </div>

                        {/* User Profile Badge */}
                        <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs">
                            <i className="fa-solid fa-circle-user text-indigo-600"></i>
                            <span className="font-bold text-indigo-950 truncate max-w-[130px]">{currentUser.name}</span>
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="bg-red-50 hover:bg-red-100 text-red-700 font-bold px-2.5 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5 border border-red-200"
                            title={t.logout}
                        >
                            <i className="fa-solid fa-arrow-right-from-bracket"></i>
                            <span className="hidden sm:inline">{t.logout}</span>
                        </button>`;

appAndSubcomponents = appAndSubcomponents.replace(oldRoleSelect, newRoleSelect);

// 4. In App, pass t and lang to all child views
appAndSubcomponents = appAndSubcomponents.replace(
    `<DashboardView
                            stockBalances={stockBalances}
                            productionRuns={productionRuns}
                            salesReport={salesReport}
                            ageingData={ageingData}
                            orders={orders}
                        />`,
    `<DashboardView stockBalances={stockBalances} productionRuns={productionRuns} salesReport={salesReport} ageingData={ageingData} orders={orders} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<CustomerView parties={parties} onRefresh={fetchAllData} />`,
    `<CustomerView parties={parties} onRefresh={fetchAllData} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<ProductView items={items} onRefresh={fetchAllData} />`,
    `<ProductView items={items} onRefresh={fetchAllData} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<SalesOrderView
                            orders={orders}
                            parties={parties}
                            items={items}
                            currentRole={currentRole}
                            onRefresh={fetchAllData}
                        />`,
    `<SalesOrderView orders={orders} parties={parties} items={items} currentRole={currentRole} onRefresh={fetchAllData} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<GSTInvoiceView
                            invoices={invoices}
                            onViewInvoice={inv => setActiveInvoiceForPrint(inv)}
                            onRefresh={fetchAllData}
                        />`,
    `<GSTInvoiceView invoices={invoices} onViewInvoice={inv => setActiveInvoiceForPrint(inv)} onRefresh={fetchAllData} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<InventoryView
                            stockBalances={stockBalances}
                            onRecordPurchase={() => setPurchaseModalOpen(true)}
                            onRefresh={fetchAllData}
                        />`,
    `<InventoryView stockBalances={stockBalances} onRecordPurchase={() => setPurchaseModalOpen(true)} onRefresh={fetchAllData} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<BOMView />`,
    `<BOMView t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<PurchasesView parties={parties} items={items} onRecordPurchase={() => setPurchaseModalOpen(true)} />`,
    `<PurchasesView parties={parties} items={items} onRecordPurchase={() => setPurchaseModalOpen(true)} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<PaymentsView payments={payments} ageingData={ageingData} onOpenPaymentModal={() => setPaymentModalOpen(true)} />`,
    `<PaymentsView payments={payments} ageingData={ageingData} onOpenPaymentModal={() => setPaymentModalOpen(true)} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<CostingView productionRuns={productionRuns} />`,
    `<CostingView productionRuns={productionRuns} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<ReportsView salesReport={salesReport} gstSummary={gstSummary} />`,
    `<ReportsView salesReport={salesReport} gstSummary={gstSummary} t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<AuditTrailView />`,
    `<AuditTrailView t={t} lang={lang} />`
);

appAndSubcomponents = appAndSubcomponents.replace(
    `<UserManagementView />`,
    `<UserManagementView t={t} lang={lang} />`
);

// 5. Add ChatbotWidget right before the end of App()
const oldAppEnd = `{purchaseModalOpen && (
                <PurchaseModal
                    parties={parties}
                    items={items}
                    onClose={() => setPurchaseModalOpen(false)}
                    onSuccess={fetchAllData}
                />
            )}
        </div>
    );
}`;

const newAppEnd = `{purchaseModalOpen && (
                <PurchaseModal
                    parties={parties}
                    items={items}
                    onClose={() => setPurchaseModalOpen(false)}
                    onSuccess={fetchAllData}
                    t={t}
                    lang={lang}
                />
            )}

            {/* Right-Side Floating AI Chatbot Circle & Widget */}
            <ChatbotWidget
                stockBalances={stockBalances}
                orders={orders}
                invoices={invoices}
                productionRuns={productionRuns}
                parties={parties}
                lang={lang}
                t={t}
            />
        </div>
    );
}`;

appAndSubcomponents = appAndSubcomponents.replace(oldAppEnd, newAppEnd);

// 6. Update DashboardView signature and labels
appAndSubcomponents = appAndSubcomponents.replace(
    'function DashboardView({ stockBalances, productionRuns, salesReport, ageingData, orders }) {',
    'function DashboardView({ stockBalances, productionRuns, salesReport, ageingData, orders, t, lang }) {\n    const isTa = lang === \'ta\';'
);

appAndSubcomponents = appAndSubcomponents.replace('title="Total Sales"', 'title={t.totalRevenue}');
appAndSubcomponents = appAndSubcomponents.replace('title="Today\'s Orders"', 'title={t.todayOrders}');
appAndSubcomponents = appAndSubcomponents.replace('title="Total Production"', 'title={t.totalProduction}');
appAndSubcomponents = appAndSubcomponents.replace('title="RM Stock Value"', 'title={t.rawStockValuation}');
appAndSubcomponents = appAndSubcomponents.replace('title="Finished Murukku"', 'title={t.fgPackets}');
appAndSubcomponents = appAndSubcomponents.replace('title="Variance Alerts"', 'title={t.varianceAlerts}');
appAndSubcomponents = appAndSubcomponents.replace('title="Outstanding Dues"', 'title={t.unpaidReceivables}');
appAndSubcomponents = appAndSubcomponents.replace('title="Purchases"', 'title={t.purchasesVal}');
appAndSubcomponents = appAndSubcomponents.replace('title="Total Collections"', 'title={t.collectionsVal}');
appAndSubcomponents = appAndSubcomponents.replace('title="Cost per Packet"', 'title={t.costPerPacket}');
appAndSubcomponents = appAndSubcomponents.replace('title="Gross Profit / Pkt"', 'title={t.grossProfitPkt}');
appAndSubcomponents = appAndSubcomponents.replace('title="Gross Margin"', 'title={t.grossMargin}');

appAndSubcomponents = appAndSubcomponents.replace('Monthly Sales Analytics', '{t.salesAnalytics}');
appAndSubcomponents = appAndSubcomponents.replace('RM Consumption Breakdown (₹)', '{t.rmBreakdown}');
appAndSubcomponents = appAndSubcomponents.replace('Production Output & Yield Trends', '{t.prodTrends}');

// 7. Assemble final content
const finalCode = `const { useState, useEffect, useMemo, useRef } = React;

${translationsCode}

${loginPageCode}

${chatbotCode}

${appAndSubcomponents}`;

fs.writeFileSync('public/react_app.js', finalCode, 'utf8');
console.log('Assembled public/react_app.js successfully!');
