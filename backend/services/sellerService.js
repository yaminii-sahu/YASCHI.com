const SellerModel = require('../models/sellerModel');
const ProductModel = require('../models/productModel');
const UserModel = require('../models/userModel');
const { AppError } = require('../utils/apiResponse');

const SellerService = {
    registerSeller: (userId, data) => {
        if (!data.brandName || !data.founderName || !data.email || !data.category) {
            throw new AppError('Brand name, founder name, email, and department are required', 400);
        }

        const cleanEmail = data.email.trim().toLowerCase();
        const existing = SellerModel.findByEmail(cleanEmail);
        if (existing) {
            throw new AppError('A seller atelier with this email is already registered', 409);
        }

        const seller = SellerModel.create({
            userId: userId || null,
            brandName: data.brandName.trim(),
            founderName: data.founderName.trim(),
            email: cleanEmail,
            phone: data.phone || '',
            portfolioUrl: data.portfolioUrl || '',
            category: data.category.trim().toLowerCase(),
            bio: data.bio || '',
            status: 'active'
        });

        // Upgrade user role if userId provided
        if (userId) {
            UserModel.update(userId, { role: 'artisan' });
        }

        return seller;
    },

    getSellerProfile: (userId) => {
        if (!userId) {
            throw new AppError('User ID required', 400);
        }
        const seller = SellerModel.findByUserId(userId);
        if (!seller) {
            throw new AppError('Seller profile not found for this user', 404);
        }
        return seller;
    },

    getSellerProducts: (sellerId) => {
        if (!sellerId) {
            throw new AppError('Seller ID required', 400);
        }
        return SellerModel.getProducts(sellerId);
    },

    createSellerProduct: (sellerId, productData) => {
        if (!productData.name || !productData.category || productData.price === undefined) {
            throw new AppError('Title, category, and price are required', 400);
        }

        const data = {
            ...productData,
            sellerId,
            badge: productData.badge || 'Artisan Drop',
            featured: productData.featured !== undefined ? productData.featured : true,
            isPublished: true
        };

        return ProductModel.create(data);
    },

    updateSellerProduct: (sellerId, productId, updateData) => {
        const product = ProductModel.findByIdOrSlug(productId);
        if (!product) {
            throw new AppError('Product not found', 404);
        }

        // Ownership validation: seller can only edit their own products
        if (product.sellerId !== sellerId) {
            throw new AppError('You are not authorized to modify this product', 403);
        }

        return ProductModel.update(product.id, updateData);
    },

    deleteSellerProduct: (sellerId, productId) => {
        const product = ProductModel.findByIdOrSlug(productId);
        if (!product) {
            throw new AppError('Product not found', 404);
        }

        // Ownership validation: seller can only delete their own products
        if (product.sellerId !== sellerId) {
            throw new AppError('You are not authorized to delete this product', 403);
        }

        return ProductModel.delete(product.id);
    }
};

module.exports = SellerService;
