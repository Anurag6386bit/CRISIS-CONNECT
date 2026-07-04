const mongoose = require('mongoose');

const resourceNeedSchema = new mongoose.Schema(
  {
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resourceType: {
      type: String,
      enum: ['food', 'water', 'medical', 'clothing', 'shelter', 'other'],
      required: true,
    },
    description: { type: String, trim: true },
    quantityNeeded: { type: String, trim: true }, // free text - "50 blankets", "for 10 people" etc

    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },

    status: {
      type: String,
      enum: ['open', 'in progress', 'fulfilled'],
      default: 'open',
    },
  },
  { timestamps: true }
);

resourceNeedSchema.index({ location: '2dsphere' });
// supports filtering "show me all open medical requests" efficiently
resourceNeedSchema.index({ resourceType: 1, status: 1 });

module.exports = mongoose.model('ResourceNeed', resourceNeedSchema);