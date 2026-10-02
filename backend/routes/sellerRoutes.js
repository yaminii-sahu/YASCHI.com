const express = require('express');
const router = express.Router();
const SellerController = require('../controllers/sellerController');
const { optionalAuth, authenticate } = require('../middleware/auth');

router.post('/register', optionalAuth, SellerController.register);
router.post('/', optionalAuth, SellerController.register);
router.get('/me', authenticate, SellerController.getMe);
router.get('/products', optionalAuth, SellerController.getProducts);
router.post('/products', optionalAuth, SellerController.createProduct);
router.put('/products/:id', optionalAuth, SellerController.updateProduct);
router.delete('/products/:id', optionalAuth, SellerController.deleteProduct);

module.exports = router;
