const express = require('express');
const { setDonationDetails, getActiveDonationDetails } = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getActiveDonationDetails); // public views where to donate

router.post('/', protect, authorize('admin'), upload.single('qrCode'), setDonationDetails);

module.exports = router;