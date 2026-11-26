-- ============================================================================
-- Order-to-Audit ERP Database Schema
-- Center for Digital Infrastructure, NIT Tiruchirappalli
-- Client: Packaged Food Manufacturer (Packaged Snacks)
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('salesman', 'admin', 'production', 'auditor', 'owner')),
    phone TEXT
);

CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('raw_material', 'packaging', 'finished_goods', 'work_in_progress')),
    unit TEXT NOT NULL CHECK (unit IN ('kg', 'litre', 'piece', 'packet', 'carton')),
    hsn_code TEXT NOT NULL,
    gst_rate REAL NOT NULL DEFAULT 5.0,
    selling_price REAL NOT NULL DEFAULT 0.0,
    reorder_level REAL NOT NULL DEFAULT 0.0
);

CREATE TABLE IF NOT EXISTS bom_recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES items(id),
    name TEXT NOT NULL,
    batch_size REAL NOT NULL DEFAULT 1.0,
    expected_yield_packets INTEGER NOT NULL,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS bom_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL REFERENCES bom_recipes(id),
    item_id INTEGER NOT NULL REFERENCES items(id),
    standard_quantity REAL NOT NULL,
    unit TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS parties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('customer', 'supplier')),
    gstin TEXT,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    state_code TEXT NOT NULL DEFAULT '33',
    address TEXT,
    phone TEXT
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE NOT NULL,
    salesman_id INTEGER REFERENCES users(id),
    customer_id INTEGER NOT NULL REFERENCES parties(id),
    order_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected', 'invoiced', 'dispatched', 'cancelled')),
    notes TEXT,
    offline_synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    item_id INTEGER NOT NULL REFERENCES items(id),
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    line_total REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_number TEXT UNIQUE NOT NULL,
    financial_year TEXT NOT NULL DEFAULT '2024-25',
    order_id INTEGER REFERENCES orders(id),
    customer_id INTEGER NOT NULL REFERENCES parties(id),
    invoice_date TEXT NOT NULL,
    place_of_supply TEXT NOT NULL,
    is_interstate INTEGER NOT NULL DEFAULT 0,
    taxable_amount REAL NOT NULL,
    cgst_amount REAL NOT NULL DEFAULT 0,
    sgst_amount REAL NOT NULL DEFAULT 0,
    igst_amount REAL NOT NULL DEFAULT 0,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'posted' CHECK (status IN ('posted', 'cancelled')),
    cancellation_reason TEXT,
    credit_note_ref TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id),
    item_id INTEGER NOT NULL REFERENCES items(id),
    hsn_code TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    taxable_value REAL NOT NULL,
    gst_rate REAL NOT NULL,
    cgst_amount REAL NOT NULL,
    sgst_amount REAL NOT NULL,
    igst_amount REAL NOT NULL,
    line_total REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS production_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_number TEXT UNIQUE NOT NULL,
    recipe_id INTEGER NOT NULL REFERENCES bom_recipes(id),
    product_id INTEGER NOT NULL REFERENCES items(id),
    run_date TEXT NOT NULL,
    batch_size REAL NOT NULL DEFAULT 1.0,
    expected_yield INTEGER NOT NULL,
    actual_good_packets INTEGER NOT NULL,
    damaged_pouches INTEGER NOT NULL DEFAULT 0,
    cartons_used INTEGER NOT NULL DEFAULT 0,
    yield_variance_pct REAL NOT NULL,
    material_cost REAL NOT NULL DEFAULT 0,
    labour_cost REAL NOT NULL DEFAULT 0,
    overhead_cost REAL NOT NULL DEFAULT 0,
    total_run_cost REAL NOT NULL DEFAULT 0,
    cost_per_packet REAL NOT NULL DEFAULT 0,
    costing_method TEXT NOT NULL DEFAULT 'weighted_average',
    supervisor_id INTEGER REFERENCES users(id),
    batch_number TEXT,
    expiry_date TEXT,
    notes TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS production_run_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id INTEGER NOT NULL REFERENCES production_runs(id),
    item_id INTEGER NOT NULL REFERENCES items(id),
    planned_quantity REAL NOT NULL,
    actual_quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    unit_rate REAL NOT NULL,
    total_cost REAL NOT NULL,
    variance_pct REAL NOT NULL,
    is_flagged INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stock_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_date TEXT NOT NULL,
    item_id INTEGER NOT NULL REFERENCES items(id),
    movement_type TEXT NOT NULL CHECK (movement_type IN ('opening', 'purchase', 'production_issue', 'production_receipt', 'sales_dispatch', 'adjustment')),
    reference_type TEXT NOT NULL CHECK (reference_type IN ('opening', 'purchase', 'production_run', 'invoice', 'adjustment')),
    reference_id TEXT NOT NULL,
    quantity_change REAL NOT NULL,
    running_balance REAL NOT NULL,
    unit_rate REAL NOT NULL DEFAULT 0,
    total_value REAL NOT NULL DEFAULT 0,
    batch_number TEXT,
    expiry_date TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_number TEXT UNIQUE NOT NULL,
    supplier_id INTEGER NOT NULL REFERENCES parties(id),
    purchase_date TEXT NOT NULL,
    item_id INTEGER NOT NULL REFERENCES items(id),
    quantity REAL NOT NULL,
    unit_rate REAL NOT NULL,
    total_amount REAL NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_number TEXT UNIQUE NOT NULL,
    customer_id INTEGER NOT NULL REFERENCES parties(id),
    invoice_id INTEGER REFERENCES invoices(id),
    payment_date TEXT NOT NULL,
    amount REAL NOT NULL,
    payment_mode TEXT NOT NULL DEFAULT 'bank_transfer',
    reference_number TEXT,
    notes TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    details TEXT,
    created_at TEXT NOT NULL
);

-- Indices for rapid querying and reporting
CREATE INDEX IF NOT EXISTS idx_stock_ledger_item ON stock_ledger(item_id);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_date ON stock_ledger(transaction_date);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
