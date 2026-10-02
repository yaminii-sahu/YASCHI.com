const OrderModel = require('../models/orderModel');
const ProductModel = require('../models/productModel');
const CartModel = require('../models/cartModel');
const config = require('../config');
const { AppError } = require('../utils/apiResponse');

const OrderService = {
    createOrder: (userId, orderInput, sessionId = null) => {
        const {
            customer,
            items,
            paymentMethod = 'COD',
            notes = '',
            discount = 0
        } = orderInput;

        if (!customer || !customer.name || !customer.email) {
            throw new AppError('Customer name and email are required.', 400);
        }

        if (!Array.isArray(items) || items.length === 0) {
            throw new AppError('An order must contain at least one item.', 400);
        }

        // Validate products, verify stock, and determine price strictly from backend DB
        const verifiedItems = [];
        let calculatedSubtotal = 0;

        for (const item of items) {
            const productId = item.id || item.productId;
            if (!productId) {
                throw new AppError('Invalid item: product ID missing.', 400);
            }

            const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
            const product = ProductModel.findByIdOrSlug(productId);

            if (!product) {
                throw new AppError(`Product "${item.name || productId}" does not exist.`, 404);
            }

            if (product.stock < qty) {
                throw new AppError(`Item "${product.name}" has insufficient stock (requested ${qty}, available ${product.stock}).`, 400);
            }

            const itemPrice = Number(product.price);
            calculatedSubtotal += itemPrice * qty;

            verifiedItems.push({
                productId: product.id,
                name: product.name,
                price: itemPrice,
                quantity: qty,
                size: item.size || 'One Size',
                image: (product.images && product.images[0]) || 'assets_processed/dresses_1.jpg',
                customAttributes: item.customAttributes || item.customData || {}
            });
        }

        const discountAmount = Math.max(0, Number(discount) || 0);
        const calculatedShipping = calculatedSubtotal >= config.freeShippingThreshold ? 0 : config.standardShippingFee;
        const calculatedTotal = Math.max(0, calculatedSubtotal + calculatedShipping - discountAmount);

        // Deduct stock for all ordered products
        for (const item of verifiedItems) {
            ProductModel.decrementStock(item.productId, item.quantity);
        }

        // Create order in DB
        const orderData = {
            id: `YAS-${Date.now().toString().slice(-6)}`,
            userId: userId || null,
            customerName: customer.name.trim(),
            customerEmail: customer.email.trim().toLowerCase(),
            customerPhone: customer.phone ? customer.phone.trim() : '',
            shippingAddress: customer,
            subtotal: calculatedSubtotal,
            shippingCost: calculatedShipping,
            discountAmount,
            total: calculatedTotal,
            paymentMethod: paymentMethod.toUpperCase(),
            paymentStatus: paymentMethod.toUpperCase() === 'COD' ? 'Pending' : 'Completed',
            orderStatus: 'Processing',
            notes: notes || ''
        };

        const createdOrder = OrderModel.create(orderData, verifiedItems);

        // Clear cart for session/user
        if (sessionId) {
            CartModel.clearCart(sessionId, userId);
        }

        return createdOrder;
    },

    getOrderById: (orderId) => {
        if (!orderId) {
            throw new AppError('Order ID is required', 400);
        }
        const order = OrderModel.findById(orderId);
        if (!order) {
            throw new AppError('Order not found', 404);
        }
        return order;
    },

    getOrders: (userId = null, email = null) => {
        return OrderModel.findByUserOrEmail(userId, email);
    }
};

module.exports = OrderService;
