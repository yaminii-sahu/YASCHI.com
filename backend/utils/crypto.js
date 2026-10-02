const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Secure password hashing using Node's crypto.scrypt
 */
function hashPassword(password) {
    if (!password || typeof password !== 'string') {
        throw new Error('Password must be a valid string');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

/**
 * Timing-safe password verification
 */
function verifyPassword(password, storedHash) {
    if (!password || !storedHash || !storedHash.includes(':')) {
        return false;
    }
    try {
        const [salt, key] = storedHash.split(':');
        const hash = crypto.scryptSync(password, salt, 64).toString('hex');
        return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(hash, 'hex'));
    } catch (e) {
        return false;
    }
}

/**
 * Generate signed JWT token
 */
function generateToken(payload, expiresIn = config.jwtExpiresIn) {
    return jwt.sign(payload, config.jwtSecret, { expiresIn });
}

/**
 * Verify JWT token
 */
function verifyToken(token) {
    try {
        return jwt.verify(token, config.jwtSecret);
    } catch (err) {
        return null;
    }
}

/**
 * Generate random identifier (e.g. order ID, gift card code)
 */
function generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

function generateGiftCardCode() {
    const part1 = crypto.randomBytes(3).toString('hex').toUpperCase();
    const part2 = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `YASCHI-${part1}-${part2}`;
}

module.exports = {
    hashPassword,
    verifyPassword,
    generateToken,
    verifyToken,
    generateId,
    generateGiftCardCode
};
