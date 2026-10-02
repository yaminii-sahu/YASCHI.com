const { db } = require('../db/database');

const UserModel = {
    create: ({ name, email, passwordHash, role = 'customer' }) => {
        const id = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        db.prepare(`
            INSERT INTO users (id, name, email, password_hash, role)
            VALUES (?, ?, ?, ?, ?)
        `).run(id, name.trim(), email.trim().toLowerCase(), passwordHash, role);

        return UserModel.findById(id);
    },

    findByEmail: (email) => {
        return db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
    },

    findById: (id) => {
        const user = db.prepare('SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = ?').get(id);
        return user || null;
    },

    update: (id, data) => {
        db.prepare(`
            UPDATE users SET
                name = COALESCE(?, name),
                role = COALESCE(?, role),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(data.name ? data.name.trim() : null, data.role || null, id);
        return UserModel.findById(id);
    }
};

module.exports = UserModel;
