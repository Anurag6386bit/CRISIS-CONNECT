const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema(
  {
    serviceName: { type: String, required: true, trim: true }, // "Police", "Ambulance", "Fire Brigade"
    phoneNumber: { type: String, required: true },
    whatsappNumber: { type: String },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmergencyContact', emergencyContactSchema);