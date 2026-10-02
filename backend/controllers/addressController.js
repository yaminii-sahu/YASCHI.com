const AddressModel = require('../models/addressModel');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const AddressController = {
    getAddresses: (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError('Authentication required', 401);
            }
            const addresses = AddressModel.findByUserId(req.user.id);
            return sendSuccess(res, addresses, 'Addresses retrieved successfully');
        } catch (err) {
            next(err);
        }
    },

    createAddress: (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError('Authentication required', 401);
            }
            const { fullName, phone, streetAddress, city, state, pincode, country, isDefault } = req.body;
            if (!fullName || !phone || !streetAddress || !city || !state || !pincode) {
                throw new AppError('Full name, phone, street address, city, state, and pincode are required', 400);
            }

            const address = AddressModel.create({
                userId: req.user.id,
                fullName,
                phone,
                streetAddress,
                city,
                state,
                pincode,
                country,
                isDefault
            });

            return sendSuccess(res, address, 'Address added successfully', 201);
        } catch (err) {
            next(err);
        }
    },

    deleteAddress: (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError('Authentication required', 401);
            }
            const { id } = req.params;
            AddressModel.delete(id, req.user.id);
            return sendSuccess(res, { id }, 'Address deleted successfully');
        } catch (err) {
            next(err);
        }
    }
};

module.exports = AddressController;
