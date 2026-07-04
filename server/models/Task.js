const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    skillRequired: {
      type: String,
      enum: ['driver', 'cooking', 'medical', 'bike', 'general help'],
    },
    location: { type: String, trim: true }, // plain address text is enough here

    assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    status: {
      type: String,
      enum: ['unassigned', 'pending acceptance', 'accepted', 'declined', 'completed'],
      default: 'unassigned',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);