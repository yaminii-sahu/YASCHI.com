const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');
const ReviewController = require('../controllers/reviewController');
const { optionalAuth, authenticate, requireRole } = require('../middleware/auth');

// Public listing, search, category
router.get('/', ProductController.getProducts);
router.get('/search', ProductController.searchProducts);
router.get('/category/:category', ProductController.getProductsByCategory);
router.get('/:id', ProductController.getProductById);

// Reviews sub-route
router.get('/:id/reviews', ReviewController.getByProductId);
router.post('/:id/reviews', optionalAuth, ReviewController.createReview);

// Product management (supports authenticated admin/artisan, or optionalAuth for local direct posting)
router.post('/', optionalAuth, ProductController.createProduct);
router.put('/:id', optionalAuth, ProductController.updateProduct);
router.delete('/:id', optionalAuth, ProductController.deleteProduct);

module.exports = router;
