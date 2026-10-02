const ReviewModel = require('../models/reviewModel');
const ProductModel = require('../models/productModel');
const { getUserId } = require('../utils/session');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const ReviewController = {
    getByProductId: (req, res, next) => {
        try {
            const productId = req.params.id || req.params.productId || req.query.productId;
            if (!productId) {
                throw new AppError('Product ID is required', 400);
            }
            const reviews = ReviewModel.findByProductId(productId);
            return sendSuccess(res, reviews, 'Reviews retrieved successfully', 200, {
                count: reviews.length
            });
        } catch (err) {
            next(err);
        }
    },

    createReview: (req, res, next) => {
        try {
            const productId = req.params.id || req.params.productId || req.body.productId;
            const { reviewerName, rating, comment } = req.body;

            if (!productId) {
                throw new AppError('Product ID is required', 400);
            }
            if (!reviewerName || !comment) {
                throw new AppError('Reviewer name and comment are required', 400);
            }

            const numRating = parseInt(rating, 10);
            if (isNaN(numRating) || numRating < 1 || numRating > 5) {
                throw new AppError('Rating must be an integer between 1 and 5', 400);
            }

            const product = ProductModel.findByIdOrSlug(productId);
            if (!product) {
                throw new AppError('Product not found', 404);
            }

            const userId = getUserId(req);
            const review = ReviewModel.create({
                productId: product.id,
                userId,
                reviewerName,
                rating: numRating,
                comment,
                isVerified: 1
            });

            return sendSuccess(res, review, 'Review submitted successfully', 201);
        } catch (err) {
            next(err);
        }
    }
};

module.exports = ReviewController;
