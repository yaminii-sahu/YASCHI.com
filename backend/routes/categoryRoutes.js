const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController');
const ProductController = require('../controllers/productController');

router.get('/', CategoryController.getCategories);
router.get('/:category', CategoryController.getCategoryByIdOrSlug);
router.get('/:category/products', ProductController.getProductsByCategory);

module.exports = router;
