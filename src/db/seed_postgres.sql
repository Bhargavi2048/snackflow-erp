-- ============================================================================
-- SnackFlow ERP - PostgreSQL Master Data Seeder
-- Section 5 Benchmark Data (Centre for Digital Infrastructure, NIT-T)
-- ============================================================================

-- 1. Users
INSERT INTO users (username, password, full_name, role, phone) VALUES
('owner', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'R. Senthil Nathan (Managing Director)', 'ROLE_OWNER', '+91 98406 66666'),
('admin', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'Meenakshi Sundaram (Factory Admin)', 'ROLE_ADMIN', '+91 98403 33333'),
('salesman_a', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'Ramesh Kumar (Salesman A)', 'ROLE_SALESMAN', '+91 98401 11111'),
('salesman_b', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'Suresh Babu (Salesman B)', 'ROLE_SALESMAN', '+91 98402 22222'),
('production', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'Muthusamy K. (Floor Supervisor)', 'ROLE_PRODUCTION', '+91 98404 44444'),
('auditor', '$2a$10$wE16L.V7b233l2U8dE2qvefK6qP2y8p0qUq5K2mB7lB7lB7lB7lB7', 'V. Ramanathan & Co. (Chartered Accountant)', 'ROLE_AUDITOR', '+91 98405 55555')
ON CONFLICT (username) DO NOTHING;

-- 2. Items
INSERT INTO items (id, code, name, category, unit, hsn_code, gst_rate, selling_price, reorder_level) VALUES
(1, 'RM-FLOUR', 'Flour (Raw Material)', 'RAW_MATERIAL', 'KG', '1101', 5.00, 0.00, 50.00),
(2, 'RM-OIL', 'Cooking Oil (Raw Material)', 'RAW_MATERIAL', 'LITRE', '1507', 5.00, 0.00, 15.00),
(3, 'RM-SPICE', 'Salt and Spice Mix (Raw Material)', 'RAW_MATERIAL', 'KG', '0910', 5.00, 0.00, 3.00),
(4, 'PK-POUCH-200G', '200g Pouch (Packaging)', 'PACKAGING', 'PIECE', '3923', 18.00, 0.00, 200.00),
(5, 'PK-CARTON-20', 'Carton (holds 20 pkts) (Packaging)', 'PACKAGING', 'PIECE', '4819', 12.00, 0.00, 10.00),
(6, 'FG-MURUKKU-200G', 'Murukku 200g (Finished Goods)', 'FINISHED_GOODS', 'PACKET', '1905', 5.00, 50.00, 100.00)
ON CONFLICT (code) DO NOTHING;

-- 3. Parties
INSERT INTO parties (id, code, name, type, gstin, state, state_code, address, phone) VALUES
(1, 'CUST-RET-A', 'Retailer A', 'CUSTOMER', '33AABCR1234A1Z1', 'Tamil Nadu', '33', '14 Bazaar Street, Tiruchirappalli, Tamil Nadu', '+91 94431 12345'),
(2, 'CUST-DIST-B', 'Distributor B', 'CUSTOMER', '29AABCD5678B1Z2', 'Karnataka', '29', '88 Commercial Street, Bengaluru, Karnataka', '+91 98860 67890'),
(3, 'SUPP-MURUGAN', 'Sri Murugan Agro Mills', 'SUPPLIER', '33AAACM9876K1Z9', 'Tamil Nadu', '33', '45 Mill Road, Dindigul, Tamil Nadu', '+91 94422 98765')
ON CONFLICT (code) DO NOTHING;

-- 4. BOM
INSERT INTO bom_recipes (id, product_id, name, batch_size, expected_yield_packets, standard_tolerance_pct, notes) VALUES
(1, 6, 'Murukku 200g Standard Batch (200 pkts)', 1.00, 200, 3.00, 'Standard 1 batch yield = 200 packets')
ON CONFLICT DO NOTHING;

INSERT INTO bom_items (recipe_id, item_id, standard_quantity, unit) VALUES
(1, 1, 40.0000, 'KG'),
(1, 2, 10.0000, 'LITRE'),
(1, 3, 1.2000, 'KG'),
(1, 4, 200.0000, 'PIECE'),
(1, 5, 10.0000, 'PIECE')
ON CONFLICT DO NOTHING;

-- 5. Opening Stock in Stock Ledger
INSERT INTO stock_ledger (transaction_date, item_id, movement_type, reference_type, reference_id, quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date) VALUES
('2026-11-01', 1, 'OPENING', 'OPENING', 'OPENING-2026-11', 100.0000, 100.0000, 42.0000, 4200.00, 'BATCH-OP-01', '2027-05-01'),
('2026-11-01', 2, 'OPENING', 'OPENING', 'OPENING-2026-11', 30.0000, 30.0000, 140.0000, 4200.00, 'BATCH-OP-01', '2027-05-01'),
('2026-11-01', 3, 'OPENING', 'OPENING', 'OPENING-2026-11', 5.0000, 5.0000, 200.0000, 1000.00, 'BATCH-OP-01', '2027-05-01'),
('2026-11-01', 4, 'OPENING', 'OPENING', 'OPENING-2026-11', 500.0000, 500.0000, 2.5000, 1250.00, 'BATCH-OP-01', '2027-05-01'),
('2026-11-01', 5, 'OPENING', 'OPENING', 'OPENING-2026-11', 30.0000, 30.0000, 15.0000, 450.00, 'BATCH-OP-01', '2027-05-01'),
('2026-11-01', 6, 'OPENING', 'OPENING', 'OPENING-2026-11', 50.0000, 50.0000, 30.0000, 1500.00, 'BATCH-OP-01', '2027-05-01');
