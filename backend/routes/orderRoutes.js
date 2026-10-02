const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);

router.post('/', OrderController.createOrder);
router.get('/', OrderController.getOrders);
router.get('/:id', OrderController.getOrderById);

module.exports = router;
