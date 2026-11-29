const { DatabaseSync } = require('node:sqlite');
const config = require('../config');

// Reuse cached SQLite instance across warm serverless invocations
let db = global.__yaschiDb;

if (!db) {
    try {
        db = new DatabaseSync(config.dbPath);
        if (config.isServerless) {
            db.exec('PRAGMA journal_mode = DELETE;');
        } else {
            db.exec('PRAGMA journal_mode = WAL;');
        }
    } catch (err) {
        console.warn(`[DB Warning] Failed to open SQLite at ${config.dbPath} (${err.message}). Falling back to :memory:.`);
        db = new DatabaseSync(':memory:');
    }

    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA synchronous = NORMAL;');
    global.__yaschiDb = db;
}

module.exports = {
    db,
    prepare: (sql) => db.prepare(sql),
    exec: (sql) => db.exec(sql)
};
