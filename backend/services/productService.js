const ProductModel = require('../models/productModel');
const { AppError } = require('../utils/apiResponse');

const ProductService = {
    getProducts: (query = {}) => {
        const page = Math.max(1, parseInt(query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 50));

        const filter = {
            category: query.category,
            search: query.search || query.q,
            minPrice: query.minPrice,
            maxPrice: query.maxPrice,
            inStock: query.inStock,
            featured: query.featured,
            deals: query.deals,
            sort: query.sort,
            page,
            limit
        };

        const products = ProductModel.findAll(filter);
        const total = ProductModel.countAll(filter);
        const totalPages = Math.ceil(total / limit) || 1;

        return {
            products,
            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        };
    },

    getProductByIdOrSlug: (idOrSlug) => {
        if (!idOrSlug) {
            throw new AppError('Product ID or slug is required', 400);
        }
        const product = ProductModel.findByIdOrSlug(idOrSlug);
        if (!product) {
            throw new AppError('Product not found', 404);
        }
        return product;
    },

    searchProducts: (term, limit = 50) => {
        if (!term || typeof term !== 'string' || !term.trim()) {
            return { count: 0, products: [] };
        }
        const cleanTerm = term.trim();
        const products = ProductModel.findAll({ search: cleanTerm, limit });
        return {
            count: products.length,
            term: cleanTerm,
            products
        };
    },

    getProductsByCategory: (category) => {
        if (!category) {
            throw new AppError('Category is required', 400);
        }
        return ProductModel.findByCategory(category);
    },

    createProduct: (data) => {
        if (!data.name || !data.category || data.price === undefined) {
            throw new AppError('Product name, category, and price are required', 400);
        }
        return ProductModel.create(data);
    },

    updateProduct: (id, data) => {
        const updated = ProductModel.update(id, data);
        if (!updated) {
            throw new AppError('Product not found', 404);
        }
        return updated;
    },

    deleteProduct: (id) => {
        const deleted = ProductModel.delete(id);
        if (!deleted) {
            throw new AppError('Product not found', 404);
        }
        return true;
    }
};

module.exports = ProductService;
