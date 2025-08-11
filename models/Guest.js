const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema({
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
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  idProof: {
    type: {
      type: String,
      enum: ['passport', 'driving_license', 'national_id', 'aadhar'],
      required: true
    },
    number: {
      type: String,
      required: true,
      unique: true
    },
    expiryDate: Date
  },
  preferences: {
    roomType: {
      type: String,
      enum: ['single', 'double', 'suite', 'deluxe'],
      default: 'single'
    },
    floor: {
      type: String,
      enum: ['low', 'high', 'any'],
      default: 'any'
    },
    smoking: {
      type: Boolean,
      default: false
    },
    specialRequests: String
  },
  stayHistory: [{
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    checkInDate: Date,
    checkOutDate: Date,
    roomNumber: String,
    totalAmount: Number,
    status: {
      type: String,
      enum: ['completed', 'cancelled', 'no_show'],
      default: 'completed'
    }
  }],
  loyaltyPoints: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
guestSchema.index({ email: 1 });
guestSchema.index({ 'idProof.number': 1 });
guestSchema.index({ phone: 1 });

module.exports = mongoose.model('Guest', guestSchema); 