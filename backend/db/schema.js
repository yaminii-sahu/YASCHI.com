const { db } = require('./database');

function ensureColumn(tableName, columnName, definition) {
    try {
        const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
        if (!columns.some(col => col.name === columnName)) {
            db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition};`);
        }
    } catch (e) {
        // Table might not exist yet; will be created by CREATE TABLE IF NOT EXISTS
    }
}

function initSchema() {
    // 1. Create base tables
    db.exec(`
        -- Categories
        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            description TEXT,
            image_url TEXT,
            display_order INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Products
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            slug TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            original_price REAL,
            discount INTEGER DEFAULT 0,
            description TEXT,
            images TEXT NOT NULL,
            video_url TEXT,
            sizes TEXT NOT NULL,
            colors TEXT NOT NULL,
            stock INTEGER NOT NULL DEFAULT 10,
            rating REAL DEFAULT 4.8,
            reviews_count INTEGER DEFAULT 12,
            badge TEXT,
            featured INTEGER DEFAULT 0,
            details TEXT,
            seller_id TEXT,
            is_published INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Product Images
        CREATE TABLE IF NOT EXISTS product_images (
            id TEXT PRIMARY KEY,
            product_id TEXT NOT NULL,
            image_url TEXT NOT NULL,
            alt_text TEXT,
            display_order INTEGER DEFAULT 0,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        );

        -- Users
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'customer',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- User Addresses
        CREATE TABLE IF NOT EXISTS addresses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            street_address TEXT NOT NULL,
            city TEXT NOT NULL,
            state TEXT NOT NULL,
            pincode TEXT NOT NULL,
            country TEXT DEFAULT 'India',
            is_default INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Sellers
        CREATE TABLE IF NOT EXISTS sellers (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            brand_name TEXT NOT NULL,
            founder_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT,
            portfolio_url TEXT,
            category TEXT NOT NULL,
            bio TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Shopping Cart Items
        CREATE TABLE IF NOT EXISTS cart_items (
            id TEXT PRIMARY KEY,
            session_id TEXT NOT NULL,
            user_id TEXT,
            product_id TEXT NOT NULL,
            size TEXT NOT NULL DEFAULT 'One Size',
            quantity INTEGER NOT NULL DEFAULT 1,
            custom_attributes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(session_id, product_id, size)
        );

        -- Wishlist Items
        CREATE TABLE IF NOT EXISTS wishlist_items (
            id TEXT PRIMARY KEY,
            session_id TEXT NOT NULL,
            user_id TEXT,
            product_id TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(session_id, product_id)
        );

        -- Orders
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT,
            shipping_address TEXT NOT NULL,
            subtotal REAL NOT NULL,
            shipping_cost REAL DEFAULT 0,
            discount_amount REAL DEFAULT 0,
            total REAL NOT NULL,
            payment_method TEXT NOT NULL,
            payment_status TEXT DEFAULT 'Pending',
            order_status TEXT DEFAULT 'Processing',
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Order Items
        CREATE TABLE IF NOT EXISTS order_items (
            id TEXT PRIMARY KEY,
            order_id TEXT NOT NULL,
            product_id TEXT NOT NULL,
            product_name TEXT NOT NULL,
            price REAL NOT NULL,
            quantity INTEGER NOT NULL,
            size TEXT NOT NULL,
            image_url TEXT,
            custom_data TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );

        -- Gift Cards
        CREATE TABLE IF NOT EXISTS gift_cards (
            id TEXT PRIMARY KEY,
            code TEXT NOT NULL UNIQUE,
            balance REAL NOT NULL,
            initial_amount REAL NOT NULL,
            design_theme TEXT NOT NULL,
            recipient_name TEXT NOT NULL,
            recipient_email TEXT NOT NULL,
            sender_name TEXT NOT NULL,
            message TEXT,
            delivery_date TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Customer Reviews
        CREATE TABLE IF NOT EXISTS reviews (
            id TEXT PRIMARY KEY,
            product_id TEXT NOT NULL,
            user_id TEXT,
            reviewer_name TEXT NOT NULL,
            rating INTEGER NOT NULL,
            comment TEXT NOT NULL,
            is_verified INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        );

        -- Hero Settings
        CREATE TABLE IF NOT EXISTS hero_settings (
            id TEXT PRIMARY KEY DEFAULT 'default',
            video_url TEXT NOT NULL DEFAULT 'hero vdo.mp4',
            fallback_image TEXT DEFAULT 'hero-banner.jpg',
            heading TEXT NOT NULL DEFAULT 'Yaschi',
            subtitle TEXT NOT NULL DEFAULT 'A Couture-Core Brand',
            button_text TEXT NOT NULL DEFAULT 'Shop Now',
            button_link TEXT NOT NULL DEFAULT 'shop.html',
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // 2. Run column migrations for tables created in prior versions
    ensureColumn('cart_items', 'user_id', 'TEXT');
    ensureColumn('cart_items', 'updated_at', 'DATETIME');
    ensureColumn('wishlist_items', 'user_id', 'TEXT');
    ensureColumn('users', 'updated_at', 'DATETIME');
    ensureColumn('sellers', 'updated_at', 'DATETIME');
    ensureColumn('orders', 'updated_at', 'DATETIME');

    // 3. Create indexes
    db.exec(`
        CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
        CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
        CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id);
        CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
        CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
        CREATE INDEX IF NOT EXISTS idx_cart_session ON cart_items(session_id);
        CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);
        CREATE INDEX IF NOT EXISTS idx_wishlist_session ON wishlist_items(session_id);
        CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist_items(user_id);
        CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
        CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);
        CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
        CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
        CREATE INDEX IF NOT EXISTS idx_gift_cards_code ON gift_cards(code);
        CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);
    `);
}

module.exports = {
    initSchema,
    ensureColumn
};
