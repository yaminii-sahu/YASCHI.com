const GiftCardService = require('../services/giftCardService');
const { sendSuccess } = require('../utils/apiResponse');

const GiftCardController = {
    createGiftCard: (req, res, next) => {
        try {
            const card = GiftCardService.createGiftCard(req.body);
            return sendSuccess(res, card, 'Gift card generated successfully', 201);
        } catch (err) {
            next(err);
        }
    },

    validateGiftCard: (req, res, next) => {
        try {
            const { code } = req.params;
            const card = GiftCardService.validateGiftCard(code);
            return sendSuccess(res, card, 'Gift card is valid');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = GiftCardController;
