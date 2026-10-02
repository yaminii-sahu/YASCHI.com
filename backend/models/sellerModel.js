const { db } = require('../db/database');
const { formatProduct } = require('./productModel');

const SellerModel = {
    create: (data) => {
        const id = data.id || `seller_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        db.prepare(`
            INSERT INTO sellers (
                id, user_id, brand_name, founder_name, email, phone,
                portfolio_url, category, bio, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            data.userId || null,
            data.brandName.trim(),
            data.founderName.trim(),
            data.email.trim().toLowerCase(),
            data.phone || '',
            data.portfolioUrl || '',
            data.category.trim().toLowerCase(),
            data.bio || '',
            data.status || 'active'
        );

        return SellerModel.findById(id);
    },

    findById: (id) => {
        return db.prepare('SELECT * FROM sellers WHERE id = ?').get(id);
    },

    findByEmail: (email) => {
        return db.prepare('SELECT * FROM sellers WHERE email = ?').get(email.trim().toLowerCase());
    },

    findByUserId: (userId) => {
        return db.prepare('SELECT * FROM sellers WHERE user_id = ?').get(userId);
    },

    getProducts: (sellerId) => {
        const rows = db.prepare('SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC').all(sellerId);
        return rows.map(formatProduct);
    }
};

module.exports = SellerModel;
