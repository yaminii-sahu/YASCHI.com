const AuthService = require('../services/authService');
const { sendSuccess } = require('../utils/apiResponse');

const AuthController = {
    register: async (req, res, next) => {
        try {
            const { name, email, password, role } = req.body;
            const result = AuthService.register({ name, email, password, role });
            return sendSuccess(res, result.user, 'Registration successful', 201, { token: result.token });
        } catch (err) {
            next(err);
        }
    },

    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;
            const result = AuthService.login({ email, password });
            return sendSuccess(res, result.user, 'Login successful', 200, { token: result.token });
        } catch (err) {
            next(err);
        }
    },

    getMe: async (req, res, next) => {
        try {
            const profile = AuthService.getProfile(req.user.id);
            return sendSuccess(res, profile, 'User profile retrieved');
        } catch (err) {
            next(err);
        }
    },

    logout: async (req, res, next) => {
        try {
            return sendSuccess(res, null, 'Logged out successfully');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = AuthController;
