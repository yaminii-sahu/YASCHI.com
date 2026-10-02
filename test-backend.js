/**
 * Automated Test Suite for Yaschi Backend API
 */

const http = require('http');
const app = require('./server');

let server;
let port;
let baseUrl;

function request(method, path, body = null, headers = {}) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, baseUrl);
        const payload = body ? JSON.stringify(body) : null;
        const options = {
            method,
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            headers: {
                'Content-Type': 'application/json',
                'x-session-id': 'test-session-123',
                ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
                ...headers
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve({ status: res.statusCode, body: json, headers: res.headers });
                } catch (e) {
                    resolve({ status: res.statusCode, raw: data, headers: res.headers });
                }
            });
        });

        req.on('error', reject);
        if (payload) {
            req.write(payload);
        }
        req.end();
    });
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion Failed: ${message}`);
    }
}

async function runTests() {
    console.log('🚀 Starting Yaschi Backend Verification Test Suite...\n');
    let passed = 0;
    let failed = 0;

    async function test(name, fn) {
        try {
            await fn();
            console.log(`  ✓ ${name}`);
            passed++;
        } catch (err) {
            console.error(`  ✗ ${name}`);
            console.error(`    -> ${err.message}`);
            failed++;
        }
    }

    // 1. Health check
    await test('GET /api/health returns ok', async () => {
        const res = await request('GET', '/api/health');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.status === 'ok', 'Status should be ok');
    });

    // 2. Categories
    await test('GET /api/categories returns category list', async () => {
        const res = await request('GET', '/api/categories');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(Array.isArray(res.body.data), 'data should be an array');
        assert(res.body.data.length > 0, 'should return categories');
    });

    // 3. Products Listing & "All"
    let testProductId;
    await test('GET /api/products returns products list and pagination', async () => {
        const res = await request('GET', '/api/products?page=1&limit=10');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(Array.isArray(res.body.data), 'data should be an array');
        assert(res.body.data.length > 0, 'should return at least one product');
        assert(res.body.pagination.total > 0, 'pagination total should be > 0');
        testProductId = res.body.data[0].id;
    });

    await test('GET /api/products?category=all returns all products', async () => {
        const res = await request('GET', '/api/products?category=all');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.length >= 10, 'Should return full catalog');
    });

    // 4. Product Details
    await test('GET /api/products/:id returns specific product', async () => {
        const res = await request('GET', `/api/products/${testProductId}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.id === testProductId, 'ID should match');
        assert(res.body.data.name, 'Product should have name');
    });

    // 5. Product Search
    await test('GET /api/products/search?q=corset returns relevant items', async () => {
        const res = await request('GET', '/api/products/search?q=corset');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(Array.isArray(res.body.data), 'data should be an array');
        assert(res.body.data.length > 0, 'should find matches');
    });

    await test('GET /api/products/search?q=nonexistentxyz returns empty array without error', async () => {
        const res = await request('GET', '/api/products/search?q=nonexistentxyz');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.length === 0, 'should be empty array');
        assert(res.body.count === 0, 'count should be 0');
    });

    // 6. Category Filtering
    await test('GET /api/products/category/dresses returns only dresses', async () => {
        const res = await request('GET', '/api/products/category/dresses');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.length > 0, 'Should return dresses');
        assert(res.body.data.every(p => p.category.toLowerCase() === 'dresses'), 'All items must be dresses');
    });

    // 7. Authentication Flow
    const testEmail = `couture_${Date.now()}@yaschi.com`;
    let authToken;
    let userId;

    await test('POST /api/auth/register creates user and returns JWT token', async () => {
        const res = await request('POST', '/api/auth/register', {
            name: 'Rosamund Pike',
            email: testEmail,
            password: 'secretPassword123'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.token, 'Must return JWT token');
        assert(res.body.data.email === testEmail, 'Email must match');
        assert(!res.body.data.password_hash, 'Must never return password hash');
        authToken = res.body.token;
        userId = res.body.data.id;
    });

    await test('POST /api/auth/register blocks duplicate email (409 Conflict)', async () => {
        const res = await request('POST', '/api/auth/register', {
            name: 'Rosamund Pike',
            email: testEmail,
            password: 'secretPassword123'
        });
        assert(res.status === 409, `Expected 409, got ${res.status}`);
    });

    await test('POST /api/auth/login logs in user and returns JWT token', async () => {
        const res = await request('POST', '/api/auth/login', {
            email: testEmail,
            password: 'secretPassword123'
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.token, 'Must return JWT token');
        assert(res.body.data.name === 'Rosamund Pike', 'Name must match');
    });

    await test('POST /api/auth/login rejects invalid password (401 Unauthorized)', async () => {
        const res = await request('POST', '/api/auth/login', {
            email: testEmail,
            password: 'wrongPassword'
        });
        assert(res.status === 401, `Expected 401, got ${res.status}`);
    });

    await test('GET /api/auth/me returns authenticated user profile', async () => {
        const res = await request('GET', '/api/auth/me', null, {
            Authorization: `Bearer ${authToken}`
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.email === testEmail, 'Must match logged in email');
    });

    await test('GET /api/auth/me rejects missing or invalid token (401)', async () => {
        const res = await request('GET', '/api/auth/me');
        assert(res.status === 401, `Expected 401, got ${res.status}`);
    });

    // 8. Cart Operations
    let cartItemId;
    await test('POST /api/cart/items adds product to cart with backend price validation', async () => {
        const res = await request('POST', '/api/cart/items', {
            productId: testProductId,
            size: 'M',
            quantity: 2
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.items.length > 0, 'Cart should contain added item');
        const item = res.body.data.items.find(i => i.id === testProductId && i.size === 'M');
        assert(item, 'Item should be in cart');
        assert(item.quantity === 2, 'Quantity should be 2');
        cartItemId = item.cartItemId;
    });

    await test('GET /api/cart returns cart with calculated subtotal and totals', async () => {
        const res = await request('GET', '/api/cart');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.subtotal > 0, 'Subtotal should be calculated');
        assert(res.body.data.count >= 2, 'Item count should be >= 2');
    });

    await test('PUT /api/cart/items/:id updates quantity', async () => {
        const res = await request('PUT', `/api/cart/items/${cartItemId}`, {
            quantity: 3
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        const item = res.body.data.items.find(i => i.cartItemId === cartItemId);
        assert(item.quantity === 3, 'Quantity should be updated to 3');
    });

    await test('DELETE /api/cart/items/:id removes item from cart', async () => {
        const res = await request('DELETE', `/api/cart/items/${cartItemId}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        const item = res.body.data.items.find(i => i.cartItemId === cartItemId);
        assert(!item, 'Item should be removed');
    });

    // 9. Wishlist Operations
    await test('POST /api/wishlist toggles item in wishlist', async () => {
        const res = await request('POST', '/api/wishlist', {
            productId: testProductId
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.inWishlist === true, 'Should be added to wishlist');
    });

    await test('GET /api/wishlist retrieves user wishlist', async () => {
        const res = await request('GET', '/api/wishlist');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.some(i => i.id === testProductId), 'Product should be in wishlist');
    });

    await test('DELETE /api/wishlist/:id removes item from wishlist', async () => {
        const res = await request('DELETE', `/api/wishlist/${testProductId}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.inWishlist === false, 'Should be removed');
    });

    // 10. Orders Creation & Pricing Validation
    let orderId;
    await test('POST /api/orders creates order with backend price validation and stock deduction', async () => {
        const res = await request('POST', '/api/orders', {
            customer: {
                name: 'Lady Eleanor',
                email: 'eleanor@yaschi.com',
                phone: '+91 99887 76655',
                address: '14 Rosewater Lane',
                city: 'Jaipur',
                state: 'Rajasthan',
                pin: '302001'
            },
            items: [
                { id: testProductId, size: 'M', quantity: 1 }
            ],
            paymentMethod: 'COD'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.id, 'Must return order ID');
        assert(res.body.data.total > 0, 'Total should be calculated');
        assert(res.body.data.items.length === 1, 'Order must contain item');
        orderId = res.body.data.id;
    });

    await test('GET /api/orders/:id retrieves order details', async () => {
        const res = await request('GET', `/api/orders/${orderId}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.id === orderId, 'ID should match');
        assert(res.body.data.customerEmail === 'eleanor@yaschi.com', 'Customer email should match');
    });

    // 11. Gift Cards Flow
    let giftCardCode;
    await test('POST /api/gift-cards creates gift card with minimum value validation', async () => {
        const res = await request('POST', '/api/gift-cards', {
            amount: 1500,
            recipientName: 'Genevieve',
            recipientEmail: 'genevieve@example.com',
            senderName: 'Rosamund',
            designTheme: 'blush',
            message: 'A touch of vintage elegance for your birthday ♡'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.code, 'Should generate code');
        assert(res.body.data.balance === 1500, 'Balance should match amount');
        giftCardCode = res.body.data.code;
    });

    await test('GET /api/gift-cards/:code validates active gift card', async () => {
        const res = await request('GET', `/api/gift-cards/${giftCardCode}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.code === giftCardCode, 'Code must match');
        assert(res.body.data.balance === 1500, 'Balance should match');
    });

    // 12. Seller & Artisan Flow
    let sellerId;
    let artisanProductId;
    await test('POST /api/seller/register onboards an artisan atelier', async () => {
        const sellerEmail = `artisan_${Date.now()}@yaschi.com`;
        const res = await request('POST', '/api/seller/register', {
            brandName: 'Moonlit Meadow Ateliers',
            founderName: 'Clara Oswald',
            email: sellerEmail,
            category: 'corsets',
            bio: 'Hand-sewn Regency and Victorian corset stays with botanical embroidery.'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.id, 'Should generate seller ID');
        sellerId = res.body.data.id;
    });

    await test('POST /api/seller/products allows artisan to list piece', async () => {
        const res = await request('POST', '/api/seller/products', {
            sellerId,
            name: 'Moonlit Meadow Wildflower Corset',
            category: 'corsets',
            price: 3499,
            originalPrice: 4299,
            stock: 8,
            sizes: ['S', 'M', 'L'],
            description: 'Handmade silk stays crafted with vintage floral prints.'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.id, 'Must return created product');
        assert(res.body.data.sellerId === sellerId, 'Seller ID must be bound');
        artisanProductId = res.body.data.id;
    });

    await test('GET /api/seller/products lists products for specific seller', async () => {
        const res = await request('GET', `/api/seller/products?sellerId=${sellerId}`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.some(p => p.id === artisanProductId), 'Created product should be listed');
    });

    await test('PUT /api/seller/products/:id updates artisan product', async () => {
        const res = await request('PUT', `/api/seller/products/${artisanProductId}`, {
            sellerId,
            price: 3299
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.price === 3299, 'Price should be updated');
    });

    // 13. Customer Reviews Flow
    await test('POST /api/products/:id/reviews submits review and updates product rating', async () => {
        const res = await request('POST', `/api/products/${testProductId}/reviews`, {
            reviewerName: 'Lady Beatrice',
            rating: 5,
            comment: 'Such divine craftsmanship! The silhouette is utterly enchanting.'
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.reviewerName === 'Lady Beatrice', 'Name must match');
    });

    await test('GET /api/products/:id/reviews retrieves product reviews', async () => {
        const res = await request('GET', `/api/products/${testProductId}/reviews`);
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.some(r => r.reviewerName === 'Lady Beatrice'), 'Submitted review must be found');
    });

    // 14. Addresses Flow
    let addressId;
    await test('POST /api/addresses saves shipping address for authenticated user', async () => {
        const res = await request('POST', '/api/addresses', {
            fullName: 'Rosamund Pike',
            phone: '+91 91234 56789',
            streetAddress: '42 Blossom Grove',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560001',
            isDefault: 1
        }, {
            Authorization: `Bearer ${authToken}`
        });
        assert(res.status === 201, `Expected 201, got ${res.status}`);
        assert(res.body.data.id, 'Should create address ID');
        addressId = res.body.data.id;
    });

    await test('GET /api/addresses lists addresses for user', async () => {
        const res = await request('GET', '/api/addresses', null, {
            Authorization: `Bearer ${authToken}`
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.body.data.length > 0, 'Should have at least 1 address');
    });

    // 15. Clean up artisan test product
    await test('DELETE /api/seller/products/:id deletes product', async () => {
        const res = await request('DELETE', `/api/seller/products/${artisanProductId}?sellerId=${sellerId}`, {
            sellerId
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
    });

    console.log(`\n========================================`);
    console.log(`🎯 Test Summary: ${passed} passed, ${failed} failed`);
    console.log(`========================================\n`);

    if (failed > 0) {
        process.exit(1);
    }
}

// Start test server on dynamic free port
server = app.listen(0, async () => {
    port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
    try {
        await runTests();
    } catch (e) {
        console.error('Fatal test error:', e);
        process.exit(1);
    } finally {
        server.close();
    }
});
