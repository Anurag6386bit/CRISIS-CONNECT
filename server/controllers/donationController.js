const DonationDetails = require('../models/DonationDetails');

async function setDonationDetails(req, res) {
  try {
    // deactivate any previous record, then create a fresh one - keeps a simple history
    // instead of mutating the same row every time the bank details change
    await DonationDetails.updateMany({}, { isActive: false });

    const details = await DonationDetails.create({
      ...req.body,
      qrCodeImage: req.file ? `/uploads/${req.file.filename}` : undefined,
    });

    res.status(201).json(details);
  } catch (err) {
    res.status(500).json({ message: 'Could not save donation details', error: err.message });
  }
}

async function getActiveDonationDetails(req, res) {
  try {
    const details = await DonationDetails.findOne({ isActive: true }).sort({ createdAt: -1 });
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch donation details', error: err.message });
  }
}

module.exports = { setDonationDetails, getActiveDonationDetails };