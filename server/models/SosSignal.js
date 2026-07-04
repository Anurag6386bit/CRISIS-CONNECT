const mongoose = require('mongoose');

const sosSignalSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true, maxlength: 500 },

    // GeoJSON point - required format for Mongo's geospatial queries
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },

    status: {
      type: String,
      enum: ['pending', 'dispatched', 'resolved', 'cancelled'],
      default: 'pending',
    },

    assignedTeam: { type: String, trim: true }, // free text for now - "Team Alpha", "Ambulance 3" etc
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },

    // bumped on every status change so the frontend can detect stale data
    // and avoid double-dispatch on a slow connection
    version: { type: Number, default: 0 },
  },
  { timestamps: true }
);

sosSignalSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('SosSignal', sosSignalSchema);