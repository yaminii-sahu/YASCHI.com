const path = require('path');
require('dotenv').config();

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const isProduction = process.env.NODE_ENV === 'production';

// Warn clearly if production secrets are not configured in Vercel Environment Variables
if (isProduction) {
    if (!process.env.JWT_SECRET && !process.env.AUTH_SECRET) {
        console.warn('[Config Warning] Missing JWT_SECRET / AUTH_SECRET environment variable. Using fallback secret (configure in Vercel -> Settings -> Environment Variables).');
    }
    if (!process.env.ADMIN_DEFAULT_PASSWORD) {
        console.warn('[Config Warning] Missing ADMIN_DEFAULT_PASSWORD environment variable. Using fallback password.');
    }
}

module.exports = {
    env: process.env.NODE_ENV || 'development',
    isProduction,
    isServerless,
    port: parseInt(process.env.PORT, 10) || 3000,
    apiUrl: process.env.API_URL || 'http://localhost:3000/api',
    frontendUrl: process.env.STORE_FRONT_URL || 'http://localhost:3000',

    // Database (use writable /tmp on read-only Vercel serverless filesystem)
    dbPath: process.env.DATABASE_PATH || (isServerless ? '/tmp/yaschi.sqlite' : path.join(__dirname, '../../yaschi.sqlite')),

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
