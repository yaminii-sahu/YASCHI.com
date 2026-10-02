/**
 * Standardized API Response Utilities
 */

class AppError extends Error {
    constructor(message, statusCode = 500, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;
        this.details = details;
        Error.captureStackTrace(this, this.constructor);
    }
}

function sendSuccess(res, data = null, message = 'Success', statusCode = 200, meta = null) {
    const payload = {
        success: true,
        message,
        data
    };
    if (meta && typeof meta === 'object') {
        Object.assign(payload, meta);
    }
    return res.status(statusCode).json(payload);
}

function sendError(res, message = 'An error occurred', statusCode = 500, details = null) {
    const payload = {
        success: false,
        error: message,
        message
    };
    if (details) {
        payload.details = details;
    }
    return res.status(statusCode).json(payload);
}

module.exports = {
    AppError,
    sendSuccess,
    sendError
};
