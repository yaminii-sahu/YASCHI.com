const { db } = require('./database');
const { hashPassword } = require('../utils/crypto');
const config = require('../config');

// Safe import of initial data
let INITIAL_CATEGORIES = [];
let INITIAL_PRODUCTS = [];
let INITIAL_HERO_SETTINGS = {};

try {
    const productsData = require('../../js/products.js');
    INITIAL_CATEGORIES = productsData.INITIAL_CATEGORIES || [];
    INITIAL_PRODUCTS = productsData.INITIAL_PRODUCTS || [];
    INITIAL_HERO_SETTINGS = productsData.INITIAL_HERO_SETTINGS || {};
} catch (e) {
    console.warn('[Seeds] Could not load js/products.js, skipping catalog seed if table not empty');
}

function runSeeds() {
    // 1. Categories
    const countCat = db.prepare('SELECT COUNT(*) as count FROM categories').get();
    if (countCat.count === 0 && INITIAL_CATEGORIES.length > 0) {
        const insertCat = db.prepare(`
            INSERT INTO categories (id, name, slug, description, image_url, display_order)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        INITIAL_CATEGORIES.forEach((cat, index) => {
            insertCat.run(cat.id, cat.name, cat.slug, cat.description || '', cat.image || '', index);
        });
        console.log(`[Seeds] Seeded ${INITIAL_CATEGORIES.length} categories.`);
    }

    // 2. Products
    const countProd = db.prepare('SELECT COUNT(*) as count FROM products').get();
    if (countProd.count === 0 && INITIAL_PRODUCTS.length > 0) {
        const insertProd = db.prepare(`
            INSERT INTO products (
                id, name, slug, category, price, original_price, discount,
                description, images, sizes, colors, stock, rating, reviews_count,
                badge, featured, details, is_published
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, 1
            )
        `);

        INITIAL_PRODUCTS.forEach(p => {
            insertProd.run(
                p.id,
                p.name,
                p.slug || p.id,
                p.category,
                p.price,
                p.originalPrice || p.price,
                p.discount || 0,
                p.description || '',
                JSON.stringify(p.images || []),
                JSON.stringify(p.sizes || ['One Size']),
                JSON.stringify(p.colors || ['Blush']),
                p.stock !== undefined ? p.stock : 12,
                p.rating || 4.8,
                p.reviewsCount || 42,
                p.badge || '',
                p.featured ? 1 : 0,
                JSON.stringify(p.details || {})
            );
        });
        console.log(`[Seeds] Seeded ${INITIAL_PRODUCTS.length} products.`);
    }

    // 3. Hero Settings
    const countHero = db.prepare('SELECT COUNT(*) as count FROM hero_settings').get();
    if (countHero.count === 0) {
        const hero = INITIAL_HERO_SETTINGS || {};
        db.prepare(`
            INSERT INTO hero_settings (id, video_url, fallback_image, heading, subtitle, button_text, button_link)
            VALUES ('default', ?, ?, ?, ?, ?, ?)
        `).run(
            hero.videoSrc || 'hero vdo.mp4',
            hero.fallbackImage || 'hero-banner.jpg',
            hero.title || 'Yaschi',
            hero.subtitle || 'A Couture-Core Brand',
            hero.buttonText || 'Shop Now',
            hero.buttonLink || 'shop.html'
        );
        console.log('[Seeds] Seeded hero settings.');
    }

    // 4. Default Admin User
    const adminUser = db.prepare("SELECT * FROM users WHERE email = 'admin@yaschi.com'").get();
    if (!adminUser) {
        db.prepare(`
            INSERT INTO users (id, name, email, password_hash, role)
            VALUES ('user-admin-1', 'Yaschi Admin', 'admin@yaschi.com', ?, 'admin')
        `).run(hashPassword(config.adminDefaultPassword));
        console.log('[Seeds] Created default admin: admin@yaschi.com');
    }

    // 5. Default Demo Seller
    const demoSeller = db.prepare("SELECT * FROM sellers WHERE email = 'artisan@yaschi.com'").get();
    if (!demoSeller) {
        db.prepare(`
            INSERT INTO sellers (id, brand_name, founder_name, email, phone, category, bio, status)
            VALUES ('seller-demo-1', 'Willow & Wildflower Studio', 'Eleanor Vance', 'artisan@yaschi.com', '+91 98765 43210', 'corsets', 'Artisanal corsets and floral bodices handcrafted using heritage embroidery and silk ribbons.', 'active')
        `).run();
        console.log('[Seeds] Created default seller: artisan@yaschi.com');
    }

    // 6. Default Sample Reviews
    const countReviews = db.prepare('SELECT COUNT(*) as count FROM reviews').get();
    if (countReviews.count === 0) {
        const insertRev = db.prepare(`
            INSERT INTO reviews (id, product_id, reviewer_name, rating, comment, is_verified)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        // Seed a few reviews for top products
        const sampleProds = db.prepare('SELECT id FROM products LIMIT 5').all();
        sampleProds.forEach((prod, idx) => {
            insertRev.run(
                `rev-${prod.id}-1`,
                prod.id,
                'Aurelia S.',
                5,
                'Absolutely breathtaking! The fabric feels so luxurious against the skin and the romantic silhouette makes me feel like I walked out of an 18th-century painting.',
                1
            );
            insertRev.run(
                `rev-${prod.id}-2`,
                prod.id,
                'Seraphina K.',
                5,
                'The lace detailing and stitch quality are outstanding. I received so many compliments at high tea. Free shipping arrived in 3 days in exquisite packaging.',
                1
            );
        });
        console.log('[Seeds] Seeded sample customer reviews.');
    }
}

module.exports = {
    runSeeds
};
