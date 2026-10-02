const SellerService = require('../services/sellerService');
const SellerModel = require('../models/sellerModel');
const { getUserId } = require('../utils/session');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const SellerController = {
    register: (req, res, next) => {
        try {
            const userId = getUserId(req);
            const seller = SellerService.registerSeller(userId, req.body);
            return sendSuccess(res, seller, 'Seller application approved and registered successfully', 201);
        } catch (err) {
            next(err);
        }
    },

    getMe: (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError('Authentication required', 401);
            }
            const seller = SellerService.getSellerProfile(req.user.id);
            return sendSuccess(res, seller, 'Seller profile retrieved');
        } catch (err) {
            next(err);
        }
    },

    getProducts: (req, res, next) => {
        try {
            let sellerId = req.query.sellerId;
            if (!sellerId && req.user) {
                const seller = SellerModel.findByUserId(req.user.id);
                if (seller) sellerId = seller.id;
            }
            if (!sellerId) {
                // If no specific seller requested, return all artisan products or require sellerId
                sellerId = 'seller-demo-1';
            }

            const products = SellerService.getSellerProducts(sellerId);
            return sendSuccess(res, products, 'Seller products retrieved', 200, {
                count: products.length
            });
        } catch (err) {
            next(err);
        }
    },

    createProduct: (req, res, next) => {
        try {
            let sellerId = req.body.sellerId;
            if (req.user) {
                const seller = SellerModel.findByUserId(req.user.id);
                if (seller) sellerId = seller.id;
            }
            if (!sellerId) {
                sellerId = 'seller-demo-1';
            }

            const product = SellerService.createSellerProduct(sellerId, req.body);
            return sendSuccess(res, product, 'Piece published successfully to Yaschi catalog', 201);
        } catch (err) {
            next(err);
        }
    },

    updateProduct: (req, res, next) => {
        try {
            const { id } = req.params;
            let sellerId = req.body.sellerId;
            if (req.user) {
                const seller = SellerModel.findByUserId(req.user.id);
                if (seller) sellerId = seller.id;
            }
            if (!sellerId) {
                sellerId = 'seller-demo-1';
            }

            const updated = SellerService.updateSellerProduct(sellerId, id, req.body);
            return sendSuccess(res, updated, 'Seller product updated successfully');
        } catch (err) {
            next(err);
        }
    },

    deleteProduct: (req, res, next) => {
        try {
            const { id } = req.params;
            let sellerId = req.query.sellerId || req.body.sellerId;
            if (req.user) {
                const seller = SellerModel.findByUserId(req.user.id);
                if (seller) sellerId = seller.id;
            }
            if (!sellerId) {
                sellerId = 'seller-demo-1';
            }

            SellerService.deleteSellerProduct(sellerId, id);
            return sendSuccess(res, { id }, 'Seller product removed successfully');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = SellerController;
