const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guest',
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  comments: String,
  category: {
    type: String,
    enum: ['room', 'service', 'food', 'cleanliness', 'staff', 'other'],
    default: 'other'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

feedbackSchema.index({ rating: 1, category: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);


