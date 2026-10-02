const { db } = require('../db/database');

const CartModel = {
    getItems: (sessionId, userId = null) => {
        let sql = `
            SELECT ci.id as cart_item_id, ci.size, ci.quantity, ci.custom_attributes, ci.created_at,
                   p.id as product_id, p.name, p.slug, p.category, p.price, p.original_price,
                   p.discount, p.images, p.stock, p.badge
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.session_id = ?
        `;
        const params = [sessionId];

        if (userId) {
            sql += ' OR ci.user_id = ?';
            params.push(userId);
        }

        sql += ' ORDER BY ci.created_at DESC';

        const rows = db.prepare(sql).all(...params);

        return rows.map(r => {
            let images = [];
            try {
                images = JSON.parse(r.images || '[]');
            } catch (e) {
                images = [r.images || 'assets_processed/dresses_1.jpg'];
            }

            let customAttributes = {};
            try {
                customAttributes = JSON.parse(r.custom_attributes || '{}');
            } catch (e) {
                customAttributes = {};
            }

            const price = Number(r.price);
            const originalPrice = r.original_price ? Number(r.original_price) : price;

            return {
                id: r.product_id,
                cartItemId: r.cart_item_id,
                name: r.name,
                slug: r.slug,
                category: r.category,
                price,
                originalPrice,
                discount: r.discount,
                image: images[0] || 'assets_processed/dresses_1.jpg',
                images,
                size: r.size,
                quantity: Number(r.quantity),
                stock: Number(r.stock),
                isAvailable: Number(r.stock) >= Number(r.quantity),
                badge: r.badge,
                customAttributes
            };
        });
    },

    addItem: ({ sessionId, userId = null, productId, size = 'One Size', quantity = 1, customAttributes = {} }) => {
        const existing = db.prepare(`
            SELECT * FROM cart_items 
            WHERE (session_id = ? OR (user_id = ? AND user_id IS NOT NULL))
              AND product_id = ? AND size = ?
        `).get(sessionId, userId, productId, size);

        if (existing) {
            const newQty = existing.quantity + Number(quantity);
            db.prepare('UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
                .run(newQty, existing.id);
            return existing.id;
        } else {
            const id = `cart_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            db.prepare(`
                INSERT INTO cart_items (id, session_id, user_id, product_id, size, quantity, custom_attributes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(id, sessionId, userId, productId, size, Number(quantity), JSON.stringify(customAttributes));
            return id;
        }
    },

    updateItemQuantity: (cartItemId, quantity) => {
        const qty = Number(quantity);
        if (qty <= 0) {
            return CartModel.removeItem(cartItemId);
        }
        db.prepare('UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(qty, cartItemId);
        return true;
    },

    removeItem: (cartItemId) => {
        const info = db.prepare('DELETE FROM cart_items WHERE id = ?').run(cartItemId);
        return info.changes > 0;
    },

    clearCart: (sessionId, userId = null) => {
        if (userId) {
            db.prepare('DELETE FROM cart_items WHERE session_id = ? OR user_id = ?').run(sessionId, userId);
        } else {
            db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
        }
        return true;
    }
};

module.exports = CartModel;
