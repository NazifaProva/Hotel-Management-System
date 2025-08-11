const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['single', 'double', 'suite', 'deluxe'],
    required: true
  },
  floor: {
    type: Number,
    required: true
  },
  rate: {
    baseRate: {
      type: Number,
      required: true
    },
    weekendRate: {
      type: Number,
      required: true
    },
    holidayRate: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'reserved', 'cleaning'],
    default: 'available'
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  amenities: [{
    type: String,
    enum: [
      'wifi', 'tv', 'ac', 'heating', 'minibar', 'room_service',
      'balcony', 'ocean_view', 'mountain_view', 'city_view',
      'bathtub', 'shower', 'work_desk', 'sofa', 'kitchen'
    ]
  }],
  features: {
    smoking: {
      type: Boolean,
      default: false
    },
    accessible: {
      type: Boolean,
      default: false
    },
    connecting: {
      type: Boolean,
      default: false
    }
  },
  currentBooking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    default: null
  },
  lastCleaned: {
    type: Date,
    default: Date.now
  },
  maintenanceNotes: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
roomSchema.index({ roomNumber: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ type: 1 });
roomSchema.index({ floor: 1 });

// Virtual for current rate calculation
roomSchema.virtual('currentRate').get(function() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  
  // Weekend rates (Friday, Saturday)
  if (dayOfWeek === 5 || dayOfWeek === 6) {
    return this.rate.weekendRate;
  }
  
  // Check if it's a holiday (you can implement holiday logic here)
  // For now, return base rate
  return this.rate.baseRate;
});

module.exports = mongoose.model('Room', roomSchema); 