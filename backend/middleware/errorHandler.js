const config = require('../config');

/**
 * Global Express Error Handling Middleware
 */
function errorHandler(err, req, res, next) {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Handle SQLite specific errors
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
        statusCode = 409;
        if (err.message.includes('users.email')) {
            message = 'An account with this email address already exists.';
        } else if (err.message.includes('gift_cards.code')) {
            message = 'A gift card with this code already exists.';
        } else {
            message = 'A record with these unique details already exists.';
        }
    } else if (err.message && err.message.includes('FOREIGN KEY constraint failed')) {
        statusCode = 400;
        message = 'Invalid reference: related item does not exist.';
    }

    // JSON syntax error in request body
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        statusCode = 400;
        message = 'Malformed JSON request body.';
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid authentication token.';
    } else if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Authentication token expired. Please log in again.';
    }

    const response = {
        success: false,
        error: message,
        message
    };

    if (err.details) {
        response.details = err.details;
    }

    // Expose stack trace only in development
    if (!config.isProduction && statusCode === 500) {
        response.stack = err.stack;
    }

    if (statusCode === 500) {
        console.error('[SERVER ERROR]:', err);
    }

    res.status(statusCode).json(response);
}

module.exports = {
    errorHandler
};
