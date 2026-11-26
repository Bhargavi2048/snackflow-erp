-- ============================================================================
-- SnackFlow ERP - PostgreSQL Enterprise Schema
-- Centre for Digital Infrastructure, NIT Tiruchirappalli
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parties (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(30) NOT NULL,
    gstin VARCHAR(20),
    state VARCHAR(100) NOT NULL DEFAULT 'Tamil Nadu',
    state_code VARCHAR(10) NOT NULL DEFAULT '33',
    address TEXT,
    phone VARCHAR(30),
    credit_limit NUMERIC(14,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    unit VARCHAR(30) NOT NULL,
    hsn_code VARCHAR(20) NOT NULL,
    gst_rate NUMERIC(5,2) NOT NULL DEFAULT 5.00,
    selling_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    reorder_level NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bom_recipes (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES items(id),
    name VARCHAR(150) NOT NULL,
    batch_size NUMERIC(10,2) NOT NULL DEFAULT 1.00,
    expected_yield_packets INT NOT NULL,
    standard_tolerance_pct NUMERIC(5,2) DEFAULT 3.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bom_items (
    id BIGSERIAL PRIMARY KEY,
    recipe_id BIGINT NOT NULL REFERENCES bom_recipes(id) ON DELETE CASCADE,
    item_id BIGINT NOT NULL REFERENCES items(id),
    standard_quantity NUMERIC(12,4) NOT NULL,
    unit VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    salesman_id BIGINT REFERENCES users(id),
    customer_id BIGINT NOT NULL REFERENCES parties(id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    total_amount NUMERIC(14,2) DEFAULT 0.00,
    notes TEXT,
    offline_synced BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_id BIGINT NOT NULL REFERENCES items(id),
    quantity INT NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    line_total NUMERIC(14,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
    id BIGSERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    financial_year VARCHAR(20) NOT NULL DEFAULT '2024-25',
    order_id BIGINT REFERENCES orders(id),
    customer_id BIGINT NOT NULL REFERENCES parties(id),
    invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
    place_of_supply VARCHAR(100) NOT NULL,
    is_interstate BOOLEAN NOT NULL DEFAULT FALSE,
    taxable_amount NUMERIC(14,2) NOT NULL,
    cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(14,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'POSTED',
    cancellation_reason TEXT,
    credit_note_ref VARCHAR(50),
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    item_id BIGINT NOT NULL REFERENCES items(id),
    hsn_code VARCHAR(20) NOT NULL,
    quantity INT NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    taxable_value NUMERIC(14,2) NOT NULL,
    gst_rate NUMERIC(5,2) NOT NULL,
    cgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    sgst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    igst_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    line_total NUMERIC(14,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS production_runs (
    id BIGSERIAL PRIMARY KEY,
    run_number VARCHAR(50) UNIQUE NOT NULL,
    recipe_id BIGINT NOT NULL REFERENCES bom_recipes(id),
    product_id BIGINT NOT NULL REFERENCES items(id),
    run_date DATE NOT NULL DEFAULT CURRENT_DATE,
    batch_size NUMERIC(10,2) NOT NULL DEFAULT 1.00,
    expected_yield INT NOT NULL,
    actual_good_packets INT NOT NULL,
    damaged_pouches INT DEFAULT 0,
    cartons_used INT DEFAULT 0,
    yield_variance_pct NUMERIC(6,2) NOT NULL,
    material_cost NUMERIC(14,2) DEFAULT 0.00,
    labour_cost NUMERIC(14,2) DEFAULT 0.00,
    overhead_cost NUMERIC(14,2) DEFAULT 0.00,
    total_run_cost NUMERIC(14,2) DEFAULT 0.00,
    cost_per_packet NUMERIC(12,2) DEFAULT 0.00,
    batch_number VARCHAR(50),
    expiry_date DATE,
    notes TEXT,
    supervisor_id BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS production_materials (
    id BIGSERIAL PRIMARY KEY,
    run_id BIGINT NOT NULL REFERENCES production_runs(id) ON DELETE CASCADE,
    item_id BIGINT NOT NULL REFERENCES items(id),
    planned_quantity NUMERIC(12,4) NOT NULL,
    actual_quantity NUMERIC(12,4) NOT NULL,
    unit VARCHAR(30) NOT NULL,
    unit_rate NUMERIC(12,4) NOT NULL,
    total_cost NUMERIC(14,2) NOT NULL,
    variance_pct NUMERIC(6,2) NOT NULL,
    is_flagged BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS stock_ledger (
    id BIGSERIAL PRIMARY KEY,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    item_id BIGINT NOT NULL REFERENCES items(id),
    movement_type VARCHAR(50) NOT NULL,
    reference_type VARCHAR(50) NOT NULL,
    reference_id VARCHAR(100) NOT NULL,
    quantity_change NUMERIC(12,4) NOT NULL,
    running_balance NUMERIC(12,4) NOT NULL,
    unit_rate NUMERIC(12,4) DEFAULT 0.0000,
    total_value NUMERIC(14,2) DEFAULT 0.00,
    batch_number VARCHAR(50),
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchases (
    id BIGSERIAL PRIMARY KEY,
    purchase_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id BIGINT NOT NULL REFERENCES parties(id),
    item_id BIGINT NOT NULL REFERENCES items(id),
    purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
    quantity NUMERIC(12,4) NOT NULL,
    unit_rate NUMERIC(12,4) NOT NULL,
    total_amount NUMERIC(14,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    payment_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id BIGINT NOT NULL REFERENCES parties(id),
    invoice_id BIGINT REFERENCES invoices(id),
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    amount NUMERIC(14,2) NOT NULL,
    payment_mode VARCHAR(50) NOT NULL DEFAULT 'bank_transfer',
    reference_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    performed_by VARCHAR(100) NOT NULL,
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stock_ledger_item ON stock_ledger(item_id);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_date ON stock_ledger(transaction_date);
