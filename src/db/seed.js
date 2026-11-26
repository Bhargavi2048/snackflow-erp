const { resetDB, run, query, saveDB } = require('./database');

async function seedMasterData() {
    console.log('--- Initializing and Seeding Master Data for Order-to-Audit ERP ---');
    await resetDB();

    // 1. Users
    const users = [
        { username: 'salesman_a', password: 'password123', full_name: 'Ramesh Kumar (Salesman A)', role: 'salesman', phone: '+91 98401 11111' },
        { username: 'salesman_b', password: 'password123', full_name: 'Suresh Babu (Salesman B)', role: 'salesman', phone: '+91 98402 22222' },
        { username: 'admin', password: 'password123', full_name: 'Meenakshi Sundaram (Factory Admin)', role: 'admin', phone: '+91 98403 33333' },
        { username: 'production', password: 'password123', full_name: 'Muthusamy K. (Floor Supervisor)', role: 'production', phone: '+91 98404 44444' },
        { username: 'auditor', password: 'password123', full_name: 'V. Ramanathan & Co. (Chartered Accountant)', role: 'auditor', phone: '+91 98405 55555' },
        { username: 'owner', password: 'password123', full_name: 'R. Senthil Nathan (Managing Director)', role: 'owner', phone: '+91 98406 66666' }
    ];

    for (const u of users) {
        await run(`INSERT INTO users (username, password, full_name, role, phone) VALUES (?, ?, ?, ?, ?);`,
            [u.username, u.password, u.full_name, u.role, u.phone]);
    }

    // 2. Items Master
    const items = [
        { code: 'RM-FLOUR', name: 'Flour (Raw Material)', category: 'raw_material', unit: 'kg', hsn_code: '1101', gst_rate: 5.0, selling_price: 0, reorder_level: 50 },
        { code: 'RM-OIL', name: 'Cooking Oil (Raw Material)', category: 'raw_material', unit: 'litre', hsn_code: '1507', gst_rate: 5.0, selling_price: 0, reorder_level: 15 },
        { code: 'RM-SPICE', name: 'Salt and Spice Mix (Raw Material)', category: 'raw_material', unit: 'kg', hsn_code: '0910', gst_rate: 5.0, selling_price: 0, reorder_level: 3 },
        { code: 'PK-POUCH-200G', name: '200g Pouch (Packaging)', category: 'packaging', unit: 'piece', hsn_code: '3923', gst_rate: 18.0, selling_price: 0, reorder_level: 200 },
        { code: 'PK-CARTON-20', name: 'Carton (holds 20 pkts) (Packaging)', category: 'packaging', unit: 'piece', hsn_code: '4819', gst_rate: 12.0, selling_price: 0, reorder_level: 10 },
        { code: 'FG-MURUKKU-200G', name: 'Murukku 200g (Finished Goods)', category: 'finished_goods', unit: 'packet', hsn_code: '1905', gst_rate: 5.0, selling_price: 50.0, reorder_level: 100 }
    ];

    const itemIdMap = {};
    for (const it of items) {
        const { lastId } = await run(
            `INSERT INTO items (code, name, category, unit, hsn_code, gst_rate, selling_price, reorder_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [it.code, it.name, it.category, it.unit, it.hsn_code, it.gst_rate, it.selling_price, it.reorder_level]
        );
        itemIdMap[it.code] = lastId;
    }

    // 3. BOM Recipe for Murukku 200g: 1 Batch = 200 packets
    const { lastId: recipeId } = await run(
        `INSERT INTO bom_recipes (product_id, name, batch_size, expected_yield_packets, notes) VALUES (?, ?, ?, ?, ?);`,
        [itemIdMap['FG-MURUKKU-200G'], 'Murukku 200g Standard Batch (200 pkts)', 1.0, 200, 'Standard batch recipe for 200 packets of 200g Murukku']
    );

    const bomLines = [
        { code: 'RM-FLOUR', qty: 40.0, unit: 'kg' },
        { code: 'RM-OIL', qty: 10.0, unit: 'litre' },
        { code: 'RM-SPICE', qty: 1.2, unit: 'kg' },
        { code: 'PK-POUCH-200G', qty: 200.0, unit: 'piece' },
        { code: 'PK-CARTON-20', qty: 10.0, unit: 'piece' }
    ];

    for (const bl of bomLines) {
        await run(
            `INSERT INTO bom_items (recipe_id, item_id, standard_quantity, unit) VALUES (?, ?, ?, ?);`,
            [recipeId, itemIdMap[bl.code], bl.qty, bl.unit]
        );
    }

    // 4. Parties Master (Customers & Suppliers)
    // Factory location: Tamil Nadu (33AAAAA0000A1Z5)
    const parties = [
        { code: 'CUST-RET-A', name: 'Retailer A', type: 'customer', gstin: '33AABCR1234A1Z1', state: 'Tamil Nadu', state_code: '33', address: '14 Bazaar Street, Tiruchirappalli, Tamil Nadu', phone: '+91 94431 12345' },
        { code: 'CUST-DIST-B', name: 'Distributor B', type: 'customer', gstin: '29AABCD5678B1Z2', state: 'Karnataka', state_code: '29', address: '88 Commercial Street, Bengaluru, Karnataka', phone: '+91 98860 67890' },
        { code: 'SUPP-MURUGAN', name: 'Sri Murugan Agro Mills', type: 'supplier', gstin: '33AAACM9876K1Z9', state: 'Tamil Nadu', state_code: '33', address: '45 Mill Road, Dindigul, Tamil Nadu', phone: '+91 94422 98765' }
    ];

    for (const p of parties) {
        await run(
            `INSERT INTO parties (code, name, type, gstin, state, state_code, address, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [p.code, p.name, p.type, p.gstin, p.state, p.state_code, p.address, p.phone]
        );
    }

    // 5. Opening Stock Entries in Stock Ledger
    // Opening stock per Section 5:
    // - Flour: 100 kg (@ ₹42)
    // - Oil: 30 L (@ ₹140)
    // - Spice mix: 5 kg (@ ₹200)
    // - Pouches: 500 pcs (@ ₹2.50)
    // - Cartons: 30 pcs (@ ₹15)
    // - Finished Murukku 200g: 50 packets (@ ₹50)
    const openingStock = [
        { code: 'RM-FLOUR', qty: 100.0, rate: 42.0 },
        { code: 'RM-OIL', qty: 30.0, rate: 140.0 },
        { code: 'RM-SPICE', qty: 5.0, rate: 200.0 },
        { code: 'PK-POUCH-200G', qty: 500.0, rate: 2.50 },
        { code: 'PK-CARTON-20', qty: 30.0, rate: 15.0 },
        { code: 'FG-MURUKKU-200G', qty: 50.0, rate: 30.0 } // Estimated initial inventory cost for finished goods
    ];

    const todayStr = '2026-11-01'; // Beginning of month
    for (const os of openingStock) {
        const itemId = itemIdMap[os.code];
        const totalVal = Number((os.qty * os.rate).toFixed(2));
        await run(
            `INSERT INTO stock_ledger (transaction_date, item_id, movement_type, reference_type, reference_id, quantity_change, running_balance, unit_rate, total_value, batch_number, expiry_date, created_at)
             VALUES (?, ?, 'opening', 'opening', 'OPENING-2026-11', ?, ?, ?, ?, 'BATCH-OP-01', '2027-05-01', datetime('now'));`,
            [todayStr, itemId, os.qty, os.qty, os.rate, totalVal]
        );
    }

    saveDB();
    console.log('✓ Master data successfully seeded!');
}

if (require.main === module) {
    seedMasterData().then(() => {
        process.exit(0);
    }).catch(err => {
        console.error('Failed to seed master data:', err);
        process.exit(1);
    });
}

module.exports = { seedMasterData };
