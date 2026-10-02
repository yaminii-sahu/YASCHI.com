const GiftCardModel = require('../models/giftCardModel');
const config = require('../config');
const { AppError } = require('../utils/apiResponse');

const GiftCardService = {
    createGiftCard: (data) => {
        const amount = Number(data.amount);
        if (isNaN(amount) || amount < config.minGiftCardAmount) {
            throw new AppError(`Gift card amount must be at least ₹${config.minGiftCardAmount}`, 400);
        }

        if (!data.recipientName || !data.recipientEmail || !data.senderName) {
            throw new AppError('Recipient name, email, and sender name are required', 400);
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.recipientEmail.trim())) {
            throw new AppError('Recipient email must be a valid email address', 422);
        }

        return GiftCardModel.create({
            amount,
            designTheme: data.designTheme || data.theme || 'blush',
            recipientName: data.recipientName.trim(),
            recipientEmail: data.recipientEmail.trim().toLowerCase(),
            senderName: data.senderName.trim(),
            message: data.message || '',
            deliveryDate: data.deliveryDate || new Date().toISOString().split('T')[0]
        });
    },

    validateGiftCard: (code) => {
        if (!code || typeof code !== 'string') {
            throw new AppError('Gift card code is required', 400);
        }

        const card = GiftCardModel.findByCode(code);
        if (!card) {
            throw new AppError('Invalid or nonexistent gift card code', 404);
        }

        if (card.status !== 'active') {
            throw new AppError(`This gift card is ${card.status}`, 400);
        }

        if (card.balance <= 0) {
            throw new AppError('This gift card has a ₹0 balance', 400);
        }

        return card;
    }
};

module.exports = GiftCardService;
