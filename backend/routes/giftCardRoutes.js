const express = require('express');
const router = express.Router();
const GiftCardController = require('../controllers/giftCardController');

router.post('/', GiftCardController.createGiftCard);
router.get('/:code', GiftCardController.validateGiftCard);

module.exports = router;
