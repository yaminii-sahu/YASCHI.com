const OrderService = require('../services/orderService');
const { getSessionId, getUserId } = require('../utils/session');
const { sendSuccess } = require('../utils/apiResponse');

const OrderController = {
    createOrder: (req, res, next) => {
        try {
            const userId = getUserId(req);
            const sessionId = getSessionId(req);
            const order = OrderService.createOrder(userId, req.body, sessionId);

            return sendSuccess(res, order, 'Order placed successfully', 201, {
                order // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    getOrderById: (req, res, next) => {
        try {
            const { id } = req.params;
            const order = OrderService.getOrderById(id);
            return sendSuccess(res, order, 'Order retrieved successfully', 200, {
                order // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    getOrders: (req, res, next) => {
        try {
            const userId = getUserId(req);
            const email = req.query.email || (req.user ? req.user.email : null);
            const orders = OrderService.getOrders(userId, email);

            return sendSuccess(res, orders, 'Orders retrieved successfully', 200, {
                count: orders.length,
                orders // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = OrderController;
