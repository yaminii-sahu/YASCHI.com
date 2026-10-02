const express = require('express');
const router = express.Router();
const SettingsController = require('../controllers/settingsController');

router.get('/hero', SettingsController.getHero);
router.put('/hero', SettingsController.updateHero);

module.exports = router;
