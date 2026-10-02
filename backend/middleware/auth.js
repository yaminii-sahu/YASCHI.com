const { verifyToken } = require('../utils/crypto');
const { db } = require('../db/database');
const { AppError } = require('../utils/apiResponse');

/**
 * Mandatory authentication middleware
 */
function authenticate(req, res, next) {
    try {
        let token = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if (req.headers['x-auth-token']) {
            token = req.headers['x-auth-token'];
        }

        if (!token) {
            return next(new AppError('Authentication required. Please log in.', 401));
        }

        const decoded = verifyToken(token);
        if (!decoded || !decoded.id) {
            return next(new AppError('Invalid or expired authentication token.', 401));
        }

        // Fetch user from DB
        const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(decoded.id);
        if (!user) {
            return next(new AppError('User belonging to this token no longer exists.', 401));
        }

        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
}

/**
 * Optional authentication middleware (for cart/wishlist sync where guest can become user)
 */
function optionalAuth(req, res, next) {
    try {
        let token = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if (req.headers['x-auth-token']) {
            token = req.headers['x-auth-token'];
        }

        if (token) {
            const decoded = verifyToken(token);
            if (decoded && decoded.id) {
                const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(decoded.id);
                if (user) {
                    req.user = user;
                }
            }
        }
        next();
    } catch (err) {
        next();
    }
}

/**
 * Role-based authorization middleware
 */
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Authentication required.', 401));
        }
        if (!roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action.', 403));
        }
        next();
    };
}

module.exports = {
    authenticate,
    optionalAuth,
    requireRole
};
