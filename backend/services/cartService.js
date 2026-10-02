const CartModel = require('../models/cartModel');
const ProductModel = require('../models/productModel');
const config = require('../config');
const { AppError } = require('../utils/apiResponse');

const CartService = {
    getCart: (sessionId, userId = null) => {
        const items = CartModel.getItems(sessionId, userId);
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const count = items.reduce((sum, item) => sum + item.quantity, 0);
        const isFreeShipping = subtotal >= config.freeShippingThreshold;
        const shippingFee = count === 0 ? 0 : (isFreeShipping ? 0 : config.standardShippingFee);
        const total = subtotal + shippingFee;

        return {
            sessionId,
            userId,
            items,
            subtotal,
            count,
            shippingFee,
            isFreeShipping,
            freeShippingThreshold: config.freeShippingThreshold,
            amountNeededForFreeShipping: isFreeShipping ? 0 : Math.max(0, config.freeShippingThreshold - subtotal),
            total
        };
    },

    addItem: (sessionId, userId, { productId, size = 'One Size', quantity = 1, customAttributes = {} }) => {
        if (!productId) {
            throw new AppError('Product ID is required', 400);
        }

        const qty = Math.max(1, parseInt(quantity, 10) || 1);
        const product = ProductModel.findByIdOrSlug(productId);
        if (!product) {
            throw new AppError('Product not found', 404);
        }

        if (product.stock < qty) {
            throw new AppError(`Cannot add ${qty} item(s). Only ${product.stock} currently in stock.`, 400);
        }

        const cartItemId = CartModel.addItem({
            sessionId,
            userId,
            productId: product.id,
            size: size || 'One Size',
            quantity: qty,
            customAttributes
        });

        return CartService.getCart(sessionId, userId);
    },

    updateItemQuantity: (cartItemId, quantity, sessionId, userId = null) => {
        const qty = parseInt(quantity, 10);
        if (isNaN(qty)) {
            throw new AppError('Quantity must be a valid number', 400);
        }

        if (qty <= 0) {
            CartModel.removeItem(cartItemId);
            return CartService.getCart(sessionId, userId);
        }

        // Check stock availability
        const items = CartModel.getItems(sessionId, userId);
        const target = items.find(i => i.cartItemId === cartItemId);
        if (target) {
            const product = ProductModel.findByIdOrSlug(target.id);
            if (product && product.stock < qty) {
                throw new AppError(`Only ${product.stock} items available in stock.`, 400);
            }
        }

        CartModel.updateItemQuantity(cartItemId, qty);
        return CartService.getCart(sessionId, userId);
    },

    removeItem: (cartItemId, sessionId, userId = null) => {
        CartModel.removeItem(cartItemId);
        return CartService.getCart(sessionId, userId);
    },

    clearCart: (sessionId, userId = null) => {
        CartModel.clearCart(sessionId, userId);
        return CartService.getCart(sessionId, userId);
    }
};

module.exports = CartService;
