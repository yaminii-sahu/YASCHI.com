const express = require('express');
const router = express.Router();
const WishlistController = require('../controllers/wishlistController');
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);

router.get('/', WishlistController.getWishlist);
router.post('/', WishlistController.toggleItem);
router.post('/:productId', WishlistController.addItem);
router.delete('/:productId', WishlistController.removeItem);

module.exports = router;
