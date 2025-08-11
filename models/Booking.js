const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingNumber: {
    type: String,
    required: true,
    unique: true
  },
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guest',
    required: true
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  checkInDate: {
    type: Date,
    required: true
  },
  checkOutDate: {
    type: Date,
    required: true
  },
  numberOfGuests: {
    adults: {
      type: Number,
      required: true,
      min: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  status: {
    type: String,
    enum: ['confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'],
    default: 'confirmed'
  },
  payment: {
    method: {
      type: String,
      enum: ['cash', 'credit_card', 'debit_card', 'online', 'upi'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending'
    },
    amount: {
      type: Number,
      required: true
    },
    advanceAmount: {
      type: Number,
      default: 0
    },
    paidAmount: {
      type: Number,
      default: 0
    }
  },
  specialRequests: String,
  cancellationReason: String,
  cancellationDate: Date,
  cancellationCharge: {
    type: Number,
    default: 0
  },
  checkInDetails: {
    actualCheckInTime: Date,
    checkedInBy: String,
    roomKeyIssued: {
      type: Boolean,
      default: false
    },
    welcomeDrink: {
      type: Boolean,
      default: false
    },
    roomTour: {
      type: Boolean,
      default: false
    }
  },
  checkOutDetails: {
    actualCheckOutTime: Date,
    checkedOutBy: String,
    roomKeyReturned: {
      type: Boolean,
      default: false
    },
    finalBillAmount: Number,
    additionalCharges: [{
      description: String,
      amount: Number
    }],
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comments: String
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
bookingSchema.index({ bookingNumber: 1 });
bookingSchema.index({ guest: 1 });
bookingSchema.index({ room: 1 });
bookingSchema.index({ checkInDate: 1 });
bookingSchema.index({ checkOutDate: 1 });
bookingSchema.index({ status: 1 });

// Pre-save middleware to generate booking number
bookingSchema.pre('save', function(next) {
  if (!this.bookingNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.bookingNumber = `BK${year}${month}${day}${random}`;
  }
  next();
});

// Virtual for calculating total nights
bookingSchema.virtual('totalNights').get(function() {
  if (this.checkInDate && this.checkOutDate) {
    const diffTime = Math.abs(this.checkOutDate - this.checkInDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Virtual for calculating total amount
bookingSchema.virtual('totalAmount').get(function() {
  return this.payment.amount;
});

module.exports = mongoose.model('Booking', bookingSchema); 