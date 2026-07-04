const ResourceNeed = require('../models/ResourceNeed');

async function createResourceNeed(req, res) {
  try {
    const { resourceType, description, quantityNeeded, lat, lng } = req.body;

    const need = await ResourceNeed.create({
      requestedBy: req.user._id,
      resourceType,
      description,
      quantityNeeded,
      location: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
    });

    res.status(201).json(need);
  } catch (err) {
    res.status(500).json({ message: 'Could not post resource need', error: err.message });
  }
}

// admins view all of them, but support filtering by type/status since this
// list can get long fast during an actual disaster
async function getAllResourceNeeds(req, res) {
  try {
    const { resourceType, status } = req.query;
    const filter = {};
    if (resourceType) filter.resourceType = resourceType;
    if (status) filter.status = status;

    const needs = await ResourceNeed.find(filter)
      .populate('requestedBy', 'name mobile')
      .sort({ createdAt: -1 });

    res.json(needs);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch resource needs', error: err.message });
  }
}

async function updateResourceNeedStatus(req, res) {
  try {
    const { status } = req.body;
    const need = await ResourceNeed.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!need) {
      return res.status(404).json({ message: 'Resource need not found' });
    }
    res.json(need);
  } catch (err) {
    res.status(500).json({ message: 'Could not update resource need', error: err.message });
  }
}

module.exports = { createResourceNeed, getAllResourceNeeds, updateResourceNeedStatus };