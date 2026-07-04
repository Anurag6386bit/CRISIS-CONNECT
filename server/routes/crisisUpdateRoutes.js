const express = require('express');
const {
  createUpdate,
  updateUpdate,
  deleteUpdate,
  getAllUpdates,
} = require('../controllers/crisisUpdateController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getAllUpdates); // public can view, no auth required

router.post('/', protect, authorize('admin'), upload.single('incidentMap'), createUpdate);
router.put('/:id', protect, authorize('admin'), updateUpdate);
router.delete('/:id', protect, authorize('admin'), deleteUpdate);

module.exports = router;