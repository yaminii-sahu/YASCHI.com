const { db } = require('../db/database');
const { generateGiftCardCode } = require('../utils/crypto');

const GiftCardModel = {
    create: (data) => {
        const id = `gc_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const code = data.code || generateGiftCardCode();

        db.prepare(`
            INSERT INTO gift_cards (
                id, code, balance, initial_amount, design_theme,
                recipient_name, recipient_email, sender_name, message, delivery_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            code.toUpperCase().trim(),
            Number(data.amount),
            Number(data.amount),
            data.designTheme || 'blush',
            data.recipientName.trim(),
            data.recipientEmail.trim().toLowerCase(),
            data.senderName.trim(),
            data.message || '',
            data.deliveryDate || new Date().toISOString().split('T')[0],
            data.status || 'active'
        );

        return GiftCardModel.findByCode(code);
    },

    findByCode: (code) => {
        if (!code) return null;
        const row = db.prepare('SELECT * FROM gift_cards WHERE code = ?').get(code.toUpperCase().trim());
        if (!row) return null;
        return {
            id: row.id,
            code: row.code,
            balance: Number(row.balance),
            initialAmount: Number(row.initial_amount),
            designTheme: row.design_theme,
            recipientName: row.recipient_name,
            recipientEmail: row.recipient_email,
            senderName: row.sender_name,
            message: row.message,
            deliveryDate: row.delivery_date,
            status: row.status,
            createdAt: row.created_at
        };
    },

    updateBalance: (code, newBalance) => {
        db.prepare('UPDATE gift_cards SET balance = ? WHERE code = ?').run(Number(newBalance), code.toUpperCase().trim());
        return GiftCardModel.findByCode(code);
    }
};

module.exports = GiftCardModel;
