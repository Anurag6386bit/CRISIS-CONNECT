const EmergencyContact = require('../models/EmergencyContact');

async function createContact(req, res) {
  try {
    const contact = await EmergencyContact.create(req.body);
    res.status(201).json(contact);
  } catch (err) {
    res.status(500).json({ message: 'Could not create contact', error: err.message });
  }
}

async function updateContact(req, res) {
  try {
    const contact = await EmergencyContact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: 'Could not update contact', error: err.message });
  }
}

async function deleteContact(req, res) {
  try {
    await EmergencyContact.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete contact', error: err.message });
  }
}

async function getAllContacts(req, res) {
  try {
    const contacts = await EmergencyContact.find();
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch contacts', error: err.message });
  }
}

module.exports = { createContact, updateContact, deleteContact, getAllContacts };