const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  method: {
    type: String,
    enum: ['cash', 'credit_card', 'debit_card', 'online', 'upi'],
    required: true
  },
  status: {
    type: String,
    enum: ['initiated', 'paid', 'refunded', 'failed'],
    default: 'initiated'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  notes: String,
  paidAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

paymentSchema.index({ booking: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);


