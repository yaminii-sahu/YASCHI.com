const CartService = require('../services/cartService');
const { getSessionId, getUserId } = require('../utils/session');
const { sendSuccess } = require('../utils/apiResponse');

const CartController = {
    getCart: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const cart = CartService.getCart(sessionId, userId);
            return sendSuccess(res, cart, 'Cart retrieved successfully');
        } catch (err) {
            next(err);
        }
    },

    addItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const { productId, size, quantity, customAttributes } = req.body;

            const cart = CartService.addItem(sessionId, userId, {
                productId,
                size,
                quantity,
                customAttributes
            });

            return sendSuccess(res, cart, 'Item added to bag successfully', 201);
        } catch (err) {
            next(err);
        }
    },

    updateItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const { id } = req.params;
            const { quantity } = req.body;

            const cart = CartService.updateItemQuantity(id, quantity, sessionId, userId);
            return sendSuccess(res, cart, 'Cart updated successfully');
        } catch (err) {
            next(err);
        }
    },

    removeItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const { id } = req.params;

            const cart = CartService.removeItem(id, sessionId, userId);
            return sendSuccess(res, cart, 'Item removed from bag');
        } catch (err) {
            next(err);
        }
    },

    clearCart: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);

            const cart = CartService.clearCart(sessionId, userId);
            return sendSuccess(res, cart, 'Cart cleared successfully');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = CartController;
