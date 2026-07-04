const Incident = require('../models/Incident');

async function reportIncident(req, res) {
  try {
    const { description, lat, lng } = req.body;

    const incident = await Incident.create({
      reportedBy: req.user._id,
      description,
      location: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      photo: req.file ? `/uploads/${req.file.filename}` : undefined,
    });

    const io = req.app.get('io');
    io.to('admin-room').emit('new-incident', incident);

    res.status(201).json(incident);
  } catch (err) {
    res.status(500).json({ message: 'Could not report incident', error: err.message });
  }
}

async function getAllIncidents(req, res) {
  try {
    const incidents = await Incident.find()
      .populate('reportedBy', 'name mobile')
      .sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch incidents', error: err.message });
  }
}

async function verifyIncident(req, res) {
  try {
    const { verificationStatus } = req.body; // 'verified' or 'rejected'

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true }
    );

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.json(incident);
  } catch (err) {
    res.status(500).json({ message: 'Could not update incident', error: err.message });
  }
}

module.exports = { reportIncident, getAllIncidents, verifyIncident };