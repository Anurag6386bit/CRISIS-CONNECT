const mongoose = require('mongoose');

const crisisUpdateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['flood', 'earthquake', 'fire', 'cyclone', 'landslide', 'other'],
      default: 'other',
    },
    description: { type: String, required: true },

    evacuationRoute: { type: String }, // plain text directions, kept simple on purpose
    affectedArea: {
      center: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number] },
      },
      radiusKm: { type: Number, default: 5 }, // the "geo circumference" from the spec
    },

    incidentMapUrl: { type: String }, // link or uploaded image of the incident map
    situationReport: { type: String },

    status: {
      type: String,
      enum: ['active', 'monitoring', 'resolved'],
      default: 'active',
    },

    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

crisisUpdateSchema.index({ 'affectedArea.center': '2dsphere' });

module.exports = mongoose.model('CrisisUpdate', crisisUpdateSchema);