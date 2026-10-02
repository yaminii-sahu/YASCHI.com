const { db } = require('../db/database');

const formatReview = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        productId: row.product_id,
        product_id: row.product_id,
        userId: row.user_id,
        user_id: row.user_id,
        reviewerName: row.reviewer_name,
        reviewer_name: row.reviewer_name,
        rating: Number(row.rating),
        comment: row.comment,
        isVerified: Boolean(row.is_verified),
        is_verified: row.is_verified,
        createdAt: row.created_at,
        created_at: row.created_at
    };
};

const ReviewModel = {
    formatReview,

    findByProductId: (productId) => {
        const rows = db.prepare(`
            SELECT id, product_id, user_id, reviewer_name, rating, comment, is_verified, created_at
            FROM reviews
            WHERE product_id = ?
            ORDER BY created_at DESC
        `).all(productId);
        return rows.map(formatReview);
    },

    create: (data) => {
        const id = `rev_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        db.prepare(`
            INSERT INTO reviews (id, product_id, user_id, reviewer_name, rating, comment, is_verified)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            data.productId,
            data.userId || null,
            data.reviewerName.trim(),
            Number(data.rating),
            data.comment.trim(),
            data.isVerified !== undefined ? (data.isVerified ? 1 : 0) : 1
        );

        // Recalculate average rating & review count for product
        const stats = db.prepare(`
            SELECT AVG(rating) as avg_rating, COUNT(*) as rev_count
            FROM reviews
            WHERE product_id = ?
        `).get(data.productId);

        if (stats && stats.rev_count > 0) {
            const roundedRating = Math.round(stats.avg_rating * 10) / 10;
            db.prepare('UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?')
                .run(roundedRating, stats.rev_count, data.productId);
        }

        const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
        return formatReview(created);
    }
};

module.exports = ReviewModel;
