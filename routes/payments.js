const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { body, validationResult } = require('express-validator');

// Get payments
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, booking } = req.query;
    const query = { isActive: true };
    if (status) query.status = status;
    if (booking) query.booking = booking;
    const payments = await Payment.find(query)
      .populate('booking', 'bookingNumber guest room')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const total = await Payment.countDocuments(query);
    res.json({ payments, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create payment
router.post('/', [
  body('booking').isMongoId(),
  body('amount').isFloat({ min: 0 }),
  body('method').isIn(['cash', 'credit_card', 'debit_card', 'online', 'upi'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.body.booking);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const payment = new Payment({ ...req.body, status: 'paid', paidAt: new Date() });
    const saved = await payment.save();

    // Update booking's payment summary
    const newPaidAmount = (booking.payment?.paidAmount || 0) + saved.amount;
    const newStatus = newPaidAmount >= (booking.payment?.amount || 0) ? 'paid' : 'pending';
    await Booking.findByIdAndUpdate(booking._id, {
      'payment.paidAmount': newPaidAmount,
      'payment.status': newStatus
    });

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Refund payment
router.patch('/:id/refund', [
], async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.status !== 'paid') return res.status(400).json({ message: 'Only paid payments can be refunded' });

    payment.status = 'refunded';
    await payment.save();

    // Update booking payment summary
    const booking = await Booking.findById(payment.booking);
    const newPaidAmount = Math.max(0, (booking.payment?.paidAmount || 0) - payment.amount);
    const newStatus = newPaidAmount >= (booking.payment?.amount || 0) ? 'paid' : 'pending';
    await Booking.findByIdAndUpdate(booking._id, {
      'payment.paidAmount': newPaidAmount,
      'payment.status': newStatus
    });

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


