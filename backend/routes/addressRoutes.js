const express = require('express');
const router = express.Router();
const AddressController = require('../controllers/addressController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', AddressController.getAddresses);
router.post('/', AddressController.createAddress);
router.delete('/:id', AddressController.deleteAddress);

module.exports = router;
