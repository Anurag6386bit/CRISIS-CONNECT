const express = require('express');
const {
  createShelter,
  updateShelter,
  deleteShelter,
  getAllShelters,
  findNearbyShelters,
} = require('../controllers/shelterController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// public, no auth needed - anyone fleeing a disaster should be able to find shelter
router.get('/nearby', findNearbyShelters);
router.get('/', getAllShelters);

router.post('/', protect, authorize('admin'), upload.single('photo'), createShelter);
router.put('/:id', protect, authorize('admin'), upload.single('photo'), updateShelter);
router.delete('/:id', protect, authorize('admin'), deleteShelter);

module.exports = router;