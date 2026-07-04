const Shelter = require('../models/Shelter');

async function createShelter(req, res) {
  try {
    const { name, type, address, contactNumber, lat, lng, capacity, amenities, operatingHours } = req.body;

    const shelter = await Shelter.create({
      name,
      type,
      address,
      contactNumber,
      location: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      capacity,
      amenities: amenities ? JSON.parse(amenities) : undefined,
      operatingHours,
      photo: req.file ? `/uploads/${req.file.filename}` : undefined,
      createdBy: req.user._id,
    });

    res.status(201).json(shelter);
  } catch (err) {
    res.status(500).json({ message: 'Could not create shelter', error: err.message });
  }
}

async function updateShelter(req, res) {
  try {
    const updates = { ...req.body };

    if (updates.lat && updates.lng) {
      updates.location = { type: 'Point', coordinates: [Number(updates.lng), Number(updates.lat)] };
      delete updates.lat;
      delete updates.lng;
    }
    if (updates.amenities) {
      updates.amenities = JSON.parse(updates.amenities);
    }
    if (req.file) {
      updates.photo = `/uploads/${req.file.filename}`;
    }

    const shelter = await Shelter.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!shelter) {
      return res.status(404).json({ message: 'Shelter not found' });
    }
    res.json(shelter);
  } catch (err) {
    res.status(500).json({ message: 'Could not update shelter', error: err.message });
  }
}

async function deleteShelter(req, res) {
  try {
    const shelter = await Shelter.findByIdAndDelete(req.params.id);
    if (!shelter) {
      return res.status(404).json({ message: 'Shelter not found' });
    }
    res.json({ message: 'Shelter deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete shelter', error: err.message });
  }
}

async function getAllShelters(req, res) {
  try {
    const shelters = await Shelter.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(shelters);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch shelters', error: err.message });
  }
}

// the actual geo-search feature: find shelters within radiusKm of the user,
// optionally filtered by type, sorted nearest first by Mongo itself
async function findNearbyShelters(req, res) {
  try {
    const { lat, lng, radiusKm = 10, type, q } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'lat and lng query params are required' });
    }

    const filter = {
      isActive: true,
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: Number(radiusKm) * 1000, // mongo wants meters
        },
      },
    };

    if (type) filter.type = type;
    if (q) filter.$text = { $search: q };

    const shelters = await Shelter.find(filter);
    res.json(shelters);
  } catch (err) {
    res.status(500).json({ message: 'Could not search shelters', error: err.message });
  }
}

module.exports = { createShelter, updateShelter, deleteShelter, getAllShelters, findNearbyShelters };