const CategoryModel = require('../models/categoryModel');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const CategoryController = {
    getCategories: (req, res, next) => {
        try {
            const categories = CategoryModel.findAll();
            return sendSuccess(res, categories, 'Categories retrieved successfully', 200, {
                count: categories.length,
                categories // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    getCategoryByIdOrSlug: (req, res, next) => {
        try {
            const { category } = req.params;
            const item = CategoryModel.findByIdOrSlug(category);
            if (!item) {
                throw new AppError('Category not found', 404);
            }
            return sendSuccess(res, item, 'Category details retrieved');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = CategoryController;
