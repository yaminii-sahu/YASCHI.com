const { AppError } = require('../utils/apiResponse');

/**
 * Validates request body fields
 */
function validateBody(schema) {
    return (req, res, next) => {
        const errors = [];
        for (const [field, rules] of Object.entries(schema)) {
            const val = req.body[field];

            if (rules.required && (val === undefined || val === null || val === '')) {
                errors.push(`${field} is required.`);
                continue;
            }

            if (val !== undefined && val !== null && val !== '') {
                if (rules.type === 'number' && (isNaN(Number(val)) || typeof val === 'boolean')) {
                    errors.push(`${field} must be a valid number.`);
                }
                if (rules.type === 'string' && typeof val !== 'string') {
                    errors.push(`${field} must be a string.`);
                }
                if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))) {
                    errors.push(`${field} must be a valid email address.`);
                }
                if (rules.type === 'array' && !Array.isArray(val)) {
                    errors.push(`${field} must be an array.`);
                }
                if (rules.min && val.length < rules.min) {
                    errors.push(`${field} must be at least ${rules.min} characters.`);
                }
                if (rules.minVal !== undefined && Number(val) < rules.minVal) {
                    errors.push(`${field} must be at least ${rules.minVal}.`);
                }
            }
        }

        if (errors.length > 0) {
            return next(new AppError('Validation Error', 422, errors));
        }

        next();
    };
}

module.exports = {
    validateBody
};
