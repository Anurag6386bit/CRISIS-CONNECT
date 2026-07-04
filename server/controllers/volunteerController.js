const User = require('../models/User');

// an existing public user "becomes" a volunteer by filling this form,
// rather than creating a second account
async function registerAsVolunteer(req, res) {
  try {
    const { locality, skills } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { role: 'volunteer', locality, skills },
      { new: true }
    );

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Could not register as volunteer', error: err.message });
  }
}

async function getAllVolunteers(req, res) {
  try {
    const { skill, locality } = req.query;
    const filter = { role: 'volunteer' };
    if (skill) filter.skills = skill;
    if (locality) filter.locality = new RegExp(locality, 'i');

    const volunteers = await User.find(filter).select('-password');
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch volunteers', error: err.message });
  }
}

module.exports = { registerAsVolunteer, getAllVolunteers };