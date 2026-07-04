const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['medical', 'temporary housing', 'food distribution', 'general'],
      default: 'general',
    },
    address: { type: String, required: true, trim: true },
    contactNumber: { type: String, required: true },

    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },

    capacity: { type: Number, required: true, min: 0 },
    occupied: { type: Number, default: 0, min: 0 },

    amenities: {
      food: { type: Boolean, default: false },
      water: { type: Boolean, default: false },
      medical: { type: Boolean, default: false },
      electricity: { type: Boolean, default: false },
    },

    operatingHours: { type: String, default: '24/7' },
    photo: { type: String }, // path to uploaded image, set by multer
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

shelterSchema.index({ location: '2dsphere' });
// text index lets the search bar match on name/address without a separate search service
shelterSchema.index({ name: 'text', address: 'text' });

module.exports = mongoose.model('Shelter', shelterSchema);