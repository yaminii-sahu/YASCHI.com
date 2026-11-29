/**
 * Vercel Serverless Function Entrypoint for YASCHI.com
 * Exports the Express application without binding to a port.
 */
const app = require('../server.js');

module.exports = app;
