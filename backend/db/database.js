const { DatabaseSync } = require('node:sqlite');
const config = require('../config');

// Initialize SQLite database instance
const db = new DatabaseSync(config.dbPath);

// Enable WAL mode & foreign keys for high performance and integrity
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA synchronous = NORMAL;');

module.exports = {
    db,
    prepare: (sql) => db.prepare(sql),
    exec: (sql) => db.exec(sql)
};
