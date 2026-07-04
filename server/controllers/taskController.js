const Task = require('../models/Task');

async function createTask(req, res) {
  try {
    const { title, description, skillRequired, location, assignedVolunteer } = req.body;

    const task = await Task.create({
      title,
      description,
      skillRequired,
      location,
      assignedVolunteer: assignedVolunteer || undefined,
      assignedBy: req.user._id,
      status: assignedVolunteer ? 'pending acceptance' : 'unassigned',
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not create task', error: err.message });
  }
}

async function getAllTasks(req, res) {
  try {
    const tasks = await Task.find()
      .populate('assignedVolunteer', 'name mobile skills')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch tasks', error: err.message });
  }
}

// volunteer's own task list
async function getMyTasks(req, res) {
  try {
    const tasks = await Task.find({ assignedVolunteer: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch your tasks', error: err.message });
  }
}

// volunteer accepting/declining - guard so they can only act on their own task
async function respondToTask(req, res) {
  try {
    const { response } = req.body; // 'accepted' or 'declined'

    const task = await Task.findOne({ _id: req.params.id, assignedVolunteer: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found or not assigned to you' });
    }

    task.status = response;
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not update task response', error: err.message });
  }
}

module.exports = { createTask, getAllTasks, getMyTasks, respondToTask };