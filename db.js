/**
 * YASCHI.com — Database Module
 * Initializes relational schema, indexes, and initial seeds using node:sqlite.
 */

const { db, prepare, exec } = require('./backend/db/database');
const { initSchema } = require('./backend/db/schema');
const { runSeeds } = require('./backend/db/seeds');
const { hashPassword, verifyPassword } = require('./backend/utils/crypto');

// Initialize database schema and auto-seed initial data
initSchema();
runSeeds();

module.exports = {
    db,
    prepare,
    exec,
    hashPassword,
    verifyPassword
};
