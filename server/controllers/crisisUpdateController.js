const CrisisUpdate = require('../models/CrisisUpdate');

async function createUpdate(req, res) {
  try {
    const { title, type, description, evacuationRoute, lat, lng, radiusKm, situationReport } = req.body;

    const update = await CrisisUpdate.create({
      title,
      type,
      description,
      evacuationRoute,
      situationReport,
      affectedArea: lat && lng ? {
        center: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        radiusKm: radiusKm || 5,
      } : undefined,
      incidentMapUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      postedBy: req.user._id,
    });

    const io = req.app.get('io');
    io.emit('new-crisis-update', update); // everyone gets this, not just admins

    res.status(201).json(update);
  } catch (err) {
    res.status(500).json({ message: 'Could not post crisis update', error: err.message });
  }
}

async function updateUpdate(req, res) {
  try {
    const update = await CrisisUpdate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!update) {
      return res.status(404).json({ message: 'Update not found' });
    }
    res.json(update);
  } catch (err) {
    res.status(500).json({ message: 'Could not edit update', error: err.message });
  }
}

async function deleteUpdate(req, res) {
  try {
    const update = await CrisisUpdate.findByIdAndDelete(req.params.id);
    if (!update) {
      return res.status(404).json({ message: 'Update not found' });
    }
    res.json({ message: 'Update deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete update', error: err.message });
  }
}

async function getAllUpdates(req, res) {
  try {
    const updates = await CrisisUpdate.find().sort({ createdAt: -1 });
    res.json(updates);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch updates', error: err.message });
  }
}

module.exports = { createUpdate, updateUpdate, deleteUpdate, getAllUpdates };