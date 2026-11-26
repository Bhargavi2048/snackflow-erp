const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../snackflow.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let dbInstance = null;
let SQL = null;

async function getDB() {
    if (dbInstance) return dbInstance;

    if (!SQL) {
        SQL = await initSqlJs();
    }

    if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        dbInstance = new SQL.Database(fileBuffer);
    } else {
        dbInstance = new SQL.Database();
        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        dbInstance.run(schema);
        saveDB();
    }

    return dbInstance;
}

function saveDB() {
    if (!dbInstance) return;
    const data = dbInstance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function query(sql, params = []) {
    const db = await getDB();
    const stmt = db.prepare(sql);
    if (params && params.length > 0) {
        stmt.bind(params);
    }
    const results = [];
    while (stmt.step()) {
        results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
}

async function queryOne(sql, params = []) {
    const rows = await query(sql, params);
    return rows.length > 0 ? rows[0] : null;
}

async function run(sql, params = []) {
    const db = await getDB();
    db.run(sql, params);
    saveDB();
    // Return last inserted row id
    const res = db.exec("SELECT last_insert_rowid() AS id;");
    const lastId = (res && res[0] && res[0].values && res[0].values[0]) ? res[0].values[0][0] : null;
    return { lastId };
}

async function execRaw(sql) {
    const db = await getDB();
    db.run(sql);
    saveDB();
}

async function resetDB() {
    if (!SQL) {
        SQL = await initSqlJs();
    }
    if (dbInstance) {
        dbInstance.close();
        dbInstance = null;
    }
    if (fs.existsSync(DB_PATH)) {
        fs.unlinkSync(DB_PATH);
    }
    dbInstance = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    dbInstance.run(schema);
    saveDB();
    return dbInstance;
}

module.exports = {
    getDB,
    saveDB,
    query,
    queryOne,
    run,
    execRaw,
    resetDB,
    DB_PATH
};
