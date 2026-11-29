/**
 * YASCHI.com — Production E-Commerce Server
 * Core Express Application Entrypoint
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Configuration & DB initialization
const config = require('./backend/config');
require('./db.js'); // Ensure schema and seeds are loaded

// Routes & Middlewares
const apiRoutes = require('./backend/routes');
const { apiLimiter } = require('./backend/middleware/rateLimiter');
const { errorHandler } = require('./backend/middleware/errorHandler');

const app = express();

// Trust Vercel / reverse proxy headers (required for express-rate-limit behind X-Forwarded-For)
app.set('trust proxy', 1);

// ============================================================================
// 1. SECURITY & UTILITY MIDDLEWARES
// ============================================================================

// Security HTTP Headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

// CORS Configuration
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, or same-origin)
        callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id', 'x-auth-token']
}));

// Request Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static Frontend Asset Serving
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================================================
// 2. API ENDPOINTS
// ============================================================================

// Rate-limited API routes
app.use('/api', apiLimiter, apiRoutes);

// ============================================================================
// 3. 404 HANDLERS & ERROR HANDLING
// ============================================================================

// Handle undefined /api routes
app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
        return res.status(404).json({
            success: false,
            error: 'API endpoint not found',
            message: `Route ${req.method} ${req.originalUrl} does not exist.`
        });
    }
    next();
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// ============================================================================
// 4. SERVER INITIALIZATION
// ============================================================================

if (require.main === module) {
    app.listen(config.port, () => {
        console.log(`\n🌸 Yaschi E-Commerce Server running on http://localhost:${config.port}`);
        console.log(`✨ Mode: ${config.env}`);
        console.log(`📦 Database: SQLite (${config.dbPath})`);
        console.log(`🚀 API Endpoints live at http://localhost:${config.port}/api\n`);
    });
}

module.exports = app;
