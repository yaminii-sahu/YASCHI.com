const { db } = require('../db/database');

const CategoryModel = {
    findAll: () => {
        return db.prepare(`
            SELECT c.*, COUNT(p.id) as product_count
            FROM categories c
            LEFT JOIN products p ON LOWER(p.category) = LOWER(c.id) AND p.is_published = 1
            GROUP BY c.id
            ORDER BY c.display_order ASC
        `).all();
    },

    findByIdOrSlug: (idOrSlug) => {
        return db.prepare('SELECT * FROM categories WHERE id = ? OR slug = ?').get(idOrSlug, idOrSlug);
    }
};

module.exports = CategoryModel;
