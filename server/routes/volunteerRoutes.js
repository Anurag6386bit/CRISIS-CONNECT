const express = require('express');
const { registerAsVolunteer, getAllVolunteers } = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/register', protect, registerAsVolunteer);
router.get('/', protect, authorize('admin'), getAllVolunteers);

module.exports = router;