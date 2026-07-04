const express = require('express');
const { createTask, getAllTasks, getMyTasks, respondToTask } = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('admin'), createTask);
router.get('/', protect, authorize('admin'), getAllTasks);
router.get('/mine', protect, authorize('volunteer'), getMyTasks);
router.patch('/:id/respond', protect, authorize('volunteer'), respondToTask);

module.exports = router;