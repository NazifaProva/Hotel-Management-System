const express = require('express');
const router = express.Router();
const Guest = require('../models/Guest');
const { body, validationResult } = require('express-validator');

// Get all guests
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = { isActive: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { 'idProof.number': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const guests = await Guest.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Guest.countDocuments(query);

    res.json({
      guests,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get guest by ID
router.get('/:id', async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id)
      .populate('stayHistory.bookingId', 'bookingNumber checkInDate checkOutDate totalAmount status');
    
    if (!guest) {
      return res.status(404).json({ message: 'Guest not found' });
    }
    
    res.json(guest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new guest
router.post('/', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().isLength({ min: 10 }).withMessage('Valid phone number is required'),
  body('idProof.type').isIn(['passport', 'driving_license', 'national_id', 'aadhar']).withMessage('Valid ID proof type is required'),
  body('idProof.number').trim().isLength({ min: 5 }).withMessage('ID proof number is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, 'idProof.number': idNumber } = req.body;
    
    // Check if guest already exists
    const existingGuest = await Guest.findOne({
      $or: [{ email }, { 'idProof.number': idNumber }]
    });

    if (existingGuest) {
      return res.status(400).json({ 
        message: 'Guest with this email or ID proof number already exists' 
      });
    }

    const guest = new Guest(req.body);
    const savedGuest = await guest.save();
    
    res.status(201).json(savedGuest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update guest
router.put('/:id', [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim().isLength({ min: 10 }).withMessage('Valid phone number is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!guest) {
      return res.status(404).json({ message: 'Guest not found' });
    }

    res.json(guest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete guest (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!guest) {
      return res.status(404).json({ message: 'Guest not found' });
    }

    res.json({ message: 'Guest deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get guest statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalGuests = await Guest.countDocuments({ isActive: true });
    const newGuestsThisMonth = await Guest.countDocuments({
      isActive: true,
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    });
    const guestsWithHistory = await Guest.countDocuments({
      isActive: true,
      'stayHistory.0': { $exists: true }
    });

    res.json({
      totalGuests,
      newGuestsThisMonth,
      guestsWithHistory,
      repeatGuests: guestsWithHistory
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 