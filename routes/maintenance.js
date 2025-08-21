const express = require('express');
const router = express.Router();
const Maintenance = require('../models/Maintenance');
const Room = require('../models/Room');
const { body, validationResult } = require('express-validator');

// Get maintenance tickets
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, room } = req.query;
    const query = { isActive: true };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (room) query.room = room;

    const tickets = await Maintenance.find(query)
      .populate('room', 'roomNumber type floor status')
      .populate('reportedBy', 'name role')
      .populate('assignedTo', 'name role')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const total = await Maintenance.countDocuments(query);
    res.json({ tickets, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create maintenance ticket
router.post('/', [
  body('title').isString().notEmpty(),
  body('description').optional().isString(),
  body('room').optional().isMongoId(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const ticket = new Maintenance(req.body);
    const saved = await ticket.save();
    if (saved.room) {
      await Room.findByIdAndUpdate(saved.room, { status: 'maintenance' });
    }
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update maintenance ticket
router.put('/:id', [
  body('title').optional().isString(),
  body('description').optional().isString(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const ticket = await Maintenance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update status
router.patch('/:id/status', [
  body('status').isIn(['open', 'in_progress', 'resolved', 'closed'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const update = { status: req.body.status };
    if (req.body.status === 'resolved' || req.body.status === 'closed') {
      update.resolvedAt = new Date();
    }
    const ticket = await Maintenance.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    // If resolved and room is in maintenance, mark it as cleaning so housekeeping can pick it up
    if (ticket.room && (req.body.status === 'resolved' || req.body.status === 'closed')) {
      await Room.findByIdAndUpdate(ticket.room, { status: 'cleaning' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const ticket = await Maintenance.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


