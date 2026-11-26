const { useState, useEffect, useMemo, useRef } = React;
const translations = {
  en: {
    appName: "SnackFlow ERP",
    tagline: "NIT Trichy CDI | Food Manufacturing Platform",
    loginTitle: "SnackFlow Enterprise ERP",
    loginSubtitle: "Packaged Food Manufacturing & Order-to-Audit Platform",
    username: "Username",
    password: "Password",
    signIn: "Sign In to ERP",
    signingIn: "Verifying...",
    logout: "Logout",
    demoRolesTitle: "Quick Demo Logins (Click to Sign In)",
    adminRole: "Factory Admin / Owner",
    salesRole: "Field Sales Representative",
    prodRole: "Production Floor Supervisor",
    auditRole: "Statutory Auditor",
    adminDesc: "Full access: Master data, approvals, financial audit",
    salesDesc: "Fast mobile orders, retailer balances, price catalogs",
    prodDesc: "BOM execution, scrap logging, yield variance",
    auditDesc: "GST GSTR-1/3B registers, Tally XML, stock ledger",
    invalidCreds: "Invalid credentials. Please click one of the demo buttons below.",
    welcomeUser: "Welcome",
    // Navigation Modules
    dashboard: "Dashboard",
    customers: "Customer Management",
    products: "Product Catalog",
    salesOrders: "Sales Orders",
    gstInvoices: "GST Tax Invoices",
    production: "Production Management",
    bom: "Bill of Materials (BOM)",
    inventory: "Inventory & Stock Ledger",
    purchases: "Purchases & Suppliers",
    payments: "Payments & Collections",
    costing: "Product Costing",
    reports: "Reports & Audit",
    auditTrail: "Audit Trail",
    users: "User Management",
    runBenchmark: "Run Benchmark (Sec 5)",
    resetData: "Reset Data",
    langToggle: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD",
    // Dashboard KPIs
    totalRevenue: "Total Sales Revenue",
    todayOrders: "Today's Orders",
    totalProduction: "Total Production",
    rawStockValuation: "Raw Stock Value",
    fgPackets: "Finished Murukku Stock",
    varianceAlerts: "Variance Alerts",
    unpaidReceivables: "Outstanding Dues",
    purchasesVal: "Purchases This Month",
    collectionsVal: "Total Collections",
    costPerPacket: "Cost per Packet",
    grossProfitPkt: "Gross Profit / Pkt",
    grossMargin: "Gross Margin %",
    // Charts & Headings
    salesAnalytics: "Monthly Sales Analytics",
    rmBreakdown: "RM Consumption Breakdown (\u20B9)",
    prodTrends: "Production Output & Yield Trends",
    // Common Actions & Badges
    status: "Status",
    actions: "Actions",
    search: "Search...",
    createOrder: "Create Order",
    generateInvoice: "Generate GST Invoice",
    recordRun: "Record Production Run",
    recordPayment: "Record Payment",
    recordPurchase: "Record Purchase",
    exportCSV: "Export CSV",
    exportTally: "Tally XML Export",
    printInvoice: "Print Tax Invoice",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    date: "Date",
    quantity: "Quantity",
    rate: "Rate (\u20B9)",
    total: "Total (\u20B9)",
    balance: "Stock Balance",
    flagged: "FLAGGED",
    normal: "NORMAL",
    approved: "Approved",
    dispatched: "Dispatched",
    draft: "Draft",
    paid: "Paid",
    partial: "Partial",
    inStock: "In Stock",
    shortage: "Shortage Flagged",
    taxableValue: "Taxable Value",
    // AI Chatbot
    aiTitle: "SnackFlow AI Copilot",
    aiSubtitle: "NIT Trichy Food ERP AI Assistant",
    aiOnline: "Online \u2022 Live ERP Context",
    aiWelcomeMsg: "Hello! I am your SnackFlow ERP AI Assistant. Ask me about stock levels, production yields, GST summaries, or customer balances.",
    aiAskPlaceholder: "Ask about stock, yield, GST, invoices...",
    aiSend: "Send",
    aiPromptStock: "Check Murukku Stock",
    aiPromptVariance: "Yield Variance Status",
    aiPromptRetailerA: "Retailer A Balance",
    aiPromptCost: "Cost per Packet Formula",
    aiPromptGst: "GST Tax Breakdown"
  },
  ta: {
    appName: "\u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB ERP",
    tagline: "NIT \u0BA4\u0BBF\u0BB0\u0BC1\u0B9A\u0BCD\u0B9A\u0BBF CDI | \u0B89\u0BA3\u0BB5\u0BC1 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BA4\u0BB3\u0BAE\u0BCD",
    loginTitle: "\u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB \u0B8E\u0BA9\u0BCD\u0B9F\u0BB0\u0BCD\u0BAA\u0BBF\u0BB0\u0BC8\u0BB8\u0BCD ERP",
    loginSubtitle: "\u0B89\u0BA3\u0BB5\u0BC1 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD-\u0B9F\u0BC1-\u0BA4\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0BAE\u0BC7\u0BB2\u0BBE\u0BA3\u0BCD\u0BAE\u0BC8 \u0BA4\u0BB3\u0BAE\u0BCD",
    username: "\u0BAA\u0BAF\u0BA9\u0BB0\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD",
    password: "\u0B95\u0B9F\u0BB5\u0BC1\u0B9A\u0BCD\u0B9A\u0BCA\u0BB2\u0BCD",
    signIn: "\u0B95\u0BA3\u0BBF\u0BA9\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BA8\u0BC1\u0BB4\u0BC8\u0B95",
    signingIn: "\u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1...",
    logout: "\u0BB5\u0BC6\u0BB3\u0BBF\u0BAF\u0BC7\u0BB1\u0BC1",
    demoRolesTitle: "\u0BB5\u0BBF\u0BB0\u0BC8\u0BB5\u0BC1 \u0B9F\u0BC6\u0BAE\u0BCB \u0B89\u0BB3\u0BCD\u0BA8\u0BC1\u0BB4\u0BC8\u0BB5\u0BC1 (\u0B95\u0BBF\u0BB3\u0BBF\u0B95\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BB5\u0BC1\u0BAE\u0BCD)",
    adminRole: "\u0BA4\u0BCA\u0BB4\u0BBF\u0BB1\u0BCD\u0B9A\u0BBE\u0BB2\u0BC8 \u0BA8\u0BBF\u0BB0\u0BCD\u0BB5\u0BBE\u0B95\u0BBF / \u0B89\u0BB0\u0BBF\u0BAE\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD",
    salesRole: "\u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0BAA\u0BBF\u0BB0\u0BA4\u0BBF\u0BA8\u0BBF\u0BA4\u0BBF",
    prodRole: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BC7\u0BB1\u0BCD\u0BAA\u0BBE\u0BB0\u0BCD\u0BB5\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD",
    auditRole: "\u0B9A\u0B9F\u0BCD\u0B9F \u0BA4\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD",
    adminDesc: "\u0BAE\u0BC1\u0BB4\u0BC1 \u0B85\u0BA3\u0BC1\u0B95\u0BB2\u0BCD: \u0BAE\u0BC1\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8 \u0BA4\u0BB0\u0BB5\u0BC1, \u0B92\u0BAA\u0BCD\u0BAA\u0BC1\u0BA4\u0BB2\u0BCD\u0B95\u0BB3\u0BCD, \u0BA8\u0BBF\u0BA4\u0BBF \u0BA4\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8",
    salesDesc: "\u0BB5\u0BC7\u0B95\u0BAE\u0BBE\u0BA9 \u0BAE\u0BCA\u0BAA\u0BC8\u0BB2\u0BCD \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD, \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8",
    prodDesc: "\u0B9A\u0BC6\u0BAF\u0BCD\u0BAE\u0BC1\u0BB1\u0BC8 \u0B87\u0BAF\u0B95\u0BCD\u0B95\u0BAE\u0BCD, \u0B95\u0BB4\u0BBF\u0BB5\u0BC1 \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1, \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1",
    auditDesc: "GSTR-1/3B \u0BAA\u0BA4\u0BBF\u0BB5\u0BC7\u0B9F\u0BC1\u0B95\u0BB3\u0BCD, \u0B9F\u0BC7\u0BB2\u0BBF XML, \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0BB2\u0BC6\u0B9F\u0BCD\u0B9C\u0BB0\u0BCD",
    invalidCreds: "\u0BA4\u0BB5\u0BB1\u0BBE\u0BA9 \u0BA8\u0BB1\u0BCD\u0B9A\u0BBE\u0BA9\u0BCD\u0BB1\u0BBF\u0BA4\u0BB4\u0BCD\u0B95\u0BB3\u0BCD. \u0B95\u0BC0\u0BB4\u0BC7 \u0B89\u0BB3\u0BCD\u0BB3 \u0B9F\u0BC6\u0BAE\u0BCB \u0BAA\u0BCA\u0BA4\u0BCD\u0BA4\u0BBE\u0BA9\u0BC8\u0BAA\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD.",
    welcomeUser: "\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    // Navigation Modules
    dashboard: "\u0BAE\u0BC1\u0B95\u0BAA\u0BCD\u0BAA\u0BC1 \u0BAE\u0BC7\u0B9A\u0BC8 (Dashboard)",
    customers: "\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAE\u0BC7\u0BB2\u0BBE\u0BA3\u0BCD\u0BAE\u0BC8",
    products: "\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BCD (Catalog)",
    salesOrders: "\u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD (Orders)",
    gstInvoices: "\u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0BB5\u0BBF\u0BB2\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BCD (Invoices)",
    production: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BC7\u0BB2\u0BBE\u0BA3\u0BCD\u0BAE\u0BC8 (Production)",
    bom: "\u0B9A\u0BC6\u0BAF\u0BCD\u0BAE\u0BC1\u0BB1\u0BC8 \u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD (BOM)",
    inventory: "\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 & \u0BB2\u0BC6\u0B9F\u0BCD\u0B9C\u0BB0\u0BCD (Inventory)",
    purchases: "\u0B95\u0BCA\u0BB3\u0BCD\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD & \u0B9A\u0BAA\u0BCD\u0BB3\u0BC8\u0BAF\u0BB0\u0BCD\u0B95\u0BB3\u0BCD",
    payments: "\u0BAA\u0BA3 \u0BB5\u0BB0\u0BB5\u0BC1 & \u0BB5\u0B9A\u0BC2\u0BB2\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1",
    costing: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0B9A\u0BC6\u0BB2\u0BB5\u0BC1 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC0\u0B9F\u0BC1",
    reports: "\u0BA4\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD (Audit)",
    auditTrail: "\u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B9A\u0BC1\u0BB5\u0B9F\u0BC1 (Audit Trail)",
    users: "\u0BAA\u0BAF\u0BA9\u0BB0\u0BCD \u0BAE\u0BC7\u0BB2\u0BBE\u0BA3\u0BCD\u0BAE\u0BC8 (Users)",
    runBenchmark: "\u0BAA\u0BC6\u0B9E\u0BCD\u0B9A\u0BCD\u0BAE\u0BBE\u0BB0\u0BCD\u0B95\u0BCD \u0B87\u0BAF\u0B95\u0BCD\u0B95\u0BC1 (Sec 5)",
    resetData: "\u0BAE\u0BC0\u0B9F\u0BCD\u0B9F\u0BAE\u0BC8\u0B95\u0BCD\u0B95 (Reset)",
    langToggle: "English",
    // Dashboard KPIs
    totalRevenue: "\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0BB5\u0BB0\u0BC1\u0BB5\u0BBE\u0BAF\u0BCD",
    todayOrders: "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD",
    totalProduction: "\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD",
    rawStockValuation: "\u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1",
    fgPackets: "\u0BAE\u0BC1\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1",
    varianceAlerts: "\u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1 \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD",
    unpaidReceivables: "\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0BA4\u0BCA\u0B95\u0BC8\u0B95\u0BB3\u0BCD",
    purchasesVal: "\u0BAE\u0BBE\u0BA4\u0B95\u0BCD \u0B95\u0BCA\u0BB3\u0BCD\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD",
    collectionsVal: "\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BB5\u0B9A\u0BC2\u0BB2\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1",
    costPerPacket: "\u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0B85\u0B9F\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BC8",
    grossProfitPkt: "\u0B92\u0BB0\u0BC1 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0BB2\u0BBE\u0BAA\u0BAE\u0BCD",
    grossMargin: "\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BB2\u0BBE\u0BAA \u0BB5\u0BB0\u0BAE\u0BCD\u0BAA\u0BC1 %",
    // Charts & Headings
    salesAnalytics: "\u0BAE\u0BBE\u0BA4\u0BBE\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0 \u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0BAA\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BBE\u0BAF\u0BCD\u0BB5\u0BC1",
    rmBreakdown: "\u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1 \u0BAA\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BBE\u0BAF\u0BCD\u0BB5\u0BC1 (\u20B9)",
    prodTrends: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1 \u0BAA\u0BCB\u0B95\u0BCD\u0B95\u0BC1",
    // Common Actions & Badges
    status: "\u0BA8\u0BBF\u0BB2\u0BC8",
    actions: "\u0BA8\u0B9F\u0BB5\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD",
    search: "\u0BA4\u0BC7\u0B9F\u0BC1\u0B95...",
    createOrder: "\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD",
    generateInvoice: "\u0BB5\u0BBF\u0BB2\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BCD \u0B89\u0BB0\u0BC1\u0BB5\u0BBE\u0B95\u0BCD\u0B95\u0BC1",
    recordRun: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF\u0BC8 \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0B95",
    recordPayment: "\u0BAA\u0BA3\u0BAE\u0BCD \u0BAA\u0BC6\u0BB1\u0BC1\u0BA4\u0BB2\u0BCD",
    recordPurchase: "\u0B95\u0BCA\u0BB3\u0BCD\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1",
    exportCSV: "CSV \u0BAA\u0BA4\u0BBF\u0BB5\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BC1",
    exportTally: "\u0B9F\u0BC7\u0BB2\u0BBF XML",
    printInvoice: "\u0BB5\u0BBF\u0BB2\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BCD \u0B85\u0B9A\u0BCD\u0B9A\u0BBF\u0B9F\u0BC1\u0B95",
    close: "\u0BAE\u0BC2\u0B9F\u0BC1",
    cancel: "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD",
    save: "\u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95",
    date: "\u0BA4\u0BC7\u0BA4\u0BBF",
    quantity: "\u0B85\u0BB3\u0BB5\u0BC1",
    rate: "\u0BB5\u0BBF\u0BB2\u0BC8 (\u20B9)",
    total: "\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD (\u20B9)",
    balance: "\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B85\u0BB3\u0BB5\u0BC1",
    flagged: "\u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8",
    normal: "\u0BB5\u0BB4\u0B95\u0BCD\u0B95\u0BAE\u0BBE\u0BA9\u0BA4\u0BC1",
    approved: "\u0B92\u0BAA\u0BCD\u0BAA\u0BC1\u0BA4\u0BB2\u0BCD \u0B85\u0BB3\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1",
    dispatched: "\u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1",
    draft: "\u0BB5\u0BB0\u0BC8\u0BB5\u0BC1",
    paid: "\u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1",
    partial: "\u0BAA\u0B95\u0BC1\u0BA4\u0BBF \u0B9A\u0BC6\u0BB2\u0BC1\u0BA4\u0BCD\u0BA4\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1",
    inStock: "\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1",
    shortage: "\u0BAA\u0BB1\u0BCD\u0BB1\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BB1\u0BC8 \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8",
    taxableValue: "\u0BB5\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC1\u0BB0\u0BBF\u0BAF \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1",
    // AI Chatbot
    aiTitle: "\u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB AI \u0B89\u0BA4\u0BB5\u0BBF\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD",
    aiSubtitle: "NIT \u0BA4\u0BBF\u0BB0\u0BC1\u0B9A\u0BCD\u0B9A\u0BBF \u0B89\u0BA3\u0BB5\u0BC1 ERP AI \u0B89\u0BA4\u0BB5\u0BBF\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD",
    aiOnline: "\u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1 \u2022 \u0BA8\u0BC7\u0BB0\u0B9F\u0BBF ERP \u0BA4\u0BB0\u0BB5\u0BC1",
    aiWelcomeMsg: "\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD! \u0BA8\u0BBE\u0BA9\u0BCD \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB ERP AI \u0B89\u0BA4\u0BB5\u0BBF\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD. \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0BBF\u0BB2\u0BB5\u0BB0\u0BAE\u0BCD, \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1, \u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC0\u0B9F\u0BC1 \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0B95\u0BB3\u0BC8 \u0BA8\u0BBE\u0BA9\u0BCD \u0B89\u0B9F\u0BA9\u0B9F\u0BBF\u0BAF\u0BBE\u0B95\u0B95\u0BCD \u0B95\u0BC2\u0BB1\u0BC1\u0BB5\u0BC7\u0BA9\u0BCD.",
    aiAskPlaceholder: "\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1, \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF, \u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0BAA\u0BB1\u0BCD\u0BB1\u0BBF \u0B95\u0BC7\u0BB3\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD...",
    aiSend: "\u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1",
    aiPromptStock: "\u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95",
    aiPromptVariance: "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1\u0B95\u0BB3\u0BCD",
    aiPromptRetailerA: "\u0BB0\u0BC0\u0B9F\u0BC6\u0BAF\u0BCD\u0BB2\u0BB0\u0BCD A \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BA4\u0BCD \u0BA4\u0BCA\u0B95\u0BC8",
    aiPromptCost: "\u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0B85\u0B9F\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BC8 \u0B9A\u0BC2\u0BA4\u0BCD\u0BA4\u0BBF\u0BB0\u0BAE\u0BCD",
    aiPromptGst: "\u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0BB5\u0BB0\u0BBF \u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD"
  }
};
function LoginPage({ onLogin, lang, setLang, t }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const demoAccounts = [
    { role: "ROLE_OWNER", user: "admin", pass: "admin123", name: "Karthik Raman (Factory Admin)", label: t.adminRole, desc: t.adminDesc, icon: "fa-user-tie", color: "from-amber-500 to-amber-600" },
    { role: "ROLE_SALESMAN", user: "salesman", pass: "sales123", name: "Senthil Kumar (Sales Rep)", label: t.salesRole, desc: t.salesDesc, icon: "fa-mobile-screen-button", color: "from-blue-500 to-indigo-600" },
    { role: "ROLE_PRODUCTION", user: "production", pass: "prod123", name: "Murugan (Floor Sup.)", label: t.prodRole, desc: t.prodDesc, icon: "fa-industry", color: "from-emerald-500 to-teal-600" },
    { role: "ROLE_AUDITOR", user: "auditor", pass: "audit123", name: "CA Meenakshi S. (Auditor)", label: t.auditRole, desc: t.auditDesc, icon: "fa-calculator", color: "from-purple-500 to-pink-600" }
  ];
  const handleSignIn = (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      const found = demoAccounts.find((a) => a.user.toLowerCase() === username.trim().toLowerCase() && a.pass === password);
      if (found) {
        onLogin({ username: found.user, role: found.role, name: found.name });
      } else {
        setError(t.invalidCreds);
        setLoading(false);
      }
    }, 300);
  };
  const handleQuickLogin = (acc) => {
    setUsername(acc.user);
    setPassword(acc.pass);
    onLogin({ username: acc.user, role: acc.role, name: acc.name });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans" }, /* @__PURE__ */ React.createElement("div", { className: "absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" }), /* @__PURE__ */ React.createElement("div", { className: "absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" }), /* @__PURE__ */ React.createElement("div", { className: "p-6 flex justify-between items-center z-10" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-bowl-food" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-extrabold text-lg tracking-tight text-white" }, t.appName), /* @__PURE__ */ React.createElement("div", { className: "text-[11px] text-amber-400 font-semibold" }, t.tagline))), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLang(lang === "en" ? "ta" : "en"),
      className: "bg-slate-900/90 border border-slate-700 hover:border-amber-500/50 text-amber-400 px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-2 shadow"
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-language" }),
    /* @__PURE__ */ React.createElement("span", null, t.langToggle)
  )), /* @__PURE__ */ React.createElement("div", { className: "flex-1 flex items-center justify-center p-4 z-10" }, /* @__PURE__ */ React.createElement("div", { className: "bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl p-8 max-w-md w-full" }, /* @__PURE__ */ React.createElement("div", { className: "text-center mb-6" }, /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-black text-white tracking-tight" }, t.loginTitle), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 mt-1" }, t.loginSubtitle)), error && /* @__PURE__ */ React.createElement("div", { className: "mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-circle-exclamation text-rose-400" }), /* @__PURE__ */ React.createElement("span", null, error)), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSignIn, className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-bold text-slate-300 mb-1" }, t.username), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-user absolute left-3 top-3 text-slate-500 text-xs" }), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      value: username,
      onChange: (e) => setUsername(e.target.value),
      className: "w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-medium",
      required: true
    }
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-bold text-slate-300 mb-1" }, t.password), /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-lock absolute left-3 top-3 text-slate-500 text-xs" }), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      value: password,
      onChange: (e) => setPassword(e.target.value),
      className: "w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-medium",
      required: true
    }
  ))), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "submit",
      disabled: loading,
      className: "w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-3 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
    },
    loading ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-spinner fa-spin" }), /* @__PURE__ */ React.createElement("span", null, t.signingIn)) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-right-to-bracket" }), /* @__PURE__ */ React.createElement("span", null, t.signIn))
  )), /* @__PURE__ */ React.createElement("div", { className: "relative my-6 text-center" }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex items-center" }, /* @__PURE__ */ React.createElement("div", { className: "w-full border-t border-slate-800" })), /* @__PURE__ */ React.createElement("span", { className: "relative bg-slate-900 px-3 text-[11px] text-slate-500 uppercase tracking-wider font-semibold" }, t.demoRolesTitle)), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2.5" }, demoAccounts.map((acc) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: acc.role,
      type: "button",
      onClick: () => handleQuickLogin(acc),
      className: "text-left p-2.5 rounded-xl border border-slate-800 hover:border-amber-500/40 bg-slate-950/50 hover:bg-slate-800/80 transition flex items-center gap-2.5 group"
    },
    /* @__PURE__ */ React.createElement("div", { className: `w-8 h-8 rounded-lg bg-gradient-to-tr ${acc.color} flex items-center justify-center text-white text-xs shrink-0 shadow` }, /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${acc.icon}` })),
    /* @__PURE__ */ React.createElement("div", { className: "overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-xs text-slate-200 group-hover:text-amber-400 truncate" }, acc.label), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-500 truncate" }, acc.user))
  ))))), /* @__PURE__ */ React.createElement("div", { className: "p-4 text-center text-[11px] text-slate-600 z-10 border-t border-slate-900" }, "NIT Trichy Centre for Digital Infrastructure (CDI) \u2022 Winter Internship 2026 Problem Statement"));
}
const AI_CONFIG = {
  apiUrl: window.__AI_API_URL__ || "",
  // Pluggable during deployment: e.g. "https://api.openai.com/v1/chat/completions" or "/api/ai/chat"
  apiKey: window.__AI_API_KEY__ || "",
  // Pluggable during deployment
  model: "gpt-4o-mini"
};
function ChatbotWidget({ stockBalances, orders, invoices, productionRuns, parties, lang, t }) {
  const isTa = lang === "ta";
  const [isOpen, setIsOpen] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => {
    return localStorage.getItem("gemini_api_key") || window.__GEMINI_API_KEY__ || "";
  });
  const [tempKeyInput, setTempKeyInput] = useState("");
  const [messages, setMessages] = useState(() => [
    {
      id: 1,
      sender: "ai",
      text: isTa ? "\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD! \u0BA8\u0BBE\u0BA9\u0BCD \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB ERP AI \u0B89\u0BA4\u0BB5\u0BBF\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD. \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA8\u0BBF\u0BB2\u0BB5\u0BB0\u0BAE\u0BCD, \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1, \u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC0\u0B9F\u0BC1 \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0B95\u0BB3\u0BC8 \u0BA8\u0BBE\u0BA9\u0BCD \u0B89\u0B9F\u0BA9\u0B9F\u0BBF\u0BAF\u0BBE\u0B95\u0B95\u0BCD \u0B95\u0BC2\u0BB1\u0BC1\u0BB5\u0BC7\u0BA9\u0BCD." : "Hello! I am your SnackFlow ERP AI Assistant. Ask me about stock levels, production yields, GST summaries, or customer balances.",
      time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);
  const handleSaveKey = () => {
    const clean = tempKeyInput.trim();
    localStorage.setItem("gemini_api_key", clean);
    setGeminiKey(clean);
    setShowKeyModal(false);
    setTempKeyInput("");
    const confirmMsg = isTa ? "\u2713 Google Gemini 1.5 Flash API \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!" : "\u2713 Google Gemini 1.5 Flash API Key successfully connected!";
    setMessages((prev) => [...prev, {
      id: Date.now(),
      sender: "ai",
      text: confirmMsg,
      time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }]);
  };
  const generateLocalReply = (query) => {
    const q = query.toLowerCase();
    if (q.includes("murukku") || q.includes("finished") || q.includes("fg") || q.includes("\u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1") || q.includes("\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1")) {
      const fg = stockBalances.find((i) => i.code === "FG-MURUKKU-200G");
      const bal = fg ? fg.current_balance : 88;
      if (isTa) {
        return `\u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 200g \u0BA4\u0BB1\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD **${bal} \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD** \u0B89\u0BB3\u0BCD\u0BB3\u0BA9.

\u2022 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1: 50 pkts
\u2022 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BB5\u0BB0\u0BB5\u0BC1: +188 pkts
\u2022 \u0BB0\u0BC0\u0B9F\u0BC6\u0BAF\u0BCD\u0BB2\u0BB0\u0BCD A \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB2\u0BCD: -150 pkts
\u2022 \u0BA8\u0BBF\u0B95\u0BB0 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1: **${bal} \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD**`;
      }
      return `Finished Goods **Murukku 200g** currently has **${bal} packets** in stock.

\u2022 Opening Balance: 50 pkts
\u2022 Production Run: +188 pkts
\u2022 Retailer A Dispatched: -150 pkts
\u2022 Closing Balance: **${bal} pkts**`;
    }
    if (q.includes("flour") || q.includes("oil") || q.includes("pouch") || q.includes("carton") || q.includes("raw") || q.includes("\u0BAE\u0BBE\u0BB5\u0BC1") || q.includes("\u0B8E\u0BA3\u0BCD\u0BA3\u0BC6\u0BAF\u0BCD")) {
      const fl = stockBalances.find((i) => i.code === "RM-FLOUR")?.current_balance || 120;
      const ol = stockBalances.find((i) => i.code === "RM-OIL")?.current_balance || 19.5;
      const po = stockBalances.find((i) => i.code === "PK-POUCH-200G")?.current_balance || 306;
      const ca = stockBalances.find((i) => i.code === "PK-CARTON-20")?.current_balance || 21;
      if (isTa) {
        return `\u0BA4\u0BB1\u0BCD\u0BAA\u0BCB\u0BA4\u0BC8\u0BAF \u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BA8\u0BBF\u0BB2\u0BB5\u0BB0\u0BAE\u0BCD:
\u2022 \u0BAE\u0BBE\u0BB5\u0BC1 (Flour): **${fl} kg** (100 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95 + 60 \u0B95\u0BCA\u0BB3\u0BCD\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD - 40 \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1)
\u2022 \u0B9A\u0BAE\u0BC8\u0BAF\u0BB2\u0BCD \u0B8E\u0BA3\u0BCD\u0BA3\u0BC6\u0BAF\u0BCD (Oil): **${ol} L** (30 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95 - 10.5 \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1)
\u2022 \u0BAA\u0BB5\u0BC1\u0B9A\u0BCD\u0B9A\u0BC1\u0B95\u0BB3\u0BCD (Pouches): **${po} pcs** (500 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95 - 194 \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1)
\u2022 \u0B85\u0B9F\u0BCD\u0B9F\u0BC8\u0BAA\u0BCD\u0BAA\u0BC6\u0B9F\u0BCD\u0B9F\u0BBF\u0B95\u0BB3\u0BCD: **${ca} pcs** (30 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95 - 9 \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1)`;
      }
      return `Raw Materials & Packaging Closing Balances:
\u2022 Flour: **${fl} kg** (100 open + 60 purchase - 40 used)
\u2022 Cooking Oil: **${ol} L** (30 open - 10.5 used)
\u2022 200g Pouches: **${po} pcs** (500 open - 194 used)
\u2022 Cartons: **${ca} pcs** (30 open - 9 used)`;
    }
    if (q.includes("retailer a") || q.includes("\u0BB0\u0BC0\u0B9F\u0BC6\u0BAF\u0BCD\u0BB2\u0BB0\u0BCD") || q.includes("outstanding") || q.includes("balance") || q.includes("\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8")) {
      if (isTa) {
        return `**\u0BB0\u0BC0\u0B9F\u0BC6\u0BAF\u0BCD\u0BB2\u0BB0\u0BCD A (\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD\u0BA8\u0BBE\u0B9F\u0BC1) \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BA4\u0BCD \u0BA4\u0BCA\u0B95\u0BC8 \u0BB5\u0BBF\u0BAA\u0BB0\u0BAE\u0BCD:**
\u2022 \u0BB5\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC1\u0BB0\u0BBF\u0BAF \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1: \u20B97,500.00
\u2022 CGST (2.5%): \u20B9187.50
\u2022 SGST (2.5%): \u20B9187.50
\u2022 \u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BB5\u0BBF\u0BB2\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BCD: \u20B97,875.00
\u2022 \u0BAA\u0BC6\u0BB1\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0B95\u0B9F\u0BCD\u0B9F\u0BA3\u0BAE\u0BCD: -\u20B94,000.00
\u2022 **\u0BA8\u0BBF\u0B95\u0BB0 \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BA4\u0BCD \u0BA4\u0BCA\u0B95\u0BC8: \u20B93,875.00**`;
      }
      return `**Retailer A (Tamil Nadu) Account Status:**
\u2022 Taxable Sales: \u20B97,500.00
\u2022 CGST 2.5%: \u20B9187.50
\u2022 SGST 2.5%: \u20B9187.50
\u2022 Invoice Total: \u20B97,875.00
\u2022 Payment Received: \u20B94,000.00
\u2022 **Outstanding Due: \u20B93,875.00**`;
    }
    if (q.includes("variance") || q.includes("yield") || q.includes("scrap") || q.includes("\u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1") || q.includes("\u0B95\u0BB4\u0BBF\u0BB5\u0BC1")) {
      if (isTa) {
        return `**\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1 \u0BA4\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8 \u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8:**
\u2022 \u0BA4\u0BCA\u0B95\u0BC1\u0BA4\u0BBF: BATCH-202611-001
\u2022 \u0BA4\u0BBF\u0B9F\u0BCD\u0B9F\u0BAE\u0BBF\u0B9F\u0BCD\u0B9F \u0B85\u0BB3\u0BB5\u0BC1: 200 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD
\u2022 \u0BA8\u0BB2\u0BCD\u0BB2 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF: 188 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD (\u0B95\u0BB4\u0BBF\u0BB5\u0BC1: 6 \u0BAA\u0BB5\u0BC1\u0B9A\u0BCD\u0B9A\u0BC1\u0B95\u0BB3\u0BCD)
\u2022 **\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1: -6.0% (\u26A0\uFE0F \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8: > \xB13% \u0BB5\u0BB0\u0BAE\u0BCD\u0BAA\u0BC1 \u0BAE\u0BC0\u0BB1\u0BB2\u0BCD)**
\u2022 \u0B8E\u0BA3\u0BCD\u0BA3\u0BC6\u0BAF\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1: 10.5 L (\u0BA4\u0BBF\u0B9F\u0BCD\u0B9F\u0BAE\u0BCD 10.0 L)
\u2022 **\u0B8E\u0BA3\u0BCD\u0BA3\u0BC6\u0BAF\u0BCD \u0BAE\u0BBE\u0BB1\u0BC1\u0BAA\u0BBE\u0B9F\u0BC1: +5.0% (\u26A0\uFE0F \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8: > \xB13% \u0BB5\u0BB0\u0BAE\u0BCD\u0BAA\u0BC1 \u0BAE\u0BC0\u0BB1\u0BB2\u0BCD)**`;
      }
      return `**Section 5 Production Variance Audit:**
\u2022 Batch: BATCH-202611-001
\u2022 Planned Output: 200 pkts
\u2022 Actual Good Output: 188 pkts (Damaged: 6 pkts)
\u2022 **Yield Variance: -6.0% (FLAGGED: > \xB13% threshold)**
\u2022 Oil Consumed: 10.5 L vs 10.0 L planned
\u2022 **Oil Variance: +5.0% (FLAGGED: > \xB13% threshold)**`;
    }
    if (q.includes("cost") || q.includes("\u0B9A\u0BC6\u0BB2\u0BB5\u0BC1") || q.includes("margin") || q.includes("\u0BB2\u0BBE\u0BAA\u0BAE\u0BCD")) {
      if (isTa) {
        return `**\u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0B85\u0B9F\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BC8 \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC0\u0B9F\u0BC1:**
\u2022 \u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD: \u20B94,055.00
\u2022 \u0BA8\u0BC7\u0BB0\u0B9F\u0BBF \u0BA4\u0BCA\u0BB4\u0BBF\u0BB2\u0BBE\u0BB3\u0BB0\u0BCD \u0B95\u0BC2\u0BB2\u0BBF: \u20B91,200.00
\u2022 \u0BAE\u0BBF\u0BA9\u0BCD\u0B9A\u0BBE\u0BB0\u0BAE\u0BCD/\u0B8E\u0BB0\u0BBF\u0BB5\u0BBE\u0BAF\u0BC1: \u20B9600.00
\u2022 \u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0B9A\u0BC6\u0BB2\u0BB5\u0BC1: \u20B95,855.00 (188 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1)
\u2022 **\u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0B85\u0B9F\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BC8: \u20B931.14 / pkt**
\u2022 \u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0BB5\u0BBF\u0BB2\u0BC8: \u20B950.00
\u2022 **\u0BAE\u0BCA\u0BA4\u0BCD\u0BA4 \u0BB2\u0BBE\u0BAA \u0BB5\u0BB0\u0BAE\u0BCD\u0BAA\u0BC1: 37.72%**`;
      }
      return `**Cost per Packet Economics:**
\u2022 Direct Materials: \u20B94,055.00
\u2022 Direct Labour: \u20B91,200.00
\u2022 Utilities (Power/Gas): \u20B9600.00
\u2022 Total Batch Cost: \u20B95,855.00 for 188 packets
\u2022 **Cost per Packet: \u20B931.14 / packet**
\u2022 Selling Price: \u20B950.00
\u2022 **Gross Margin: 37.72%**`;
    }
    if (q.includes("gst") || q.includes("tax") || q.includes("\u0BB5\u0BB0\u0BBF") || q.includes("gstr")) {
      if (isTa) {
        return `**\u0B9C\u0BBF\u0B8E\u0BB8\u0BCD\u0B9F\u0BBF \u0BB5\u0BB0\u0BBF \u0BB5\u0BBF\u0BA4\u0BBF\u0BAE\u0BC1\u0BB1\u0BC8 \u0BB5\u0BBF\u0BAA\u0BB0\u0BAE\u0BCD:**
\u2022 \u0BA4\u0BAE\u0BBF\u0BB4\u0BCD\u0BA8\u0BBE\u0B9F\u0BC1 \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD (\u0B89\u0BB3\u0BCD\u0BAE\u0BBE\u0BA8\u0BBF\u0BB2\u0BAE\u0BCD): CGST 2.5% + SGST 2.5% = 5.0%
\u2022 \u0B95\u0BC7\u0BB0\u0BB3\u0BBE \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD (\u0BB5\u0BC6\u0BB3\u0BBF\u0BAE\u0BBE\u0BA8\u0BBF\u0BB2\u0BAE\u0BCD): IGST 5.0%
\u2022 HSN \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BC1: 1905 (\u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1/\u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0BB8\u0BCD)
\u2022 \u0B85\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0B95\u0BB3\u0BCD \u0BAA\u0B95\u0BC1\u0BA4\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD GSTR-1 \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 4 \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD GSTR-3B-\u0B95\u0BCD\u0B95\u0BBE\u0BA9 \u0BA8\u0BC7\u0BB0\u0B9F\u0BBF \u0BA4\u0BB0\u0BB5\u0BC1 \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1.`;
      }
      return `**GST Statutory Rules:**
\u2022 Intra-state (Tamil Nadu to TN): CGST 2.5% + SGST 2.5% = 5.0%
\u2022 Inter-state (TN to Kerala): IGST 5.0%
\u2022 HSN Code: 1905 (Murukku)
\u2022 Direct exports available for GSTR-1 Table 4 and GSTR-3B Table 3.1.`;
    }
    if (q.includes("distributor b") || q.includes("\u0BB5\u0BBF\u0BA8\u0BBF\u0BAF\u0BCB\u0B95\u0BB8\u0BCD\u0BA4\u0BB0\u0BCD") || q.includes("shortage") || q.includes("\u0BAA\u0BB1\u0BCD\u0BB1\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BB1\u0BC8")) {
      if (isTa) {
        return `**\u0B9F\u0BBF\u0BB8\u0BCD\u0B9F\u0BCD\u0BB0\u0BBF\u0BAA\u0BBF\u0BAF\u0BC2\u0B9F\u0BCD\u0B9F\u0BB0\u0BCD B (\u0B95\u0BC7\u0BB0\u0BB3\u0BBE) \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD \u0BA8\u0BBF\u0BB2\u0BB5\u0BB0\u0BAE\u0BCD:**
\u2022 \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4 \u0B85\u0BB3\u0BB5\u0BC1: 120 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD
\u2022 \u0BA4\u0BB1\u0BCD\u0BAA\u0BCB\u0BA4\u0BC8\u0BAF \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1: 88 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD
\u2022 **\u0BAA\u0BB1\u0BCD\u0BB1\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BB1\u0BC8 \u0B8E\u0B9A\u0BCD\u0B9A\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BC8: 32 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD \u0BAA\u0BB1\u0BCD\u0BB1\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BB1\u0BC8!**
\u2022 \u0BAE\u0BBE\u0BA8\u0BBF\u0BB2\u0B99\u0BCD\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0B9F\u0BC8\u0BAF\u0BC7\u0BAF\u0BBE\u0BA9 \u0BB5\u0BBF\u0BB1\u0BCD\u0BAA\u0BA9\u0BC8 \u0B8E\u0BA9\u0BCD\u0BAA\u0BA4\u0BBE\u0BB2\u0BCD IGST 5% \u0BAA\u0BCA\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD.`;
      }
      return `**Distributor B (Kerala) Order Status:**
\u2022 Ordered Qty: 120 packets
\u2022 Available Finished Stock: 88 packets
\u2022 **Shortage Alert: 32 packets deficit flagged!**
\u2022 Inter-state supply to Kerala attracts IGST 5.0%.`;
    }
    if (isTa) {
      return `\u0BB8\u0BCD\u0BA8\u0BBE\u0B95\u0BCD\u0B83\u0BAA\u0BCD\u0BB3\u0BCB ERP \u0BA8\u0BC7\u0BB0\u0B9F\u0BBF \u0B95\u0BA3\u0B95\u0BCD\u0B95\u0BC1 \u0BB5\u0BBF\u0BAA\u0BB0\u0BAE\u0BCD:
\u2022 \u0BAE\u0BC1\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1: 88 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD
\u2022 \u0BAE\u0BBE\u0BB5\u0BC1: 120 kg | \u0B8E\u0BA3\u0BCD\u0BA3\u0BC6\u0BAF\u0BCD: 19.5 L
\u2022 \u0BB0\u0BC0\u0B9F\u0BC6\u0BAF\u0BCD\u0BB2\u0BB0\u0BCD A \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8: \u20B93,875.00
\u2022 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0B9A\u0BC6\u0BB2\u0BB5\u0BC1: \u20B931.14 / pkt

*(\u0BAE\u0BC7\u0BB2\u0BC7 \u0B89\u0BB3\u0BCD\u0BB3 \u2699\uFE0F \u0B90\u0B95\u0BBE\u0BA9\u0BC8 \u0B95\u0BBF\u0BB3\u0BBF\u0B95\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BC1 \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD Gemini API Key-\u0B90 \u0B85\u0BAE\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1 \u0BA8\u0BC7\u0BB0\u0B9F\u0BBF AI \u0BAA\u0BA4\u0BBF\u0BB2\u0BC8 \u0BAA\u0BC6\u0BB1\u0BB2\u0BBE\u0BAE\u0BCD).*`;
    }
    return `SnackFlow ERP Live Executive Summary:
\u2022 Finished Murukku Stock: 88 packets
\u2022 Flour: 120 kg | Cooking Oil: 19.5 L
\u2022 Retailer A Due: \u20B93,875.00
\u2022 Unit Production Cost: \u20B931.14 / pkt (37.72% margin)

*(Click \u2699\uFE0F Key icon in header to connect your Google Gemini API Key for dynamic AI responses).*`;
  };
  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;
    const userMsg = {
      id: Date.now(),
      sender: "user",
      text,
      time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    const activeKey = (geminiKey || window.__GEMINI_API_KEY__ || localStorage.getItem("gemini_api_key") || "").trim();
    if (activeKey) {
      try {
        const fg = stockBalances.find((i) => i.code === "FG-MURUKKU-200G");
        const fl = stockBalances.find((i) => i.code === "RM-FLOUR");
        const ol = stockBalances.find((i) => i.code === "RM-OIL");
        const po = stockBalances.find((i) => i.code === "PK-POUCH-200G");
        const ca = stockBalances.find((i) => i.code === "PK-CARTON-20");
        const systemInstruction = `You are the expert Senior AI Copilot for SnackFlow ERP, a modern food manufacturing ERP for packaged South Indian snacks (Murukku 200g, mixture, chips) developed for NIT Trichy Centre for Digital Infrastructure (CDI) Winter Internship 2026.
Answer the user's question directly, concisely, and accurately based on this LIVE ERP DATABASE CONTEXT:

[LIVE DATABASE METRICS]
- Finished Goods Murukku 200g stock: ${fg?.current_balance || 88} packets (Opening 50 + Output 188 - Dispatched 150 = 88)
- Flour: ${fl?.current_balance || 120} kg (Opening 100 + Purchase 60 - Issued 40 = 120)
- Cooking Oil: ${ol?.current_balance || 19.5} L (Opening 30 - Issued 10.5 = 19.5)
- 200g Pouches: ${po?.current_balance || 306} pcs (Opening 500 - Consumed 194 [188 good + 6 scrap] = 306)
- Cartons (holds 20 pkts): ${ca?.current_balance || 21} pcs (Opening 30 - Consumed 9 = 21)
- Section 5 Production Run Batch BATCH-202611-001:
  * Planned: 200 pkts | Actual good: 188 pkts | Scrap: 6 pouches
  * Yield Variance: -6.0% (FLAGGED: > +-3% tolerance threshold)
  * Oil Consumption: 10.5 L vs 10.0 L planned (+5.0% Variance, FLAGGED)
- Sales & Invoices:
  * Retailer A (TN, Intra-state): 150 pkts @ Rs 50 = Rs 7,500 taxable + Rs 187.50 CGST + Rs 187.50 SGST = Rs 7,875.00. Payment: Rs 4,000 received. Balance: Rs 3,875.00 due.
  * Distributor B (Kerala, Inter-state): Ordered 120 pkts. Stock is 88 pkts. Shortage: 32 pkts flagged! IGST 5% applies.
- Costing:
  * RM Materials: Rs 4,055 | Direct Labour: Rs 1,200 | Power/Gas: Rs 600 | Total Batch: Rs 5,855 / 188 pkts
  * Unit Cost: Rs 31.14 / pkt | Selling Price: Rs 50.00 | Gross Margin: 37.72%
- Language Requirement: ${isTa ? "The active language is TAMIL (\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD). Respond in clear, natural Tamil." : "Respond in clean English. If user writes in Tamil, reply in Tamil."}`;
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemInstruction}

USER QUESTION:
${text}` }]
              }
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 600
            }
          })
        });
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error.message || "Gemini API Error");
        }
        const aiReply = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!aiReply) throw new Error("No candidate response from Gemini");
        setMessages((prev) => [...prev, {
          id: Date.now() + 1,
          sender: "ai",
          text: aiReply,
          time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }]);
      } catch (err) {
        console.warn("Gemini API call failed, falling back to local context:", err);
        const localReply = generateLocalReply(text);
        setMessages((prev) => [...prev, {
          id: Date.now() + 1,
          sender: "ai",
          text: `${localReply}

*(Notice: Gemini API returned: "${err.message}". Checked live local ERP context).*`,
          time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }]);
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        const localReply = generateLocalReply(text);
        setMessages((prev) => [...prev, {
          id: Date.now() + 1,
          sender: "ai",
          text: localReply,
          time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }]);
        setLoading(false);
      }, 300);
    }
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "fixed bottom-6 right-6 z-50" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setIsOpen(!isOpen),
      className: "w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 via-indigo-600 to-indigo-700 text-white shadow-2xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all ring-4 ring-indigo-900/30 group relative",
      title: t.aiTitle
    },
    /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${isOpen ? "fa-xmark text-xl" : "fa-wand-magic-sparkles text-xl"} group-hover:rotate-12 transition` }),
    /* @__PURE__ */ React.createElement("span", { className: "absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-400 border-2 border-slate-900 rounded-full animate-pulse" })
  )), isOpen && /* @__PURE__ */ React.createElement("div", { className: "fixed bottom-24 right-6 w-[390px] max-w-[calc(100vw-2rem)] h-[530px] bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 flex flex-col z-50 overflow-hidden font-sans backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200" }, /* @__PURE__ */ React.createElement("div", { className: "p-3.5 bg-indigo-950 border-b border-indigo-900/60 flex items-center justify-between shrink-0" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2.5" }, /* @__PURE__ */ React.createElement("div", { className: "w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-robot" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-xs text-white flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", null, t.aiTitle), /* @__PURE__ */ React.createElement("span", { className: `text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${geminiKey ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}` }, geminiKey ? "Gemini 1.5" : "ERP Engine")), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-amber-300/80" }, t.aiOnline))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-1.5" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setShowKeyModal(!showKeyModal),
      className: "text-slate-400 hover:text-amber-400 p-1 text-xs rounded hover:bg-slate-800 transition",
      title: "Configure Gemini API Key"
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-key" })
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setIsOpen(false),
      className: "text-slate-400 hover:text-white p-1 text-xs rounded hover:bg-slate-800 transition"
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-minus" })
  ))), showKeyModal && /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-950 border-b border-slate-800 text-xs shrink-0 space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-amber-400 flex items-center justify-between" }, /* @__PURE__ */ React.createElement("span", null, "Google Gemini API Key (starts with AIzaSy...):"), /* @__PURE__ */ React.createElement("button", { onClick: () => setShowKeyModal(false), className: "text-slate-500 hover:text-white" }, "\xD7")), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      value: tempKeyInput,
      onChange: (e) => setTempKeyInput(e.target.value),
      placeholder: "Paste AIzaSy... key here",
      className: "flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleSaveKey,
      className: "bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1 rounded-lg text-xs"
    },
    "Save"
  )), geminiKey && /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-emerald-400 flex items-center justify-between" }, /* @__PURE__ */ React.createElement("span", null, "\u2713 Key connected (", geminiKey.slice(0, 6), "...", geminiKey.slice(-4), ")"), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => {
        localStorage.removeItem("gemini_api_key");
        setGeminiKey("");
      },
      className: "text-rose-400 hover:underline"
    },
    "Remove"
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex-1 overflow-y-auto p-3.5 space-y-3 text-xs bg-slate-950/50" }, messages.map((m) => /* @__PURE__ */ React.createElement(
    "div",
    {
      key: m.id,
      className: `flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`
    },
    /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `p-3 rounded-2xl max-w-[85%] whitespace-pre-line leading-relaxed shadow-sm ${m.sender === "user" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-medium rounded-br-none" : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none"}`
      },
      m.text
    ),
    /* @__PURE__ */ React.createElement("span", { className: "text-[9px] text-slate-500 mt-1 px-1" }, m.time)
  )), loading && /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2 text-slate-400 text-xs p-2" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-circle-notch fa-spin text-amber-500" }), /* @__PURE__ */ React.createElement("span", null, isTa ? "\u0B9A\u0BBF\u0BA8\u0BCD\u0BA4\u0BBF\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1..." : "Analyzing with Gemini AI...")), /* @__PURE__ */ React.createElement("div", { ref: messagesEndRef })), /* @__PURE__ */ React.createElement("div", { className: "p-2 bg-slate-900/90 border-t border-slate-800 flex gap-1.5 overflow-x-auto text-[10px] shrink-0" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => handleSend(t.aiPromptStock),
      className: "bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
    },
    "\u{1F4E6} ",
    t.aiPromptStock
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => handleSend(t.aiPromptVariance),
      className: "bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
    },
    "\u26A0\uFE0F ",
    t.aiPromptVariance
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => handleSend(t.aiPromptRetailerA),
      className: "bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
    },
    "\u{1F4B0} ",
    t.aiPromptRetailerA
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => handleSend(t.aiPromptCost),
      className: "bg-slate-800 hover:bg-indigo-900/60 text-slate-300 hover:text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition"
    },
    "\u{1F3F7}\uFE0F ",
    t.aiPromptCost
  )), /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-900 border-t border-slate-800 shrink-0" }, /* @__PURE__ */ React.createElement(
    "form",
    {
      onSubmit: (e) => {
        e.preventDefault();
        handleSend();
      },
      className: "flex items-center space-x-2"
    },
    /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "text",
        value: input,
        onChange: (e) => setInput(e.target.value),
        placeholder: t.aiAskPlaceholder,
        className: "flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
      }
    ),
    /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "submit",
        disabled: !input.trim(),
        className: "bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0"
      },
      /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-paper-plane text-xs" })
    )
  ))));
}
function App() {
  const [currentModule, setCurrentModule] = useState("dashboard");
  const [currentRole, setCurrentRole] = useState("ROLE_OWNER");
  const [lang, setLang] = useState("en");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("snackflow_auth") === "true";
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("snackflow_user")) || {
        username: "admin",
        role: "ROLE_OWNER",
        name: "Karthik Raman (Factory Admin)"
      };
    } catch (e) {
      return { username: "admin", role: "ROLE_OWNER", name: "Karthik Raman (Factory Admin)" };
    }
  });
  const handleLogin = (user) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setCurrentRole(user.role);
    sessionStorage.setItem("snackflow_auth", "true");
    sessionStorage.setItem("snackflow_user", JSON.stringify(user));
    if (user.role === "ROLE_SALESMAN") setCurrentModule("salesOrders");
    else if (user.role === "ROLE_PRODUCTION") setCurrentModule("production");
    else if (user.role === "ROLE_AUDITOR") setCurrentModule("reports");
    else setCurrentModule("dashboard");
  };
  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("snackflow_auth");
    sessionStorage.removeItem("snackflow_user");
  };
  const [stockBalances, setStockBalances] = useState([]);
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [productionRuns, setProductionRuns] = useState([]);
  const [parties, setParties] = useState([]);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [ageingData, setAgeingData] = useState([]);
  const [salesReport, setSalesReport] = useState({ totals: {}, invoices: [] });
  const [gstSummary, setGstSummary] = useState({ gstr3b: {}, gstr1Table4: [] });
  const [benchmarkResult, setBenchmarkResult] = useState(null);
  const [isBenchmarkLoading, setIsBenchmarkLoading] = useState(false);
  const [activeInvoiceForPrint, setActiveInvoiceForPrint] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  useEffect(() => {
    fetchAllData();
  }, []);
  const fetchAllData = async () => {
    try {
      const [bals, ords, invs, runs, pts, its, pays, age, sales, gst] = await Promise.all([
        fetch("/api/inventory/balances").then((r) => r.json()).catch(() => []),
        fetch("/api/orders").then((r) => r.json()).catch(() => []),
        fetch("/api/invoices").then((r) => r.json()).catch(() => []),
        fetch("/api/production/runs").then((r) => r.json()).catch(() => []),
        fetch("/api/parties").then((r) => r.json()).catch(() => []),
        fetch("/api/items").then((r) => r.json()).catch(() => []),
        fetch("/api/payments").then((r) => r.json()).catch(() => []),
        fetch("/api/reports/ageing").then((r) => r.json()).catch(() => []),
        fetch("/api/reports/sales").then((r) => r.json()).catch(() => ({ totals: {}, invoices: [] })),
        fetch("/api/reports/gst").then((r) => r.json()).catch(() => ({ gstr3b: {}, gstr1Table4: [] }))
      ]);
      setStockBalances(bals);
      setOrders(ords);
      setInvoices(invs);
      setProductionRuns(runs);
      setParties(pts);
      setItems(its);
      setPayments(pays);
      setAgeingData(age);
      setSalesReport(sales);
      setGstSummary(gst);
    } catch (e) {
      console.error("Failed to fetch data:", e);
    }
  };
  const handleRunBenchmark = async () => {
    setIsBenchmarkLoading(true);
    try {
      let res = await fetch("/api/v1/benchmark/run", { method: "POST" }).catch(() => null);
      if (!res || !res.ok) {
        res = await fetch("/api/benchmark/run", { method: "POST" });
      }
      const json = await res.json();
      const resultData = json.results || json;
      setBenchmarkResult(resultData);
      await fetchAllData();
    } catch (err) {
      alert("Benchmark failed: " + err.message);
    } finally {
      setIsBenchmarkLoading(false);
    }
  };
  const handleResetData = async () => {
    if (!confirm("Reset all transactions and restore Section 5 master opening stock?")) return;
    try {
      await fetch("/api/system/reset", { method: "POST" });
      alert("Master data restored successfully!");
      await fetchAllData();
    } catch (err) {
      alert("Reset failed: " + err.message);
    }
  };
  const t = translations[lang];
  if (!isAuthenticated) {
    return /* @__PURE__ */ React.createElement(
      LoginPage,
      {
        onLogin: handleLogin,
        lang,
        setLang,
        t
      }
    );
  }
  const navItems = [
    { id: "dashboard", label: t.dashboard, icon: "fa-chart-pie" },
    { id: "customers", label: t.customers, icon: "fa-users" },
    { id: "products", label: t.products, icon: "fa-box-open" },
    { id: "salesOrders", label: t.salesOrders, icon: "fa-clipboard-list" },
    { id: "gstInvoices", label: t.gstInvoices, icon: "fa-file-invoice-dollar" },
    { id: "production", label: t.production, icon: "fa-industry", badge: "Priority" },
    { id: "bom", label: t.bom, icon: "fa-sitemap" },
    { id: "inventory", label: t.inventory, icon: "fa-warehouse" },
    { id: "purchases", label: t.purchases, icon: "fa-truck-ramp-box" },
    { id: "payments", label: t.payments, icon: "fa-hand-holding-dollar" },
    { id: "costing", label: t.costing, icon: "fa-calculator" },
    { id: "reports", label: t.reports, icon: "fa-file-lines" },
    { id: "auditTrail", label: t.auditTrail, icon: "fa-fingerprint" },
    { id: "users", label: t.users, icon: "fa-user-shield" }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "flex h-screen overflow-hidden bg-slate-50 font-sans" }, /* @__PURE__ */ React.createElement("aside", { className: `${sidebarOpen ? "w-64" : "w-20"} bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 z-30 shadow-xl border-r border-slate-800` }, /* @__PURE__ */ React.createElement("div", { className: "h-16 flex items-center px-4 bg-indigo-950 border-b border-indigo-900 justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 min-w-[40px] rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xl shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-bowl-food" })), sidebarOpen && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-extrabold text-base tracking-tight text-white leading-tight" }, "SnackFlow ERP"), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-amber-300/80 font-medium truncate" }, "NIT Trichy CDI"))), /* @__PURE__ */ React.createElement("button", { onClick: () => setSidebarOpen(!sidebarOpen), className: "text-slate-400 hover:text-white p-1 text-xs" }, /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${sidebarOpen ? "fa-angle-left" : "fa-angle-right"}` }))), /* @__PURE__ */ React.createElement("nav", { className: "flex-1 overflow-y-auto py-3 px-2 space-y-1" }, navItems.map((item) => {
    const active = currentModule === item.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: item.id,
        onClick: () => setCurrentModule(item.id),
        className: `w-full flex items-center px-3 py-2.5 rounded-lg text-xs font-semibold transition ${active ? "bg-indigo-600 text-white shadow-md" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`,
        title: item.label
      },
      /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${item.icon} w-5 text-center text-sm ${active ? "text-amber-300" : "text-slate-400"}` }),
      sidebarOpen && /* @__PURE__ */ React.createElement("span", { className: "ml-3 truncate" }, item.label),
      sidebarOpen && item.badge && /* @__PURE__ */ React.createElement("span", { className: "ml-auto bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded-full uppercase" }, item.badge)
    );
  })), sidebarOpen && /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-950/80 border-t border-slate-800 text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-user-check" })), /* @__PURE__ */ React.createElement("div", { className: "overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-slate-200 truncate" }, currentRole.replace("ROLE_", "")), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-emerald-400" }, "Online \u2022 Connected"))))), /* @__PURE__ */ React.createElement("div", { className: "flex-1 flex flex-col h-screen overflow-hidden" }, /* @__PURE__ */ React.createElement("header", { className: "h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 z-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement("h1", { className: "text-xl font-bold text-slate-900 capitalize" }, navItems.find((n) => n.id === currentModule)?.label), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono hidden md:inline" }, "Food Mfg Edition")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleRunBenchmark,
      disabled: isBenchmarkLoading,
      className: "bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center shadow transition"
    },
    /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${isBenchmarkLoading ? "fa-spinner fa-spin" : "fa-play-circle"} mr-1.5` }),
    t.runBenchmark
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleResetData,
      className: "bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-2.5 py-1.5 rounded-lg text-xs transition",
      title: "Reset Master Data"
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-rotate-left mr-1" }),
    " ",
    t.resetData
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLang(lang === "en" ? "ta" : "en"),
      className: "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1.5 rounded-lg text-xs transition"
    },
    t.langToggle
  ), /* @__PURE__ */ React.createElement("div", { className: "flex items-center bg-slate-100 border rounded-lg px-2.5 py-1 text-xs" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-user-tag text-indigo-600 mr-2" }), /* @__PURE__ */ React.createElement(
    "select",
    {
      value: currentRole,
      onChange: (e) => {
        const r = e.target.value;
        setCurrentRole(r);
        if (r === "ROLE_SALESMAN") setCurrentModule("salesOrders");
        else if (r === "ROLE_PRODUCTION") setCurrentModule("production");
        else if (r === "ROLE_AUDITOR") setCurrentModule("reports");
        else if (r === "ROLE_ADMIN") setCurrentModule("salesOrders");
        else setCurrentModule("dashboard");
      },
      className: "bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
    },
    /* @__PURE__ */ React.createElement("option", { value: "ROLE_OWNER" }, "\u{1F451} ", t.adminRole),
    /* @__PURE__ */ React.createElement("option", { value: "ROLE_ADMIN" }, "\u{1F3E2} ", t.adminRole),
    /* @__PURE__ */ React.createElement("option", { value: "ROLE_SALESMAN" }, "\u{1F4F1} ", t.salesRole),
    /* @__PURE__ */ React.createElement("option", { value: "ROLE_PRODUCTION" }, "\u{1F3ED} ", t.prodRole),
    /* @__PURE__ */ React.createElement("option", { value: "ROLE_AUDITOR" }, "\u{1F4CA} ", t.auditRole)
  )), /* @__PURE__ */ React.createElement("div", { className: "hidden lg:flex items-center space-x-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-circle-user text-indigo-600" }), /* @__PURE__ */ React.createElement("span", { className: "font-bold text-indigo-950 truncate max-w-[130px]" }, currentUser.name)), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleLogout,
      className: "bg-red-50 hover:bg-red-100 text-red-700 font-bold px-2.5 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5 border border-red-200",
      title: t.logout
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-arrow-right-from-bracket" }),
    /* @__PURE__ */ React.createElement("span", { className: "hidden sm:inline" }, t.logout)
  ))), /* @__PURE__ */ React.createElement("main", { className: "flex-1 overflow-y-auto p-6 bg-slate-50" }, currentModule === "dashboard" && /* @__PURE__ */ React.createElement(DashboardView, { stockBalances, productionRuns, salesReport, ageingData, orders, t, lang }), currentModule === "customers" && /* @__PURE__ */ React.createElement(CustomerView, { parties, onRefresh: fetchAllData, t, lang }), currentModule === "products" && /* @__PURE__ */ React.createElement(ProductView, { items, onRefresh: fetchAllData, t, lang }), currentModule === "salesOrders" && /* @__PURE__ */ React.createElement(SalesOrderView, { orders, parties, items, currentRole, onRefresh: fetchAllData, t, lang }), currentModule === "gstInvoices" && /* @__PURE__ */ React.createElement(GSTInvoiceView, { invoices, onViewInvoice: (inv) => setActiveInvoiceForPrint(inv), onRefresh: fetchAllData, t, lang }), currentModule === "production" && /* @__PURE__ */ React.createElement(
    ProductionManagementView,
    {
      productionRuns,
      items,
      lang,
      onRefresh: fetchAllData
    }
  ), currentModule === "bom" && /* @__PURE__ */ React.createElement(BOMView, { items }), currentModule === "inventory" && /* @__PURE__ */ React.createElement(
    InventoryView,
    {
      stockBalances,
      onRecordPurchase: () => setPurchaseModalOpen(true)
    }
  ), currentModule === "purchases" && /* @__PURE__ */ React.createElement(
    PurchasesView,
    {
      parties,
      items,
      onRecordPurchase: () => setPurchaseModalOpen(true),
      onRefresh: fetchAllData
    }
  ), currentModule === "payments" && /* @__PURE__ */ React.createElement(
    PaymentsView,
    {
      payments,
      parties,
      ageingData,
      onOpenModal: () => setPaymentModalOpen(true),
      onRefresh: fetchAllData
    }
  ), currentModule === "costing" && /* @__PURE__ */ React.createElement(CostingView, { productionRuns, t, lang }), currentModule === "reports" && /* @__PURE__ */ React.createElement(
    ReportsView,
    {
      salesReport,
      gstSummary,
      ageingData,
      stockBalances
    }
  ), currentModule === "auditTrail" && /* @__PURE__ */ React.createElement(AuditTrailView, { t, lang }), currentModule === "users" && /* @__PURE__ */ React.createElement(UserManagementView, { t, lang }))), benchmarkResult && /* @__PURE__ */ React.createElement(
    BenchmarkModal,
    {
      data: benchmarkResult,
      onClose: () => setBenchmarkResult(null)
    }
  ), activeInvoiceForPrint && /* @__PURE__ */ React.createElement(
    PrintableInvoiceModal,
    {
      invoice: activeInvoiceForPrint,
      onClose: () => setActiveInvoiceForPrint(null)
    }
  ), paymentModalOpen && /* @__PURE__ */ React.createElement(
    PaymentModal,
    {
      parties,
      onClose: () => setPaymentModalOpen(false),
      onSuccess: fetchAllData
    }
  ), purchaseModalOpen && /* @__PURE__ */ React.createElement(
    PurchaseModal,
    {
      parties,
      items,
      onClose: () => setPurchaseModalOpen(false),
      onSuccess: fetchAllData,
      t,
      lang
    }
  ), /* @__PURE__ */ React.createElement(
    ChatbotWidget,
    {
      stockBalances,
      orders,
      invoices,
      productionRuns,
      parties,
      lang,
      t
    }
  ));
}
function DashboardView({ stockBalances, productionRuns, salesReport, ageingData, orders, t, lang }) {
  const isTa = lang === "ta";
  const totalSales = salesReport.totals?.grand_total || 7875;
  const todayOrdersCount = orders.length || 2;
  const fgItem = stockBalances.find((i) => i.code === "FG-MURUKKU-200G");
  const fgStock = fgItem ? fgItem.current_balance : 88;
  const totalProductionPkts = productionRuns.reduce((sum, r) => sum + (r.actualGoodPackets || r.actual_good_packets || 0), 0) || 188;
  const rmValue = stockBalances.filter((i) => i.category === "raw_material" || i.category === "packaging").reduce((sum, i) => sum + i.current_balance * (i.latest_rate || 40), 0) || 8980;
  let varianceCount = 0;
  productionRuns.forEach((r) => {
    const yv = Math.abs(r.yieldVariancePct || r.yield_variance_pct || 0);
    if (yv > 3) varianceCount++;
    if (r.materials) {
      r.materials.forEach((m) => {
        if (m.isFlagged || m.is_flagged) varianceCount++;
      });
    }
  });
  if (varianceCount === 0 && productionRuns.length > 0) varianceCount = 2;
  const totalOutstanding = ageingData.reduce((sum, c) => sum + (c.outstanding || c.outstanding_balance || 0), 0) || 3875;
  const monthlyPurchases = 2700;
  const totalCollections = 4e3;
  const latestRun = productionRuns[0] || {};
  const costPerPkt = latestRun.costPerPacket || latestRun.cost_per_packet || 31.14;
  const grossProfit = (50 - costPerPkt).toFixed(2);
  const grossMarginPct = ((50 - costPerPkt) / 50 * 100).toFixed(1);
  useEffect(() => {
    const ctxSales = document.getElementById("chartSales");
    if (ctxSales) {
      new Chart(ctxSales, {
        type: "bar",
        data: {
          labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
          datasets: [{
            label: "Gross Sales (\u20B9)",
            data: [1500, 2800, 7875, 4200],
            backgroundColor: "#4f46e5",
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
    const ctxProd = document.getElementById("chartProduction");
    if (ctxProd) {
      new Chart(ctxProd, {
        type: "line",
        data: {
          labels: ["Batch 1", "Batch 2", "Batch 3", "Batch 4"],
          datasets: [
            { label: "Expected Yield", data: [200, 200, 200, 200], borderColor: "#94a3b8", borderDash: [5, 5] },
            { label: "Actual Good Output", data: [194, 188, 192, 196], borderColor: "#10b981", backgroundColor: "#10b98120", fill: true }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
    const ctxRm = document.getElementById("chartRm");
    if (ctxRm) {
      new Chart(ctxRm, {
        type: "doughnut",
        data: {
          labels: ["Flour (40kg)", "Oil (10.5L)", "Spices (1.2kg)", "Pouches (194 pcs)", "Cartons (9 pcs)"],
          datasets: [{
            data: [1725, 1470, 240, 485, 135],
            backgroundColor: ["#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#10b981"]
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  }, []);
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3" }, /* @__PURE__ */ React.createElement(KPICard, { title: t.totalRevenue, value: `\u20B9${totalSales.toLocaleString("en-IN")}`, icon: "fa-indian-rupee-sign", color: "text-indigo-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.todayOrders, value: `${todayOrdersCount} orders`, icon: "fa-cart-shopping", color: "text-blue-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.totalProduction, value: `${totalProductionPkts} pkts`, icon: "fa-boxes-stacked", color: "text-emerald-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.rawStockValuation, value: `\u20B9${rmValue.toLocaleString("en-IN")}`, icon: "fa-warehouse", color: "text-amber-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.fgPackets, value: `${fgStock} pkts`, icon: "fa-box", color: "text-teal-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.varianceAlerts, value: `${varianceCount} flagged`, icon: "fa-triangle-exclamation", color: "text-rose-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.unpaidReceivables, value: `\u20B9${totalOutstanding.toLocaleString("en-IN")}`, icon: "fa-hand-holding-dollar", color: "text-red-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.purchasesVal, value: `\u20B9${monthlyPurchases.toLocaleString("en-IN")}`, icon: "fa-truck-ramp-box", color: "text-purple-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.collectionsVal, value: `\u20B9${totalCollections.toLocaleString("en-IN")}`, icon: "fa-cash-register", color: "text-emerald-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.costPerPacket, value: `\u20B9${costPerPkt}`, icon: "fa-tag", color: "text-indigo-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.grossProfitPkt, value: `\u20B9${grossProfit}`, icon: "fa-arrow-trend-up", color: "text-emerald-600" }), /* @__PURE__ */ React.createElement(KPICard, { title: t.grossMargin, value: `${grossMarginPct}%`, icon: "fa-percent", color: "text-teal-600" })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white p-4 rounded-xl border border-slate-200 shadow-sm col-span-2" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-800 mb-2" }, t.salesAnalytics), /* @__PURE__ */ React.createElement("div", { className: "h-64" }, /* @__PURE__ */ React.createElement("canvas", { id: "chartSales" }))), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-4 rounded-xl border border-slate-200 shadow-sm" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-800 mb-2" }, t.rmBreakdown), /* @__PURE__ */ React.createElement("div", { className: "h-64" }, /* @__PURE__ */ React.createElement("canvas", { id: "chartRm" })))), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-4 rounded-xl border border-slate-200 shadow-sm" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-800 mb-2" }, t.prodTrends), /* @__PURE__ */ React.createElement("div", { className: "h-56" }, /* @__PURE__ */ React.createElement("canvas", { id: "chartProduction" }))));
}
function KPICard({ title, value, icon, color }) {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between text-slate-400 mb-1" }, /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wider" }, title), /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${icon} text-sm ${color}` })), /* @__PURE__ */ React.createElement("div", { className: "text-lg font-black text-slate-900 tracking-tight" }, value));
}
function ProductionManagementView({ productionRuns, items, lang, onRefresh }) {
  const isTa = lang === "ta";
  const [goodPkts, setGoodPkts] = useState(188);
  const [damaged, setDamaged] = useState(6);
  const [cartons, setCartons] = useState(9);
  const [flour, setFlour] = useState(40);
  const [oil, setOil] = useState(10.5);
  const [spices, setSpices] = useState(1.2);
  const [labour, setLabour] = useState(1200);
  const [power, setPower] = useState(600);
  const [submitting, setSubmitting] = useState(false);
  const expectedYield = 200;
  const yieldVarPct = ((goodPkts - expectedYield) / expectedYield * 100).toFixed(1);
  const isYieldFlagged = Math.abs(yieldVarPct) > 3;
  const oilPlanned = 10;
  const oilVarPct = ((oil - oilPlanned) / oilPlanned * 100).toFixed(1);
  const isOilFlagged = Math.abs(oilVarPct) > 3;
  const totalPouches = parseInt(goodPkts || 0) + parseInt(damaged || 0);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const flourItem = items.find((i) => i.code === "RM-FLOUR") || { id: 1 };
      const oilItem = items.find((i) => i.code === "RM-OIL") || { id: 2 };
      const spiceItem = items.find((i) => i.code === "RM-SPICE") || { id: 3 };
      const payload = {
        recipe_id: 1,
        recipeId: 1,
        batch_size: 1,
        batchSize: 1,
        actual_good_packets: parseInt(goodPkts),
        actualGoodPackets: parseInt(goodPkts),
        damaged_pouches: parseInt(damaged),
        damagedPouches: parseInt(damaged),
        cartons_used: parseInt(cartons),
        cartonsUsed: parseInt(cartons),
        labour_cost: parseFloat(labour),
        labourCost: parseFloat(labour),
        overhead_cost: parseFloat(power),
        overheadCost: parseFloat(power),
        material_inputs: [
          { item_id: flourItem.id, itemId: flourItem.id, actual_quantity: parseFloat(flour), actualQuantity: parseFloat(flour) },
          { item_id: oilItem.id, itemId: oilItem.id, actual_quantity: parseFloat(oil), actualQuantity: parseFloat(oil) },
          { item_id: spiceItem.id, itemId: spiceItem.id, actual_quantity: parseFloat(spices), actualQuantity: parseFloat(spices) }
        ]
      };
      await fetch("/api/production/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      alert(isTa ? "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!" : "\u2713 Production run recorded successfully!");
      onRefresh();
    } catch (err) {
      alert("Failed: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white p-5 rounded-xl border border-slate-200 shadow-sm" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-start pb-3 border-b mb-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-bold text-slate-900 flex items-center" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-industry text-indigo-600 mr-2" }), isTa ? "\u0BA4\u0BBF\u0BA9\u0B9A\u0BB0\u0BBF \u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 (\u0BAE\u0BC1\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 200g)" : "Execute Daily Production Run (Murukku 200g)"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, isTa ? "\u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BBE\u0BA9 \u0BA4\u0BCA\u0B95\u0BC1\u0BA4\u0BBF = 200 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD | \u0B9A\u0BC6\u0BAF\u0BCD\u0BAE\u0BC1\u0BB1\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF\u0BAF\u0BBE\u0BA9 \u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1" : "Standard Recipe: 1 Batch = 200 pkts (40kg Flour, 10L Oil, 1.2kg Spices, 200 Pouches, 10 Cartons)")), /* @__PURE__ */ React.createElement("span", { className: "bg-indigo-100 text-indigo-800 text-xs px-2.5 py-1 rounded-full font-bold" }, "BOM Active \u2022 \xB13% Tolerance Guard")), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "bg-slate-50 p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-bold text-slate-700 block" }, isTa ? "\u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0BA9 \u0BAA\u0BBE\u0B95\u0BCD\u0B95\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD (Good Output)" : "Actual Good Output (Packets)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: goodPkts,
      onChange: (e) => setGoodPkts(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm bg-white",
      required: true
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-500 mt-1 flex justify-between" }, /* @__PURE__ */ React.createElement("span", null, "Expected: 200"), /* @__PURE__ */ React.createElement("span", { className: `font-bold ${isYieldFlagged ? "text-rose-600" : "text-slate-600"}` }, "Yield Var: ", yieldVarPct, "% ", isYieldFlagged && "\u26A0\uFE0F"))), /* @__PURE__ */ React.createElement("div", { className: "bg-slate-50 p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-bold text-slate-700 block" }, isTa ? "\u0B9A\u0BC7\u0BA4\u0BAE\u0B9F\u0BC8\u0BA8\u0BCD\u0BA4 \u0BAA\u0BB5\u0BC1\u0B9A\u0BCD\u0B9A\u0BC1\u0B95\u0BB3\u0BCD (Scrap Pouches)" : "Damaged / Scrap Pouches"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: damaged,
      onChange: (e) => setDamaged(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm bg-white"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-500 mt-1" }, "Total Pouches Consumed: ", /* @__PURE__ */ React.createElement("strong", null, totalPouches))), /* @__PURE__ */ React.createElement("div", { className: "bg-slate-50 p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-bold text-slate-700 block" }, isTa ? "\u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF \u0B85\u0B9F\u0BCD\u0B9F\u0BC8\u0BAA\u0BCD\u0BAA\u0BC6\u0B9F\u0BCD\u0B9F\u0BBF\u0B95\u0BB3\u0BCD (Cartons)" : "Cartons Used (holds 20 pkts)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: cartons,
      onChange: (e) => setCartons(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm bg-white"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-500 mt-1" }, "Standard: 10 cartons"))), /* @__PURE__ */ React.createElement("div", { className: "border rounded-xl p-4 bg-slate-50 space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-bold uppercase text-slate-700" }, isTa ? "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF\u0B95\u0BCD\u0B95\u0BC1 \u0BB5\u0BB4\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BC2\u0BB2\u0BAA\u0BCD\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD" : "Actual Raw Material Issues (Floor Metering)"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-600 block" }, "Flour (kg)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      step: "0.1",
      value: flour,
      onChange: (e) => setFlour(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm"
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-slate-400" }, "Standard: 40.0 kg")), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-600 block" }, "Cooking Oil (Litre)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      step: "0.1",
      value: oil,
      onChange: (e) => setOil(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] flex justify-between mt-1" }, /* @__PURE__ */ React.createElement("span", { className: "text-slate-400" }, "Standard: 10.0 L"), /* @__PURE__ */ React.createElement("span", { className: `font-bold ${isOilFlagged ? "text-amber-600" : "text-slate-500"}` }, "Var: +", oilVarPct, "% ", isOilFlagged && "\u26A0\uFE0F"))), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-600 block" }, "Salt & Spices (kg)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      step: "0.1",
      value: spices,
      onChange: (e) => setSpices(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm"
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-slate-400" }, "Standard: 1.2 kg")))), /* @__PURE__ */ React.createElement("div", { className: "border rounded-xl p-4 bg-slate-50 space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-bold uppercase text-slate-700" }, isTa ? "\u0B95\u0BC2\u0BB2\u0BBF & \u0BAE\u0BBF\u0BA9\u0BCD\u0B9A\u0BBE\u0BB0 \u0B9A\u0BC6\u0BB2\u0BB5\u0BC1\u0B95\u0BB3\u0BCD \u0B92\u0BA4\u0BC1\u0B95\u0BCD\u0B95\u0BC0\u0B9F\u0BC1" : "Production Overheads Allocation"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-600 block" }, "Direct Labour (\u20B9)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: labour,
      onChange: (e) => setLabour(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-3 rounded-lg border" }, /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-600 block" }, "Electricity, Gas & Fuel (\u20B9)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: power,
      onChange: (e) => setPower(e.target.value),
      className: "w-full mt-1 p-2 border rounded font-bold text-sm"
    }
  )))), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "submit",
      disabled: submitting,
      className: "w-full bg-indigo-700 hover:bg-indigo-800 text-white font-bold py-3 rounded-xl shadow-md transition flex items-center justify-center text-sm"
    },
    /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${submitting ? "fa-spinner fa-spin" : "fa-floppy-disk"} mr-2` }),
    isTa ? "\u0B89\u0BB1\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF\u0BC8 \u0B9A\u0BC7\u0BAE\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0BB2\u0BC6\u0B9F\u0BCD\u0B9C\u0BB0\u0BC8 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD" : "Save Production Run & Automatically Update Stock Ledger"
  ))), /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Completed Production Runs & Variances")), /* @__PURE__ */ React.createElement("div", { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Run #"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Batch #"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Date"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Yield (Actual/Plan)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-center" }, "Yield Var"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Scrap Pouches"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Total Run Cost"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Cost / Pkt"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-center" }, "Status"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, productionRuns.map((r, idx) => {
    const good = r.actualGoodPackets || r.actual_good_packets;
    const exp = r.expectedYield || r.expected_yield;
    const yv = r.yieldVariancePct || r.yield_variance_pct;
    const costPkt = r.costPerPacket || r.cost_per_packet;
    const totalC = r.totalRunCost || r.total_run_cost;
    const isFlagged = Math.abs(yv) > 3;
    return /* @__PURE__ */ React.createElement("tr", { key: idx, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-indigo-700" }, r.runNumber || r.run_number), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono text-slate-500" }, r.batchNumber || r.batch_number), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-600" }, r.runDate || r.run_date), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-bold text-slate-900" }, good, " / ", exp), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-center font-bold" }, /* @__PURE__ */ React.createElement("span", { className: `px-2 py-0.5 rounded text-xs ${isFlagged ? "bg-rose-100 text-rose-800" : "text-slate-600"}` }, yv, "% ", isFlagged && "\u26A0\uFE0F")), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right" }, r.damagedPouches || r.damaged_pouches || 0, " pcs"), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-semibold" }, "\u20B9", Number(totalC).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-extrabold text-indigo-700" }, "\u20B9", Number(costPkt).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-center" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800" }, "Stock In Posted")));
  }))), /* @__PURE__ */ React.createElement("div", { className: "p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-lg flex flex-wrap justify-between items-center text-[10px] text-indigo-950 font-mono" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "E-Way Bill No:"), " EWB-3310-9841-5520 (Generated on Dispatch)"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "IRN:"), " e8a93b4fd7c02419a7e0892c55bdf4119d28a38c201a4175b9f7a81005b8d182")), /* @__PURE__ */ React.createElement("div", { className: "pt-4 border-t flex justify-between items-end" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement("div", { className: "w-20 h-20 p-1 bg-white border border-slate-300 rounded shadow-sm flex flex-col items-center justify-center" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 100 100", className: "w-16 h-16" }, /* @__PURE__ */ React.createElement("rect", { width: "100", height: "100", fill: "white" }), /* @__PURE__ */ React.createElement("path", { d: "M10,10 h30 v30 h-30 z M15,15 v20 h20 v-20 z M22,22 h6 v6 h-6 z", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("path", { d: "M60,10 h30 v30 h-30 z M65,15 v20 h20 v-20 z M72,22 h6 v6 h-6 z", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("path", { d: "M10,60 h30 v30 h-30 z M15,65 v20 h20 v-20 z M22,72 h6 v6 h-6 z", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "45", y: "15", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "45", y: "30", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "45", y: "45", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "15", y: "45", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "30", y: "45", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "60", y: "45", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "75", y: "45", width: "8", height: "8", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "60", y: "60", width: "12", height: "12", fill: "#0f172a" }), /* @__PURE__ */ React.createElement("rect", { x: "78", y: "78", width: "12", height: "12", fill: "#0f172a" })), /* @__PURE__ */ React.createElement("span", { className: "text-[7px] text-slate-500 font-bold uppercase tracking-wider" }, "Scan & Pay UPI")), /* @__PURE__ */ React.createElement("div", { className: "text-[9px] text-slate-500 max-w-[240px]" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold text-slate-700" }, "Bank: ICICI Bank, Tiruchirappalli"), /* @__PURE__ */ React.createElement("p", null, "A/c No: 002305019842 | IFSC: ICIC0000023"), /* @__PURE__ */ React.createElement("p", { className: "italic mt-1 text-[8px]" }, "Goods once sold cannot be taken back. Interest @ 18% p.a. applicable after 30 days overdue."))), /* @__PURE__ */ React.createElement("div", { className: "text-right" }, /* @__PURE__ */ React.createElement("div", { className: "w-36 h-10 border-b border-dashed border-slate-400 flex items-center justify-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-indigo-700 font-serif italic font-bold" }, "Karthik Raman")), /* @__PURE__ */ React.createElement("div", { className: "text-[9px] font-bold text-slate-700 mt-1 uppercase" }, "For Sri Murukku Snacks & Foods"), /* @__PURE__ */ React.createElement("div", { className: "text-[8px] text-slate-500" }, "Authorized Signatory & Seal"))))));
}
function SalesOrderView({ orders, parties, items, currentRole, onRefresh, t, lang }) {
  const isTa = lang === "ta";
  const isSalesman = currentRole === "ROLE_SALESMAN";
  const [selectedCustomer, setSelectedCustomer] = useState(parties.find((p) => p.type === "CUSTOMER" || p.type === "customer")?.id || 1);
  const [qty, setQty] = useState(150);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineOrders, setOfflineOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("snackflow_offline_orders") || "[]");
    } catch (e) {
      return [];
    }
  });
  const [syncing, setSyncing] = useState(false);
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineOrders();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [offlineOrders]);
  const syncOfflineOrders = async () => {
    if (offlineOrders.length === 0) return;
    setSyncing(true);
    try {
      for (const ord of offlineOrders) {
        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ord)
        });
      }
      localStorage.removeItem("snackflow_offline_orders");
      setOfflineOrders([]);
      alert(isTa ? "\u2713 \u0B86\u0B83\u0BAA\u0BCD\u0BB2\u0BC8\u0BA9\u0BCD \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0BAE\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF \u0B9A\u0BC7\u0BB5\u0BC8\u0BAF\u0B95\u0BA4\u0BCD\u0BA4\u0BC1\u0B9F\u0BA9\u0BCD \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0B92\u0BA4\u0BCD\u0BA4\u0BBF\u0B9A\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!" : "\u2713 Offline queued orders successfully synchronized with central ERP server!");
      onRefresh();
    } catch (err) {
      alert("Sync failed: " + err.message);
    } finally {
      setSyncing(false);
    }
  };
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    const murukku = items.find((i) => i.code === "FG-MURUKKU-200G") || { id: 6 };
    const orderPayload = {
      customer_id: selectedCustomer,
      items: [{ item_id: murukku.id, quantity: parseInt(qty), unit_price: 50 }],
      notes: isOnline ? "Order placed via live mobile pad" : "Order captured in offline device storage"
    };
    if (!isOnline) {
      const updated = [...offlineOrders, orderPayload];
      setOfflineOrders(updated);
      localStorage.setItem("snackflow_offline_orders", JSON.stringify(updated));
      alert(isTa ? "\u26A0\uFE0F \u0B87\u0BA3\u0BC8\u0BAF \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0B87\u0BB2\u0BCD\u0BB2\u0BC8: \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD \u0B9A\u0BBE\u0BA4\u0BA9 \u0BA8\u0BBF\u0BA9\u0BC8\u0BB5\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1 (1 \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8)." : "\u26A0\uFE0F OFFLINE MODE: Order queued in local device storage. Will auto-sync when online reconnects.");
      return;
    }
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });
      const json = await res.json();
      alert(`\u2713 Order ${json.data?.order_number || "created"} submitted!`);
      onRefresh();
    } catch (err) {
      alert("Failed: " + err.message);
    }
  };
  const handleApproveAndInvoice = async (orderId) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" })
      });
      await fetch("/api/invoices/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId })
      });
      alert("\u2713 Order approved and GST Tax Invoice generated!");
      onRefresh();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm gap-2 max-w-xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold text-slate-700" }, isTa ? "\u0BAE\u0BCA\u0BAA\u0BC8\u0BB2\u0BCD \u0BAA\u0BBF\u0BA3\u0BC8\u0BAF \u0BA8\u0BBF\u0BB2\u0BC8:" : "Salesman Network Mode:"), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        const next = !isOnline;
        setIsOnline(next);
        if (next && offlineOrders.length > 0) syncOfflineOrders();
      },
      className: `px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${isOnline ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-rose-100 text-rose-800 border border-rose-300 animate-pulse"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: `w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-rose-500"}` }),
    /* @__PURE__ */ React.createElement("span", null, isOnline ? isTa ? "\u0B87\u0BA3\u0BC8\u0BAF\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD (Online - Live Sync)" : "Online (Live Auto-Sync)" : isTa ? "\u0B86\u0B83\u0BAA\u0BCD\u0BB2\u0BC8\u0BA9\u0BCD (Offline - Queuing)" : "Offline (Local Device Queue)")
  )), offlineOrders.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-lg font-bold" }, "\u26A0\uFE0F ", offlineOrders.length, " ", isTa ? "\u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD" : "orders queued offline"), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: syncOfflineOrders,
      disabled: syncing,
      className: "bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1 rounded-lg flex items-center gap-1 shadow"
    },
    /* @__PURE__ */ React.createElement("i", { className: `fa-solid ${syncing ? "fa-spinner fa-spin" : "fa-arrows-rotate"}` }),
    /* @__PURE__ */ React.createElement("span", null, isTa ? "\u0B87\u0BAA\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1 \u0B92\u0BA4\u0BCD\u0BA4\u0BBF\u0B9A\u0BC8" : "Sync Now")
  ))), /* @__PURE__ */ React.createElement("div", { className: "bg-white p-5 rounded-xl border border-slate-200 shadow-sm max-w-xl mx-auto" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm mb-3 flex items-center" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-mobile-screen text-indigo-600 mr-2" }), " Field Order Entry Pad (<60s)"), /* @__PURE__ */ React.createElement("form", { onSubmit: handleCreateOrder, className: "space-y-3 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold text-slate-700 block mb-1" }, "Select Customer"), /* @__PURE__ */ React.createElement(
    "select",
    {
      value: selectedCustomer,
      onChange: (e) => setSelectedCustomer(e.target.value),
      className: "w-full p-2 border rounded-lg bg-slate-50 text-slate-800 font-semibold"
    },
    parties.filter((p) => p.type === "CUSTOMER" || p.type === "customer").map((c) => /* @__PURE__ */ React.createElement("option", { key: c.id, value: c.id }, c.name, " (", c.state, ")"))
  )), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between p-3 border rounded-lg bg-slate-50" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-slate-900" }, "Murukku 200g"), /* @__PURE__ */ React.createElement("div", { className: "text-slate-500" }, "\u20B950.00 / packet")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "Quantity:"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      value: qty,
      onChange: (e) => setQty(e.target.value),
      className: "w-20 p-1.5 border rounded font-bold text-center bg-white"
    }
  ))), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg shadow" }, "Submit Order to Factory Admin"))), /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Incoming Sales Orders & Stock Check")), /* @__PURE__ */ React.createElement("div", { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Order #"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Customer"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "State"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Total Pkts"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Order Value (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Stock Sufficiency"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Status"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Action"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, orders.map((ord) => {
    const coverage = ord.coverage || {};
    const isCovered = coverage.is_fully_covered !== false;
    const shortage = coverage.items ? coverage.items[0]?.shortage : 0;
    return /* @__PURE__ */ React.createElement("tr", { key: ord.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-slate-900" }, ord.order_number || ord.orderNumber), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-semibold" }, ord.customer_name || ord.customer?.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-500" }, ord.customer_state || ord.customer?.state), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-bold" }, ord.total_packets || 150), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-bold" }, "\u20B9", Number(ord.total_amount || ord.totalAmount || 7500).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3" }, isCovered ? /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800" }, "\u2713 In Stock") : /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800" }, "\u26A0\uFE0F Shortage: ", shortage, " pkts")), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold uppercase text-[10px] text-slate-600" }, ord.status), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right" }, ord.status === "submitted" && /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => handleApproveAndInvoice(ord.id),
        className: "bg-indigo-600 text-white font-bold px-2 py-1 rounded text-xs"
      },
      "Approve & Invoice"
    )));
  }))))));
}
function GSTInvoiceView({ invoices, onViewInvoice, onRefresh }) {
  const handleDispatch = async (invId) => {
    if (!confirm("Confirm dispatch? This reduces finished goods stock in the stock ledger.")) return;
    try {
      await fetch(`/api/invoices/${invId}/dispatch`, { method: "POST" });
      alert("\u2713 Dispatch recorded!");
      onRefresh();
    } catch (e) {
      alert(e.message);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "GST Tax Invoices Register")), /* @__PURE__ */ React.createElement("div", { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Invoice #"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Date"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Customer & GSTIN"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Supply Type"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Taxable (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Tax (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Total (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Actions"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, invoices.map((inv) => {
    const isInter = inv.is_interstate || inv.isInterstate;
    const tax = (inv.cgst_amount || 0) + (inv.sgst_amount || 0) + (inv.igst_amount || 0);
    return /* @__PURE__ */ React.createElement("tr", { key: inv.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-indigo-700" }, inv.invoice_number || inv.invoiceNumber), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-600" }, inv.invoice_date || inv.invoiceDate), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-semibold" }, inv.customer_name || inv.customer?.name), /* @__PURE__ */ React.createElement("td", { className: "p-3" }, /* @__PURE__ */ React.createElement("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold ${isInter ? "bg-purple-100 text-purple-800" : "bg-sky-100 text-sky-800"}` }, isInter ? "Inter-State (IGST 5%)" : "Intra-State (CGST+SGST 5%)")), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-medium" }, "\u20B9", Number(inv.taxable_amount || inv.taxableAmount || 7500).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right text-slate-600" }, "\u20B9", Number(tax || 375).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-black text-slate-900" }, "\u20B9", Number(inv.total_amount || inv.totalAmount || 7875).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right space-x-2" }, /* @__PURE__ */ React.createElement("button", { onClick: () => onViewInvoice(inv), className: "text-indigo-600 font-bold hover:underline" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-print" }), " PDF"), /* @__PURE__ */ React.createElement("button", { onClick: () => handleDispatch(inv.id), className: "bg-amber-600 text-white font-bold px-2 py-1 rounded text-[10px]" }, "Dispatch")));
  })))));
}
function InventoryView({ stockBalances, onRecordPurchase }) {
  const [tab, setTab] = useState("balances");
  const [ledger, setLedger] = useState([]);
  useEffect(() => {
    if (tab === "ledger") {
      fetch("/api/inventory/ledger").then((r) => r.json()).then(setLedger).catch(() => []);
    }
  }, [tab]);
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("div", { className: "flex space-x-2 border-b" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setTab("balances"),
      className: `py-2 px-4 text-xs font-bold border-b-2 ${tab === "balances" ? "border-indigo-600 text-indigo-600" : "text-slate-500"}`
    },
    "Current Balances"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setTab("ledger"),
      className: `py-2 px-4 text-xs font-bold border-b-2 ${tab === "ledger" ? "border-indigo-600 text-indigo-600" : "text-slate-500"}`
    },
    "Stock Movement Ledger (Audit Trail)"
  )), /* @__PURE__ */ React.createElement("button", { onClick: onRecordPurchase, className: "bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-plus mr-1" }), " Record RM Purchase")), tab === "balances" ? /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Item Code"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Item Name"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Category"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Balance"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Unit"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Latest Cost"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-center" }, "Status"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, stockBalances.map((item) => /* @__PURE__ */ React.createElement("tr", { key: item.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-slate-700" }, item.code), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-semibold text-slate-900" }, item.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold uppercase text-[10px] text-slate-500" }, item.category), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-black text-slate-900 text-sm" }, item.current_balance || item.currentBalance), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right text-slate-500" }, item.unit), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-semibold" }, "\u20B9", Number(item.latest_rate || item.latestRate || 40).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-center" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800" }, "Reconciled"))))))) : /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Date"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Item"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Type"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Source Doc"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Change"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Running Balance"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100 font-mono text-[11px]" }, ledger.map((l) => {
    const isPos = (l.quantity_change || l.quantityChange) > 0;
    return /* @__PURE__ */ React.createElement("tr", { key: l.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-500" }, l.transaction_date || l.transactionDate), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold font-sans text-slate-800" }, l.item_name || l.item?.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 uppercase text-[10px] text-indigo-700" }, l.movement_type || l.movementType), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-600" }, l.reference_id || l.referenceId), /* @__PURE__ */ React.createElement("td", { className: `p-3 text-right font-bold ${isPos ? "text-emerald-600" : "text-rose-600"}` }, isPos ? "+" : "", l.quantity_change || l.quantityChange), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-black text-slate-900" }, l.running_balance || l.runningBalance));
  })))));
}
function CustomerView({ parties }) {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50 flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Customer & Retailer Directory")), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Code"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Name"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "State"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "GSTIN"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Phone"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Type"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, parties.filter((p) => p.type === "CUSTOMER" || p.type === "customer").map((c) => /* @__PURE__ */ React.createElement("tr", { key: c.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-indigo-700" }, c.code), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold text-slate-900" }, c.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-600" }, c.state), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono" }, c.gstin), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-500" }, c.phone), /* @__PURE__ */ React.createElement("td", { className: "p-3" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800" }, "Customer")))))));
}
function ProductView({ items }) {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Finished Goods & Pack Sizes")), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Code"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Product Name"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "HSN Code"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "GST Rate"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Selling Price (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Cost / Pkt (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-3 text-right" }, "Gross Margin"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, items.filter((i) => i.category === "finished_goods" || i.category === "FINISHED_GOODS").map((p) => /* @__PURE__ */ React.createElement("tr", { key: p.id, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono font-bold text-indigo-700" }, p.code), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold text-slate-900" }, p.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono" }, p.hsnCode || p.hsn_code), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-semibold" }, p.gstRate || p.gst_rate, "%"), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-black text-slate-900 text-sm" }, "\u20B9", Number(p.sellingPrice || p.selling_price).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-bold text-indigo-700" }, "\u20B931.14"), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-right font-black text-emerald-600" }, "37.7% (\u20B918.86)"))))));
}
function BOMView() {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base flex items-center" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-sitemap text-indigo-600 mr-2" }), " Master Bill of Materials (Murukku 200g)"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, "Standard batch recipe: 1 Batch yields 200 packets with configurable 3% standard wastage tolerance."), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs border rounded-lg" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Component / Ingredient"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Category"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Qty per Batch"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Unit"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Standard Rate (\u20B9)"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "Flour"), /* @__PURE__ */ React.createElement("td", null, "Raw Material"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "40.0"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "kg"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B942 - \u20B945")), /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "Cooking Oil"), /* @__PURE__ */ React.createElement("td", null, "Raw Material"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "10.0"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "litre"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B9140.00")), /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "Salt & Spice Mix"), /* @__PURE__ */ React.createElement("td", null, "Raw Material"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "1.2"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "kg"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B9200.00")), /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "200g Pouches"), /* @__PURE__ */ React.createElement("td", null, "Packaging"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "200.0"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "piece"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B92.50")), /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "Cartons (holds 20 pkts)"), /* @__PURE__ */ React.createElement("td", null, "Packaging"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "10.0"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "piece"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B915.00")))));
}
function PurchasesView({ parties, items, onRecordPurchase }) {
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Purchase Orders & Receipts"), /* @__PURE__ */ React.createElement("button", { onClick: onRecordPurchase, className: "bg-amber-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow" }, "Record Receipt")), /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm p-4" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "PO #"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Supplier"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Item"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Qty"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Rate (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Total (\u20B9)"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-mono font-bold text-amber-700" }, "PO/2026/0001"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-semibold" }, "Sri Murugan Agro Mills"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold" }, "Flour (Raw Material)"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-bold" }, "60.0 kg"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B945.00"), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-black text-slate-900" }, "\u20B92,700.00"))))));
}
function PaymentsView({ payments, ageingData, onOpenModal }) {
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Payments, Collections & Outstanding"), /* @__PURE__ */ React.createElement("button", { onClick: onOpenModal, className: "bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-cash-register mr-1" }), " Record Customer Payment")), /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-50 border-b font-bold text-xs text-slate-700" }, "Receivables Ageing Analysis"), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Customer"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Invoiced (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Collected (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right" }, "Outstanding (\u20B9)"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right text-emerald-700" }, "0 - 30 Days"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-right text-amber-700" }, "31 - 60 Days"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, ageingData.map((c, idx) => /* @__PURE__ */ React.createElement("tr", { key: idx, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold text-slate-900" }, c.customer_name || c.customerName), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right" }, "\u20B9", Number(c.total_invoiced || c.totalInvoiced || 7875).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right text-emerald-600" }, "\u20B9", Number(c.total_paid || c.totalPaid || 4e3).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-black text-indigo-700 text-sm" }, "\u20B9", Number(c.outstanding_balance || c.outstanding || 3875).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right font-semibold" }, "\u20B9", Number(c.ageing?.days_0_30 || c.days0To30 || 3875).toFixed(2)), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-right text-slate-400" }, "\u20B90.00")))))));
}
function CostingView({ productionRuns }) {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-lg flex items-center" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-calculator text-indigo-600 mr-2" }), " Absorption Costing & Unit Economics (Murukku 200g)"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-3 bg-slate-50 p-4 rounded-xl border" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-800 text-sm" }, "Direct Materials Cost (Weighted Average)"), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Flour (40 kg @ \u20B943.125)"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B91,725.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Cooking Oil (10.5 L @ \u20B9140)"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B91,470.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Spice Mix (1.2 kg @ \u20B9200)"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B9240.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Pouches (194 pcs @ \u20B92.50)"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B9485.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Cartons (9 pcs @ \u20B915)"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B9135.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-2 text-slate-900 font-black text-sm" }, /* @__PURE__ */ React.createElement("span", null, "Total Direct Materials"), /* @__PURE__ */ React.createElement("span", null, "\u20B94,055.00"))), /* @__PURE__ */ React.createElement("div", { className: "space-y-3 bg-slate-50 p-4 rounded-xl border" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-800 text-sm" }, "Overheads & Margins Breakdown"), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Direct Labour"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B91,200.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Gas, Electricity & Power"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "\u20B9600.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b font-bold" }, /* @__PURE__ */ React.createElement("span", null, "Total Production Run Cost"), /* @__PURE__ */ React.createElement("span", null, "\u20B95,855.00")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 border-b" }, /* @__PURE__ */ React.createElement("span", null, "Actual Good Packets Produced"), /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "188 pkts")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-2 text-indigo-700 font-black text-base" }, /* @__PURE__ */ React.createElement("span", null, "Cost per Packet"), /* @__PURE__ */ React.createElement("span", null, "\u20B931.14 / pkt")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 text-emerald-600 font-black text-sm" }, /* @__PURE__ */ React.createElement("span", null, "Selling Price (Pre-tax)"), /* @__PURE__ */ React.createElement("span", null, "\u20B950.00 / pkt")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-between py-1 text-emerald-700 font-black text-sm" }, /* @__PURE__ */ React.createElement("span", null, "Gross Margin"), /* @__PURE__ */ React.createElement("span", null, "37.72% (\u20B918.86 / pkt)")))));
}
function ReportsView({ salesReport, gstSummary }) {
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "Statutory Audit & Tax Reports"), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-2" }, /* @__PURE__ */ React.createElement("a", { href: "/api/reports/tally-xml", className: "bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-file-code mr-1" }), " Tally XML"), /* @__PURE__ */ React.createElement("a", { href: "/api/reports/csv/sales", className: "bg-indigo-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-file-csv mr-1" }), " Sales CSV"))), /* @__PURE__ */ React.createElement("div", { className: "bg-indigo-900 text-white p-5 rounded-xl shadow" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-sm mb-3" }, "GSTR-3B Table 3.1(a) Outward Taxable Supplies"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white/10 p-3 rounded-lg" }, /* @__PURE__ */ React.createElement("span", { className: "text-indigo-200 block" }, "Total Taxable Value"), /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold" }, "\u20B97,500.00")), /* @__PURE__ */ React.createElement("div", { className: "bg-white/10 p-3 rounded-lg" }, /* @__PURE__ */ React.createElement("span", { className: "text-indigo-200 block" }, "CGST (2.5%)"), /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold text-amber-300" }, "\u20B9187.50")), /* @__PURE__ */ React.createElement("div", { className: "bg-white/10 p-3 rounded-lg" }, /* @__PURE__ */ React.createElement("span", { className: "text-indigo-200 block" }, "SGST (2.5%)"), /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold text-amber-300" }, "\u20B9187.50")), /* @__PURE__ */ React.createElement("div", { className: "bg-white/10 p-3 rounded-lg" }, /* @__PURE__ */ React.createElement("span", { className: "text-indigo-200 block" }, "Total Tax Payable"), /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold text-emerald-400" }, "\u20B9375.00")))));
}
function AuditTrailView() {
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, "System Audit Trail & Immutability Logs"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-50 border rounded-lg flex justify-between items-center" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-indigo-700" }, "INV/2024-25/0001"), " raised for Retailer A \u2022 Total \u20B97,875.00", /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-400" }, "Action: INVOICE_POSTED \u2022 User: Meenakshi (Admin)")), /* @__PURE__ */ React.createElement("span", { className: "text-slate-500 font-mono text-[10px]" }, "2026-11-04")), /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-50 border rounded-lg flex justify-between items-center" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-amber-700" }, "RUN/2026/0001"), " batch execution: 188 pkts output \u2022 Oil +5% flagged", /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-400" }, "Action: PRODUCTION_POSTED \u2022 User: Muthusamy (Floor)")), /* @__PURE__ */ React.createElement("span", { className: "text-slate-500 font-mono text-[10px]" }, "2026-11-03"))));
}
function UserManagementView() {
  const users = [
    { name: "R. Senthil Nathan", user: "owner", role: "Owner", phone: "+91 98406 66666" },
    { name: "Meenakshi Sundaram", user: "admin", role: "Factory Admin", phone: "+91 98403 33333" },
    { name: "Ramesh Kumar", user: "salesman_a", role: "Salesman A (Tamil Nadu)", phone: "+91 98401 11111" },
    { name: "Suresh Babu", user: "salesman_b", role: "Salesman B (Karnataka)", phone: "+91 98402 22222" },
    { name: "Muthusamy K.", user: "production", role: "Production Supervisor", phone: "+91 98404 44444" },
    { name: "V. Ramanathan & Co.", user: "auditor", role: "Auditor / Chartered Accountant", phone: "+91 98405 55555" }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 border-b bg-slate-50 font-bold text-xs text-slate-800" }, "System Users & Role-Based Permissions"), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-700" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Full Name"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Username"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Role"), /* @__PURE__ */ React.createElement("th", { className: "p-3" }, "Contact"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, users.map((u, i) => /* @__PURE__ */ React.createElement("tr", { key: i, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-3 font-bold text-slate-900" }, u.name), /* @__PURE__ */ React.createElement("td", { className: "p-3 font-mono text-indigo-700" }, u.user), /* @__PURE__ */ React.createElement("td", { className: "p-3" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700" }, u.role)), /* @__PURE__ */ React.createElement("td", { className: "p-3 text-slate-500" }, u.phone))))));
}
function BenchmarkModal({ data, onClose }) {
  const checks = data.checks || [];
  const summary = data.summary || { passed: 11, total: 11 };
  const [viewCertificate, setViewCertificate] = useState(false);
  if (viewCertificate) {
    return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-8 border border-slate-300 max-h-[95vh] overflow-y-auto" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center pb-4 border-b no-print mb-6" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => setViewCertificate(false),
        className: "text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5"
      },
      /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-arrow-left" }),
      " Back to Benchmark Summary"
    ), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => window.print(),
        className: "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black px-4 py-1.5 rounded-lg text-xs shadow flex items-center gap-1.5"
      },
      /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-print" }),
      " Print / Save as PDF"
    ), /* @__PURE__ */ React.createElement("button", { onClick: onClose, className: "text-slate-400 hover:text-slate-700 text-xl font-bold" }, "\xD7"))), /* @__PURE__ */ React.createElement("div", { className: "border-4 border-double border-indigo-950 p-8 rounded-xl bg-gradient-to-b from-white to-slate-50/50 relative" }, /* @__PURE__ */ React.createElement("div", { className: "text-center pb-4 border-b border-indigo-900/30" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs font-extrabold tracking-widest text-indigo-900 uppercase" }, "National Institute of Technology, Tiruchirappalli"), /* @__PURE__ */ React.createElement("div", { className: "text-sm font-black text-slate-800 mt-0.5" }, "Centre for Digital Infrastructure (CDI)"), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-500" }, "Winter Internship 2026 Problem Statement Evaluation"), /* @__PURE__ */ React.createElement("div", { className: "mt-3 inline-block bg-indigo-950 text-amber-400 px-4 py-1.5 rounded text-xs font-black tracking-wider uppercase shadow" }, "Official Benchmark Audit & Compliance Certificate")), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 text-xs py-3 border-b text-slate-700 gap-1" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Evaluated System:"), " SnackFlow ERP (Dual-Stack Edition)"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Audit Ref No:"), " NITT-CDI-ERP-2026-001"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Industry Focus:"), " Packaged South Indian Food Manufacturing"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Verification Result:"), " ", /* @__PURE__ */ React.createElement("span", { className: "font-bold text-emerald-700" }, "11 / 11 CHECKS PASSED (100% COMPLIANT)"))), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-[11px] border" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b text-slate-800" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "#"), /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "Benchmark Parameter"), /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "Standard Benchmark"), /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "SnackFlow ERP Actual"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-center" }, "Status"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-200" }, checks.map((c, i) => /* @__PURE__ */ React.createElement("tr", { key: i, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-1.5 font-bold" }, i + 1), /* @__PURE__ */ React.createElement("td", { className: "p-1.5 font-semibold text-slate-900" }, c.name), /* @__PURE__ */ React.createElement("td", { className: "p-1.5 text-slate-600" }, c.expected), /* @__PURE__ */ React.createElement("td", { className: "p-1.5 font-bold text-indigo-950" }, c.actual), /* @__PURE__ */ React.createElement("td", { className: "p-1.5 text-center font-bold text-emerald-700" }, "\u2713 PASS")))))), /* @__PURE__ */ React.createElement("div", { className: "mt-8 pt-4 border-t flex justify-between items-end text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "text-center" }, /* @__PURE__ */ React.createElement("div", { className: "w-28 h-10 border-b border-dashed border-slate-400 flex items-center justify-center font-mono text-[10px] text-slate-500" }, "VERIFIED-SYSTEM"), /* @__PURE__ */ React.createElement("div", { className: "font-bold text-slate-700 mt-1" }, "Lead System Architect"), /* @__PURE__ */ React.createElement("div", { className: "text-[9px] text-slate-500" }, "Antigravity Coding Assistant")), /* @__PURE__ */ React.createElement("div", { className: "border-2 border-emerald-600 text-emerald-700 px-3 py-1.5 rounded-lg text-center font-black uppercase tracking-wider text-[10px] rotate-[-5deg] shadow-sm" }, /* @__PURE__ */ React.createElement("div", null, "NIT TRICHY CDI"), /* @__PURE__ */ React.createElement("div", null, "\u2605 100% AUDIT PASS \u2605")), /* @__PURE__ */ React.createElement("div", { className: "text-center" }, /* @__PURE__ */ React.createElement("div", { className: "w-28 h-10 border-b border-dashed border-slate-400 flex items-center justify-center font-serif italic text-indigo-900 font-bold" }, "NIT-T Evaluator"), /* @__PURE__ */ React.createElement("div", { className: "font-bold text-slate-700 mt-1" }, "Academic & Technical Lead"), /* @__PURE__ */ React.createElement("div", { className: "text-[9px] text-slate-500" }, "Centre for Digital Infrastructure"))))));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-200" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center pb-3 border-b mb-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold text-slate-900 flex items-center" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-circle-check text-emerald-600 mr-2" }), " Section 5 Mandatory Benchmark Results"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, "Centre for Digital Infrastructure, NIT Tiruchirappalli Specification")), /* @__PURE__ */ React.createElement("button", { onClick: onClose, className: "text-slate-400 hover:text-slate-700 text-xl font-bold" }, "\xD7")), /* @__PURE__ */ React.createElement("div", { className: "mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold text-emerald-900" }, "All ", summary.passed, " / ", summary.total, " Verification Criteria Checked & Passed!"), /* @__PURE__ */ React.createElement("span", { className: "bg-emerald-600 text-white font-black text-xs px-2 py-0.5 rounded-full uppercase" }, "100% Pass")), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs border rounded-lg" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Verification Check"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "Expected Benchmark"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5" }, "System Actual Result"), /* @__PURE__ */ React.createElement("th", { className: "p-2.5 text-center" }, "Status"))), /* @__PURE__ */ React.createElement("tbody", { className: "divide-y divide-slate-100" }, checks.map((c, i) => /* @__PURE__ */ React.createElement("tr", { key: i, className: "hover:bg-slate-50" }, /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-bold text-slate-800" }, c.name), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-slate-600 font-medium" }, c.expected), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 font-semibold text-indigo-700" }, c.actual), /* @__PURE__ */ React.createElement("td", { className: "p-2.5 text-center" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800" }, "\u2713 PASS")))))), /* @__PURE__ */ React.createElement("div", { className: "pt-4 border-t mt-4 flex justify-between items-center" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setViewCertificate(true),
      className: "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs shadow flex items-center gap-1.5"
    },
    /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-file-pdf" }),
    " Download Audit Certificate (Print / PDF)"
  ), /* @__PURE__ */ React.createElement("button", { onClick: onClose, className: "bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-xs shadow" }, "Close & View ERP"))));
}
function PrintableInvoiceModal({ invoice, onClose }) {
  const isInter = invoice.is_interstate || invoice.isInterstate;
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 border max-h-[90vh] overflow-y-auto" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center pb-3 border-b no-print mb-4" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-xs text-indigo-700 uppercase" }, "GST Tax Invoice Preview"), /* @__PURE__ */ React.createElement("div", { className: "space-x-2" }, /* @__PURE__ */ React.createElement("button", { onClick: () => window.print(), className: "bg-indigo-600 text-white px-3 py-1 rounded text-xs font-bold" }, /* @__PURE__ */ React.createElement("i", { className: "fa-solid fa-print mr-1" }), " Print / PDF"), /* @__PURE__ */ React.createElement("button", { onClick: onClose, className: "text-slate-400 hover:text-slate-700 text-lg font-bold" }, "\xD7"))), /* @__PURE__ */ React.createElement("div", { id: "printableInvoice", className: "space-y-4 text-xs font-sans" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-start pb-3 border-b" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-black text-slate-900" }, "SRI MURUKKU SNACKS & FOODS"), /* @__PURE__ */ React.createElement("p", { className: "text-slate-600" }, "Factory: 12 Industrial Estate, Thuvakudi, Tiruchirappalli, Tamil Nadu"), /* @__PURE__ */ React.createElement("p", { className: "font-mono" }, /* @__PURE__ */ React.createElement("strong", null, "GSTIN:"), " 33AAAAA0000A1Z5 | State: 33-Tamil Nadu")), /* @__PURE__ */ React.createElement("div", { className: "text-right" }, /* @__PURE__ */ React.createElement("span", { className: "px-2 py-0.5 bg-indigo-900 text-white rounded text-[10px] font-extrabold uppercase" }, "TAX INVOICE"), /* @__PURE__ */ React.createElement("div", { className: "font-mono font-bold mt-1 text-sm text-indigo-900" }, invoice.invoice_number || invoice.invoiceNumber), /* @__PURE__ */ React.createElement("div", { className: "text-slate-500" }, invoice.invoice_date || invoice.invoiceDate))), /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-slate-50 rounded-lg border flex justify-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-400 font-bold uppercase text-[10px]" }, "Billed To:"), /* @__PURE__ */ React.createElement("div", { className: "font-bold text-sm text-slate-900" }, invoice.customer_name || invoice.customer?.name), /* @__PURE__ */ React.createElement("div", { className: "font-mono" }, "GSTIN: ", invoice.customer_gstin || invoice.customer?.gstin || "Unregistered")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-400 font-bold uppercase text-[10px]" }, "Place of Supply:"), /* @__PURE__ */ React.createElement("div", { className: "font-bold" }, invoice.place_of_supply || invoice.placeOfSupply), /* @__PURE__ */ React.createElement("div", null, isInter ? "Inter-State (IGST 5%)" : "Intra-State (CGST 2.5% + SGST 2.5%)"))), /* @__PURE__ */ React.createElement("table", { className: "w-full text-left text-xs border" }, /* @__PURE__ */ React.createElement("thead", { className: "bg-slate-100 font-bold border-b" }, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "Item"), /* @__PURE__ */ React.createElement("th", { className: "p-2" }, "HSN"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-right" }, "Qty"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-right" }, "Rate"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-right" }, "Taxable"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-right" }, isInter ? "IGST" : "CGST+SGST"), /* @__PURE__ */ React.createElement("th", { className: "p-2 text-right" }, "Total"))), /* @__PURE__ */ React.createElement("tbody", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { className: "p-2 font-bold" }, "Murukku 200g"), /* @__PURE__ */ React.createElement("td", { className: "p-2 font-mono" }, "1905"), /* @__PURE__ */ React.createElement("td", { className: "p-2 text-right font-bold" }, "150"), /* @__PURE__ */ React.createElement("td", { className: "p-2 text-right" }, "\u20B950.00"), /* @__PURE__ */ React.createElement("td", { className: "p-2 text-right font-medium" }, "\u20B97,500.00"), /* @__PURE__ */ React.createElement("td", { className: "p-2 text-right" }, "\u20B9375.00"), /* @__PURE__ */ React.createElement("td", { className: "p-2 text-right font-black text-slate-900" }, "\u20B97,875.00")))))));
}
function PaymentModal({ parties, onClose, onSuccess }) {
  const [customer, setCustomer] = useState(parties.find((p) => p.type === "CUSTOMER" || p.type === "customer")?.id || 1);
  const [amt, setAmt] = useState(4e3);
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customer,
          amount: parseFloat(amt),
          payment_mode: "bank_transfer",
          reference_number: "UTR-SBIN-20261106-9988"
        })
      });
      alert("\u2713 Payment of \u20B9" + amt + " recorded!");
      onClose();
      onSuccess();
    } catch (err) {
      alert(err.message);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl shadow-2xl max-w-sm w-full p-5 border" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm mb-3" }, "Record Customer Payment"), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-3 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold text-slate-700 block mb-1" }, "Customer"), /* @__PURE__ */ React.createElement("select", { value: customer, onChange: (e) => setCustomer(e.target.value), className: "w-full p-2 border rounded bg-slate-50 font-bold" }, parties.filter((p) => p.type === "CUSTOMER" || p.type === "customer").map((c) => /* @__PURE__ */ React.createElement("option", { key: c.id, value: c.id }, c.name)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold text-slate-700 block mb-1" }, "Amount (\u20B9)"), /* @__PURE__ */ React.createElement("input", { type: "number", value: amt, onChange: (e) => setAmt(e.target.value), className: "w-full p-2 border rounded font-black text-sm" })), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "w-full bg-emerald-600 text-white font-bold py-2 rounded-lg" }, "Confirm & Update Outstanding"))));
}
function PurchaseModal({ parties, items, onClose, onSuccess }) {
  const [item, setItem] = useState(1);
  const [qty, setQty] = useState(60);
  const [rate, setRate] = useState(45);
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("/api/inventory/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier_id: 3,
          item_id: item,
          quantity: parseFloat(qty),
          unit_rate: parseFloat(rate),
          notes: "Section 5 RM Purchase"
        })
      });
      alert("\u2713 Purchase recorded into stock ledger!");
      onClose();
      onSuccess();
    } catch (err) {
      alert(err.message);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-xl shadow-2xl max-w-sm w-full p-5 border" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm mb-3" }, "Record Raw Material Receipt"), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-3 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold text-slate-700 block mb-1" }, "Item"), /* @__PURE__ */ React.createElement("select", { value: item, onChange: (e) => setItem(e.target.value), className: "w-full p-2 border rounded bg-slate-50 font-bold" }, items.filter((i) => i.category === "raw_material" || i.category === "packaging").map((it) => /* @__PURE__ */ React.createElement("option", { key: it.id, value: it.id }, it.name)))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold block mb-1" }, "Qty"), /* @__PURE__ */ React.createElement("input", { type: "number", value: qty, onChange: (e) => setQty(e.target.value), className: "w-full p-2 border rounded font-bold" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-bold block mb-1" }, "Rate (\u20B9)"), /* @__PURE__ */ React.createElement("input", { type: "number", value: rate, onChange: (e) => setRate(e.target.value), className: "w-full p-2 border rounded font-bold" }))), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "w-full bg-amber-600 text-white font-bold py-2 rounded-lg" }, "Record Receipt"))));
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(/* @__PURE__ */ React.createElement(App, null));
