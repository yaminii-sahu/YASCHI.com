const { db } = require('../db/database');
const { formatProduct } = require('./productModel');

const WishlistModel = {
    getItems: (sessionId, userId = null) => {
        let sql = `
            SELECT wi.id as wishlist_id, wi.created_at as added_at, p.*
            FROM wishlist_items wi
            JOIN products p ON wi.product_id = p.id
            WHERE wi.session_id = ?
        `;
        const params = [sessionId];

        if (userId) {
            sql += ' OR wi.user_id = ?';
            params.push(userId);
        }

        sql += ' ORDER BY wi.created_at DESC';

        const rows = db.prepare(sql).all(...params);
        return rows.map(r => ({
            ...formatProduct(r),
            wishlistId: r.wishlist_id,
            addedAt: r.added_at
        }));
    },

    hasItem: (sessionId, userId, productId) => {
        const row = db.prepare(`
            SELECT id FROM wishlist_items 
            WHERE (session_id = ? OR (user_id = ? AND user_id IS NOT NULL))
              AND product_id = ?
        `).get(sessionId, userId, productId);
        return Boolean(row);
    },

    addItem: (sessionId, userId, productId) => {
        const existing = db.prepare(`
            SELECT id FROM wishlist_items 
            WHERE (session_id = ? OR (user_id = ? AND user_id IS NOT NULL))
              AND product_id = ?
        `).get(sessionId, userId, productId);

        if (!existing) {
            const id = `wish_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            db.prepare('INSERT INTO wishlist_items (id, session_id, user_id, product_id) VALUES (?, ?, ?, ?)')
                .run(id, sessionId, userId, productId);
            return { action: 'added', inWishlist: true };
        }
        return { action: 'already_exists', inWishlist: true };
    },

    removeItem: (sessionId, userId, productId) => {
        const info = db.prepare(`
            DELETE FROM wishlist_items 
            WHERE (session_id = ? OR (user_id = ? AND user_id IS NOT NULL))
              AND product_id = ?
        `).run(sessionId, userId, productId);
        return info.changes > 0;
    },

    toggleItem: (sessionId, userId, productId) => {
        const existing = db.prepare(`
            SELECT id FROM wishlist_items 
            WHERE (session_id = ? OR (user_id = ? AND user_id IS NOT NULL))
              AND product_id = ?
        `).get(sessionId, userId, productId);

        if (existing) {
            db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
            return { action: 'removed', inWishlist: false };
        } else {
            const id = `wish_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            db.prepare('INSERT INTO wishlist_items (id, session_id, user_id, product_id) VALUES (?, ?, ?, ?)')
                .run(id, sessionId, userId, productId);
            return { action: 'added', inWishlist: true };
        }
    }
};

module.exports = WishlistModel;
