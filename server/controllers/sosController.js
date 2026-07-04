const SosSignal = require('../models/SosSignal');

// public user hits this when they press the SOS button
// req.app.get('io') gives us the socket.io instance set up in server.js
async function sendSos(req, res) {
  try {
    const { lat, lng, message } = req.body;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Location is required to send an SOS' });
    }

    const signal = await SosSignal.create({
      sender: req.user._id,
      message,
      location: { type: 'Point', coordinates: [lng, lat] },
    });

    const populated = await signal.populate('sender', 'name mobile');

    // push it to every admin watching the dashboard right now, no refresh needed
    const io = req.app.get('io');
    io.to('admin-room').emit('new-sos', populated);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Could not send SOS signal', error: err.message });
  }
}

// admin dashboard feed - newest first, with sender info attached
async function getAllSos(req, res) {
  try {
    const signals = await SosSignal.find()
      .populate('sender', 'name mobile')
      .sort({ createdAt: -1 });
    res.json(signals);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch SOS signals', error: err.message });
  }
}

// this is the one place two admins could collide - both opening the same
// pending signal at the same time and both clicking "dispatch". findOneAndUpdate
// with status: 'pending' in the filter makes this atomic at the database level:
// whichever request reaches Mongo first wins, and the second one gets matchedCount 0
// instead of silently overwriting the first admin's assignment
async function dispatchTeam(req, res) {
  try {
    const { teamName } = req.body;
    const { id } = req.params;

    const updated = await SosSignal.findOneAndUpdate(
      { _id: id, status: 'pending' }, // condition guards against a second dispatch
      {
        status: 'dispatched',
        assignedTeam: teamName,
        assignedBy: req.user._id,
        $inc: { version: 1 },
      },
      { new: true }
    ).populate('sender', 'name mobile');

    if (!updated) {
      // either it doesn't exist, or someone else already dispatched it first
      return res.status(409).json({
        message: 'This signal was already handled by another admin or does not exist',
      });
    }

    const io = req.app.get('io');
    io.to('admin-room').emit('sos-updated', updated);

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Could not dispatch team', error: err.message });
  }
}

async function updateSosStatus(req, res) {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const validTransitions = ['resolved', 'cancelled'];
    if (!validTransitions.includes(status)) {
      return res.status(400).json({ message: 'Invalid status update' });
    }

    const updated = await SosSignal.findByIdAndUpdate(
      id,
      {
        status,
        resolvedAt: status === 'resolved' ? new Date() : undefined,
        $inc: { version: 1 },
      },
      { new: true }
    ).populate('sender', 'name mobile');

    if (!updated) {
      return res.status(404).json({ message: 'Signal not found' });
    }

    const io = req.app.get('io');
    io.to('admin-room').emit('sos-updated', updated);

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Could not update signal status', error: err.message });
  }
}

module.exports = { sendSos, getAllSos, dispatchTeam, updateSosStatus };