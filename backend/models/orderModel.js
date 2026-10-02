const { db } = require('../db/database');

function formatOrder(orderRow) {
    if (!orderRow) return null;
    let shippingAddress = {};
    try {
        shippingAddress = JSON.parse(orderRow.shipping_address || '{}');
    } catch (e) {
        shippingAddress = { raw: orderRow.shipping_address };
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderRow.id);

    return {
        id: orderRow.id,
        userId: orderRow.user_id,
        customerName: orderRow.customer_name,
        customerEmail: orderRow.customer_email,
        customerPhone: orderRow.customer_phone,
        shippingAddress,
        subtotal: Number(orderRow.subtotal),
        shippingCost: Number(orderRow.shipping_cost),
        discountAmount: Number(orderRow.discount_amount),
        total: Number(orderRow.total),
        paymentMethod: orderRow.payment_method,
        paymentStatus: orderRow.payment_status,
        orderStatus: orderRow.order_status,
        notes: orderRow.notes || '',
        createdAt: orderRow.created_at,
        updatedAt: orderRow.updated_at,
        items: items.map(item => {
            let customData = {};
            try {
                customData = JSON.parse(item.custom_data || '{}');
            } catch (e) {
                customData = {};
            }
            return {
                id: item.id,
                productId: item.product_id,
                name: item.product_name,
                price: Number(item.price),
                quantity: Number(item.quantity),
                size: item.size,
                image: item.image_url,
                customData
            };
        })
    };
}

const OrderModel = {
    formatOrder,

    create: (orderData, verifiedItems) => {
        const orderId = orderData.id || `YAS-${Date.now().toString().slice(-6)}`;

        db.prepare(`
            INSERT INTO orders (
                id, user_id, customer_name, customer_email, customer_phone,
                shipping_address, subtotal, shipping_cost, discount_amount,
                total, payment_method, payment_status, order_status, notes
            ) VALUES (
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?,
                ?, ?, ?, ?, ?
            )
        `).run(
            orderId,
            orderData.userId || null,
            orderData.customerName,
            orderData.customerEmail.toLowerCase().trim(),
            orderData.customerPhone || '',
            JSON.stringify(orderData.shippingAddress || {}),
            orderData.subtotal,
            orderData.shippingCost,
            orderData.discountAmount || 0,
            orderData.total,
            orderData.paymentMethod.toUpperCase(),
            orderData.paymentStatus || (orderData.paymentMethod.toUpperCase() === 'COD' ? 'Pending' : 'Completed'),
            orderData.orderStatus || 'Processing',
            orderData.notes || ''
        );

        // Insert items
        const insertItem = db.prepare(`
            INSERT INTO order_items (id, order_id, product_id, product_name, price, quantity, size, image_url, custom_data)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const item of verifiedItems) {
            const itemId = `item_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            insertItem.run(
                itemId,
                orderId,
                item.productId,
                item.name,
                item.price,
                item.quantity,
                item.size || 'One Size',
                item.image || '',
                JSON.stringify(item.customAttributes || {})
            );
        }

        return OrderModel.findById(orderId);
    },

    findById: (id) => {
        const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
        return formatOrder(row);
    },

    findByUserOrEmail: (userId = null, email = null) => {
        let sql = 'SELECT * FROM orders WHERE 1=1';
        const params = [];

        if (userId && email) {
            sql += ' AND (user_id = ? OR LOWER(customer_email) = LOWER(?))';
            params.push(userId, email.trim());
        } else if (userId) {
            sql += ' AND user_id = ?';
            params.push(userId);
        } else if (email) {
            sql += ' AND LOWER(customer_email) = LOWER(?)';
            params.push(email.trim());
        }

        sql += ' ORDER BY created_at DESC';
        const rows = db.prepare(sql).all(...params);
        return rows.map(formatOrder);
    },

    findAll: (limit = 100) => {
        const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT ?').all(limit);
        return rows.map(formatOrder);
    }
};

module.exports = OrderModel;
