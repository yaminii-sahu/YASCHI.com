const SettingsModel = require('../models/settingsModel');
const { sendSuccess } = require('../utils/apiResponse');

const SettingsController = {
    getHero: (req, res, next) => {
        try {
            const hero = SettingsModel.getHero();
            return sendSuccess(res, hero, 'Hero settings retrieved', 200, {
                settings: hero // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    },

    updateHero: (req, res, next) => {
        try {
            const updated = SettingsModel.updateHero(req.body);
            return sendSuccess(res, updated, 'Hero settings updated successfully', 200, {
                settings: updated // backwards-compatible alias
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = SettingsController;
