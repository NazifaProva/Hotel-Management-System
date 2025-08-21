const express = require('express');
const router = express.Router();
const Housekeeping = require('../models/Housekeeping');
const Room = require('../models/Room');
const { body, validationResult } = require('express-validator');

// Get tasks
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, room } = req.query;
    const query = { isActive: true };
    if (status) query.status = status;
    if (room) query.room = room;
    const tasks = await Housekeeping.find(query)
      .populate('room', 'roomNumber type floor status')
      .sort({ scheduledAt: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const total = await Housekeeping.countDocuments(query);
    res.json({ tasks, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create task
router.post('/', [
  body('room').isMongoId(),
  body('taskType').isIn(['cleaning', 'linen_change', 'turndown', 'restock_minibar', 'deep_cleaning']),
  body('scheduledAt').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const task = new Housekeeping(req.body);
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task status
router.patch('/:id/status', [
  body('status').isIn(['scheduled', 'in_progress', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const update = { status: req.body.status };
    if (req.body.status === 'completed') {
      update.completedAt = new Date();
    }
    const task = await Housekeeping.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // when completed, mark room available if it was cleaning
    if (req.body.status === 'completed') {
      await Room.findByIdAndUpdate(task.room, { status: 'available', lastCleaned: new Date() });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const task = await Housekeeping.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


