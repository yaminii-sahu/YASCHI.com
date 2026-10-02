const ProductService = require('../services/productService');
const { sendSuccess } = require('../utils/apiResponse');

const ProductController = {
    getProducts: (req, res, next) => {
        try {
            const result = ProductService.getProducts(req.query);
            return sendSuccess(res, result.products, 'Products retrieved successfully', 200, {
                count: result.products.length,
                products: result.products, // backwards-compatible alias
                pagination: result.pagination
            });
        } catch (err) {
            next(err);
        }
    },

    getProductById: (req, res, next) => {
        try {
            const { id } = req.params;
            const product = ProductService.getProductByIdOrSlug(id);
            return sendSuccess(res, product, 'Product retrieved successfully', 200, {
                product // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    searchProducts: (req, res, next) => {
        try {
            const query = req.query.q || req.query.search || '';
            const limit = parseInt(req.query.limit, 10) || 50;
            const result = ProductService.searchProducts(query, limit);
            return sendSuccess(res, result.products, `Found ${result.count} matching products`, 200, {
                count: result.count,
                term: result.term,
                products: result.products // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    getProductsByCategory: (req, res, next) => {
        try {
            const { category } = req.params;
            const products = ProductService.getProductsByCategory(category);
            return sendSuccess(res, products, `Products in category "${category}"`, 200, {
                count: products.length,
                category,
                products // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    createProduct: (req, res, next) => {
        try {
            const product = ProductService.createProduct(req.body);
            return sendSuccess(res, product, 'Product created successfully', 201, {
                product // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    updateProduct: (req, res, next) => {
        try {
            const { id } = req.params;
            const product = ProductService.updateProduct(id, req.body);
            return sendSuccess(res, product, 'Product updated successfully', 200, {
                product // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    deleteProduct: (req, res, next) => {
        try {
            const { id } = req.params;
            ProductService.deleteProduct(id);
            return sendSuccess(res, { id }, 'Product deleted successfully');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = ProductController;
