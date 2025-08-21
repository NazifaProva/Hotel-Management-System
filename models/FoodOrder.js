const mongoose = require('mongoose');

const foodOrderSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    priceAtOrder: {
      type: Number,
      required: true
    }
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['placed', 'preparing', 'delivered', 'cancelled'],
    default: 'placed'
  },
  placedAt: {
    type: Date,
    default: Date.now
  },
  deliveredAt: Date,
  notes: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

foodOrderSchema.index({ booking: 1 });
foodOrderSchema.index({ status: 1 });

module.exports = mongoose.model('FoodOrder', foodOrderSchema);


