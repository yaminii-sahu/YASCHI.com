const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);

router.get('/', CartController.getCart);
router.post('/', CartController.addItem);
router.post('/items', CartController.addItem);
router.put('/items/:id', CartController.updateItem);
router.delete('/items/:id', CartController.removeItem);
router.delete('/:id', CartController.removeItem);
router.delete('/', CartController.clearCart);

module.exports = router;
