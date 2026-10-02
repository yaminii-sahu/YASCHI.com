const { db } = require('../db/database');

function formatProduct(row) {
    if (!row) return null;
    const price = Number(row.price);
    const originalPrice = row.original_price ? Number(row.original_price) : price;
    const discount = row.discount || (originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0);

    let images = [];
    try {
        images = JSON.parse(row.images || '[]');
    } catch (e) {
        images = [row.images || 'assets_processed/dresses_1.jpg'];
    }

    let sizes = ['One Size'];
    try {
        sizes = JSON.parse(row.sizes || '["One Size"]');
    } catch (e) {
        sizes = ['One Size'];
    }

    let colors = ['Blush'];
    try {
        colors = JSON.parse(row.colors || '["Blush"]');
    } catch (e) {
        colors = ['Blush'];
    }

    let details = {};
    try {
        details = JSON.parse(row.details || '{}');
    } catch (e) {
        details = {};
    }

    return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        category: row.category,
        price,
        originalPrice,
        discount,
        description: row.description || '',
        images,
        videoUrl: row.video_url || null,
        sizes,
        colors,
        stock: Number(row.stock),
        inStock: Number(row.stock) > 0,
        rating: Number(row.rating || 4.8),
        reviewsCount: Number(row.reviews_count || 12),
        badge: row.badge || '',
        featured: Boolean(row.featured),
        details,
        sellerId: row.seller_id || null,
        isPublished: Boolean(row.is_published),
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

const ProductModel = {
    formatProduct,

    findAll: ({ category, search, minPrice, maxPrice, inStock, featured, deals, sort, page = 1, limit = 50 }) => {
        let sql = 'SELECT * FROM products WHERE is_published = 1';
        const params = [];

        if (category && category.toLowerCase() !== 'all') {
            sql += ' AND LOWER(category) = LOWER(?)';
            params.push(category.trim());
        }

        if (search && search.trim()) {
            const term = `%${search.trim().toLowerCase()}%`;
            sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(badge) LIKE ?)';
            params.push(term, term, term, term);
        }

        if (featured === true || featured === 'true' || featured === '1' || featured === 1) {
            sql += ' AND featured = 1';
        }

        if (deals === true || deals === 'true' || deals === '1' || deals === 1) {
            sql += ' AND original_price > price';
        }

        if (inStock === true || inStock === 'true' || inStock === '1' || inStock === 1) {
            sql += ' AND stock > 0';
        }

        if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
            sql += ' AND price >= ?';
            params.push(Number(minPrice));
        }

        if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
            sql += ' AND price <= ?';
            params.push(Number(maxPrice));
        }

        // Sorting
        switch (sort) {
            case 'price-asc':
            case 'price-low':
                sql += ' ORDER BY price ASC';
                break;
            case 'price-desc':
            case 'price-high':
                sql += ' ORDER BY price DESC';
                break;
            case 'rating':
                sql += ' ORDER BY rating DESC';
                break;
            case 'newest':
                sql += ' ORDER BY created_at DESC';
                break;
            case 'discount':
                sql += ' ORDER BY (original_price - price) DESC';
                break;
            case 'featured':
            default:
                sql += ' ORDER BY featured DESC, id ASC';
                break;
        }

        const offset = (Number(page) - 1) * Number(limit);
        sql += ' LIMIT ? OFFSET ?';
        params.push(Number(limit), Number(offset));

        const rows = db.prepare(sql).all(...params);
        return rows.map(formatProduct);
    },

    countAll: ({ category, search, minPrice, maxPrice, inStock, featured, deals }) => {
        let sql = 'SELECT COUNT(*) as count FROM products WHERE is_published = 1';
        const params = [];

        if (category && category.toLowerCase() !== 'all') {
            sql += ' AND LOWER(category) = LOWER(?)';
            params.push(category.trim());
        }

        if (search && search.trim()) {
            const term = `%${search.trim().toLowerCase()}%`;
            sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(badge) LIKE ?)';
            params.push(term, term, term, term);
        }

        if (featured === true || featured === 'true' || featured === '1' || featured === 1) {
            sql += ' AND featured = 1';
        }

        if (deals === true || deals === 'true' || deals === '1' || deals === 1) {
            sql += ' AND original_price > price';
        }

        if (inStock === true || inStock === 'true' || inStock === '1' || inStock === 1) {
            sql += ' AND stock > 0';
        }

        if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
            sql += ' AND price >= ?';
            params.push(Number(minPrice));
        }

        if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
            sql += ' AND price <= ?';
            params.push(Number(maxPrice));
        }

        const res = db.prepare(sql).get(...params);
        return res ? res.count : 0;
    },

    findByIdOrSlug: (idOrSlug) => {
        const row = db.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').get(idOrSlug, idOrSlug);
        return formatProduct(row);
    },

    findByCategory: (category) => {
        if (!category || category.toLowerCase() === 'all') {
            const rows = db.prepare('SELECT * FROM products WHERE is_published = 1 ORDER BY id ASC').all();
            return rows.map(formatProduct);
        }
        const rows = db.prepare('SELECT * FROM products WHERE is_published = 1 AND LOWER(category) = LOWER(?) ORDER BY id ASC').all(category.trim());
        return rows.map(formatProduct);
    },

    create: (data) => {
        const id = data.id || `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const slug = (data.name || id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || id;

        db.prepare(`
            INSERT INTO products (
                id, name, slug, category, price, original_price, discount,
                description, images, video_url, sizes, colors, stock, rating, reviews_count,
                badge, featured, details, seller_id, is_published
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?
            )
        `).run(
            id,
            data.name.trim(),
            slug,
            data.category.trim().toLowerCase(),
            Number(data.price),
            data.originalPrice ? Number(data.originalPrice) : Number(data.price),
            data.discount ? Number(data.discount) : 0,
            data.description || '',
            JSON.stringify(Array.isArray(data.images) ? data.images : [data.images || 'assets_processed/dresses_1.jpg']),
            data.videoUrl || null,
            JSON.stringify(Array.isArray(data.sizes) ? data.sizes : ['One Size']),
            JSON.stringify(Array.isArray(data.colors) ? data.colors : ['Blush']),
            data.stock !== undefined ? Number(data.stock) : 10,
            data.rating || 5.0,
            data.reviewsCount || 1,
            data.badge || '',
            data.featured ? 1 : 0,
            JSON.stringify(data.details || {}),
            data.sellerId || null,
            data.isPublished !== undefined ? (data.isPublished ? 1 : 0) : 1
        );

        return ProductModel.findByIdOrSlug(id);
    },

    update: (id, data) => {
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        if (!existing) return null;

        db.prepare(`
            UPDATE products SET
                name = COALESCE(?, name),
                category = COALESCE(?, category),
                price = COALESCE(?, price),
                original_price = COALESCE(?, original_price),
                discount = COALESCE(?, discount),
                description = COALESCE(?, description),
                images = COALESCE(?, images),
                sizes = COALESCE(?, sizes),
                colors = COALESCE(?, colors),
                stock = COALESCE(?, stock),
                badge = COALESCE(?, badge),
                featured = COALESCE(?, featured),
                details = COALESCE(?, details),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(
            data.name ? data.name.trim() : null,
            data.category ? data.category.trim().toLowerCase() : null,
            data.price !== undefined ? Number(data.price) : null,
            data.originalPrice !== undefined ? Number(data.originalPrice) : null,
            data.discount !== undefined ? Number(data.discount) : null,
            data.description !== undefined ? data.description : null,
            data.images ? JSON.stringify(data.images) : null,
            data.sizes ? JSON.stringify(data.sizes) : null,
            data.colors ? JSON.stringify(data.colors) : null,
            data.stock !== undefined ? Number(data.stock) : null,
            data.badge !== undefined ? data.badge : null,
            data.featured !== undefined ? (data.featured ? 1 : 0) : null,
            data.details ? JSON.stringify(data.details) : null,
            id
        );

        return ProductModel.findByIdOrSlug(id);
    },

    delete: (id) => {
        const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
        return info.changes > 0;
    },

    decrementStock: (id, quantity) => {
        db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?').run(Number(quantity), id);
    }
};

module.exports = ProductModel;
