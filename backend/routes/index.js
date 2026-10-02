const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const cartRoutes = require('./cartRoutes');
const wishlistRoutes = require('./wishlistRoutes');
const orderRoutes = require('./orderRoutes');
const giftCardRoutes = require('./giftCardRoutes');
const sellerRoutes = require('./sellerRoutes');
const addressRoutes = require('./addressRoutes');
const reviewRoutes = require('./reviewRoutes');
const settingsRoutes = require('./settingsRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/gift-cards', giftCardRoutes);
router.use('/sellers', sellerRoutes);
router.use('/seller', sellerRoutes);
router.use('/addresses', addressRoutes);
router.use('/reviews', reviewRoutes);
router.use('/settings', settingsRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        store: 'Yaschi E-Commerce API',
        version: '2.0.0',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
