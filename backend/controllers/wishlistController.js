const WishlistModel = require('../models/wishlistModel');
const ProductModel = require('../models/productModel');
const { getSessionId, getUserId } = require('../utils/session');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const WishlistController = {
    getWishlist: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const items = WishlistModel.getItems(sessionId, userId);

            return sendSuccess(res, items, 'Wishlist retrieved successfully', 200, {
                count: items.length
            });
        } catch (err) {
            next(err);
        }
    },

    toggleItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const productId = req.params.productId || req.body.productId;

            if (!productId) {
                throw new AppError('Product ID is required', 400);
            }

            const product = ProductModel.findByIdOrSlug(productId);
            if (!product) {
                throw new AppError('Product not found', 404);
            }

            const result = WishlistModel.toggleItem(sessionId, userId, product.id);
            return sendSuccess(res, {
                productId: product.id,
                action: result.action,
                inWishlist: result.inWishlist
            }, `Product ${result.action === 'added' ? 'added to' : 'removed from'} wishlist`);
        } catch (err) {
            next(err);
        }
    },

    addItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const productId = req.params.productId || req.body.productId;

            if (!productId) {
                throw new AppError('Product ID is required', 400);
            }

            const product = ProductModel.findByIdOrSlug(productId);
            if (!product) {
                throw new AppError('Product not found', 404);
            }

            const result = WishlistModel.addItem(sessionId, userId, product.id);
            return sendSuccess(res, {
                productId: product.id,
                inWishlist: true
            }, 'Product added to wishlist', 201);
        } catch (err) {
            next(err);
        }
    },

    removeItem: (req, res, next) => {
        try {
            const sessionId = getSessionId(req);
            const userId = getUserId(req);
            const productId = req.params.productId;

            WishlistModel.removeItem(sessionId, userId, productId);
            return sendSuccess(res, {
                productId,
                inWishlist: false
            }, 'Product removed from wishlist');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = WishlistController;
