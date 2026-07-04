const express = require('express');
const { reportIncident, getAllIncidents, verifyIncident } = require('../controllers/incidentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', protect, upload.single('photo'), reportIncident);
router.get('/', protect, authorize('admin'), getAllIncidents);
router.patch('/:id/verify', protect, authorize('admin'), verifyIncident);

module.exports = router;