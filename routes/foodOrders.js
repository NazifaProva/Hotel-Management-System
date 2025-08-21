const express = require('express');
const router = express.Router();
const FoodOrder = require('../models/FoodOrder');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const MenuItem = require('../models/MenuItem');
const { body, validationResult } = require('express-validator');

// Get food orders
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, booking } = req.query;
    const query = { isActive: true };
    if (status) query.status = status;
    if (booking) query.booking = booking;
    const orders = await FoodOrder.find(query)
      .populate('booking', 'bookingNumber guest')
      .populate('room', 'roomNumber')
      .populate('items.menuItem', 'name price')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const total = await FoodOrder.countDocuments(query);
    res.json({ orders, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create food order
router.post('/', [
  body('booking').isMongoId(),
  body('room').isMongoId(),
  body('items').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.body.booking);
    const room = await Room.findById(req.body.room);
    if (!booking || !room) return res.status(404).json({ message: 'Booking or Room not found' });

    // fetch item prices
    const itemsWithPrice = [];
    let total = 0;
    for (const it of req.body.items) {
      const mi = await MenuItem.findById(it.menuItem);
      if (!mi) return res.status(400).json({ message: 'Invalid menu item' });
      const lineTotal = mi.price * it.quantity;
      itemsWithPrice.push({ menuItem: mi._id, quantity: it.quantity, priceAtOrder: mi.price });
      total += lineTotal;
    }

    const order = new FoodOrder({
      booking: booking._id,
      room: room._id,
      items: itemsWithPrice,
      totalAmount: total,
      status: 'placed'
    });
    const saved = await order.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status
router.patch('/:id/status', [
  body('status').isIn(['placed', 'preparing', 'delivered', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const update = { status: req.body.status };
    if (req.body.status === 'delivered') update.deliveredAt = new Date();
    const order = await FoodOrder.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const order = await FoodOrder.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


