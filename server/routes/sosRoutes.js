const express = require('express');
const { sendSos, getAllSos, dispatchTeam, updateSosStatus } = require('../controllers/sosController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, sendSos); // any logged in user can send an SOS
router.get('/', protect, authorize('admin'), getAllSos);
router.patch('/:id/dispatch', protect, authorize('admin'), dispatchTeam);
router.patch('/:id/status', protect, authorize('admin'), updateSosStatus);

module.exports = router;