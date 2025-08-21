const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['receptionist', 'housekeeper', 'manager', 'chef', 'maintenance', 'admin'],
    required: true
  },
  salary: {
    type: Number,
    required: true,
    min: 0
  },
  shift: {
    startTime: {
      type: String,
      default: '09:00'
    },
    endTime: {
      type: String,
      default: '17:00'
    },
    days: [{
      type: String,
      enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
    }]
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  dateJoined: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

staffSchema.index({ email: 1 });
staffSchema.index({ role: 1 });

module.exports = mongoose.model('Staff', staffSchema);


