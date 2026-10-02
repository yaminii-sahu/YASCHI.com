const { db } = require('../db/database');

const AddressModel = {
    findByUserId: (userId) => {
        return db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC').all(userId);
    },

    create: (data) => {
        const id = `addr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        if (data.isDefault) {
            db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(data.userId);
        }
        db.prepare(`
            INSERT INTO addresses (
                id, user_id, full_name, phone, street_address,
                city, state, pincode, country, is_default
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            data.userId,
            data.fullName.trim(),
            data.phone.trim(),
            data.streetAddress.trim(),
            data.city.trim(),
            data.state.trim(),
            data.pincode.trim(),
            data.country || 'India',
            data.isDefault ? 1 : 0
        );

        return db.prepare('SELECT * FROM addresses WHERE id = ?').get(id);
    },

    delete: (id, userId) => {
        const info = db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, userId);
        return info.changes > 0;
    }
};

module.exports = AddressModel;
