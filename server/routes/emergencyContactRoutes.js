const express = require('express');
const {
  createContact,
  updateContact,
  deleteContact,
  getAllContacts,
} = require('../controllers/emergencyContactController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllContacts); // public needs these without logging in

router.post('/', protect, authorize('admin'), createContact);
router.put('/:id', protect, authorize('admin'), updateContact);
router.delete('/:id', protect, authorize('admin'), deleteContact);

module.exports = router;