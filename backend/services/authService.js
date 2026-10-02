const UserModel = require('../models/userModel');
const { hashPassword, verifyPassword, generateToken } = require('../utils/crypto');
const { AppError } = require('../utils/apiResponse');

const AuthService = {
    register: ({ name, email, password, role = 'customer' }) => {
        if (!name || !email || !password) {
            throw new AppError('Name, email, and password are required', 400);
        }

        const cleanEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            throw new AppError('Please provide a valid email address', 422);
        }

        if (password.length < 6) {
            throw new AppError('Password must be at least 6 characters long', 422);
        }

        const existing = UserModel.findByEmail(cleanEmail);
        if (existing) {
            throw new AppError('An account with this email address already exists', 409);
        }

        const passwordHash = hashPassword(password);
        const user = UserModel.create({
            name: name.trim(),
            email: cleanEmail,
            passwordHash,
            role: role === 'artisan' ? 'artisan' : 'customer'
        });

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role
        });

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.created_at
            },
            token
        };
    },

    login: ({ email, password }) => {
        if (!email || !password) {
            throw new AppError('Email and password are required', 400);
        }

        const cleanEmail = email.trim().toLowerCase();
        const user = UserModel.findByEmail(cleanEmail);

        if (!user || !verifyPassword(password, user.password_hash)) {
            throw new AppError('Invalid email or password', 401);
        }

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role
        });

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.created_at
            },
            token
        };
    },

    getProfile: (userId) => {
        const user = UserModel.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.created_at
        };
    }
};

module.exports = AuthService;
