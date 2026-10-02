const path = require('path');
require('dotenv').config();

module.exports = {
    env: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    port: parseInt(process.env.PORT, 10) || 3000,
    apiUrl: process.env.API_URL || 'http://localhost:3000/api',
    frontendUrl: process.env.STORE_FRONT_URL || 'http://localhost:3000',

    // Database
    dbPath: process.env.DATABASE_PATH || path.join(__dirname, '../../yaschi.sqlite'),

    // Security & Auth
    jwtSecret: process.env.JWT_SECRET || process.env.AUTH_SECRET || 'yaschi-couture-super-secret-jwt-key-2026',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    adminDefaultPassword: process.env.ADMIN_DEFAULT_PASSWORD || 'yaschi123',

    // CMS & Integrations
    cmsUrl: process.env.CMS_URL || 'http://localhost:3000/admin',
    cmsApiKey: process.env.CMS_API_KEY || '',

    // E-Commerce Rules
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    minGiftCardAmount: 500
};
