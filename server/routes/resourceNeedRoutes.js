const express = require('express');
const {
  createResourceNeed,
  getAllResourceNeeds,
  updateResourceNeedStatus,
} = require('../controllers/resourceNeedController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createResourceNeed);
router.get('/', protect, authorize('admin'), getAllResourceNeeds);
router.patch('/:id/status', protect, authorize('admin'), updateResourceNeedStatus);

module.exports = router;