const express = require('express');
const router = express.Router();
const ReviewController = require('../controllers/reviewController');
const { optionalAuth } = require('../middleware/auth');

router.get('/', ReviewController.getByProductId);
router.post('/', optionalAuth, ReviewController.createReview);

module.exports = router;
