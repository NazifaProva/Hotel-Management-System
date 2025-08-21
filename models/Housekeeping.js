const mongoose = require('mongoose');

const housekeepingSchema = new mongoose.Schema({
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  taskType: {
    type: String,
    enum: ['cleaning', 'linen_change', 'turndown', 'restock_minibar', 'deep_cleaning'],
    required: true
  },
  scheduledAt: {
    type: Date,
    required: true
  },
  completedAt: Date,
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  },
  notes: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

housekeepingSchema.index({ room: 1, scheduledAt: 1 });
housekeepingSchema.index({ status: 1 });

module.exports = mongoose.model('Housekeeping', housekeepingSchema);


