const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { body, validationResult } = require('express-validator');

// Get feedbacks
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, rating, category } = req.query;
    const query = { isActive: true };
    if (rating) query.rating = parseInt(rating);
    if (category) query.category = category;
    const feedbacks = await Feedback.find(query)
      .populate('guest', 'name email')
      .populate('booking', 'bookingNumber')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    const total = await Feedback.countDocuments(query);
    res.json({ feedbacks, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create feedback
router.post('/', [
  body('guest').isMongoId(),
  body('booking').optional().isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comments').optional().isString(),
  body('category').optional().isIn(['room', 'service', 'food', 'cleanliness', 'staff', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const fb = new Feedback(req.body);
    const saved = await fb.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!fb) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


