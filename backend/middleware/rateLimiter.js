const rateLimit = require('express-rate-limit');

/**
 * Standard API rate limiter (300 requests per 15 min per IP)
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many requests from this IP, please try again after 15 minutes.'
    }
});

/**
 * Strict auth rate limiter (20 requests per 15 min per IP for login/register)
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many login attempts. Please try again after 15 minutes.'
    }
});

module.exports = {
    apiLimiter,
    authLimiter
};
