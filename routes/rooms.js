const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { body, validationResult } = require('express-validator');

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, floor, search = '' } = req.query;
    
    const query = { isActive: true };
    if (status) query.status = status;
    if (type) query.type = type;
    if (floor) query.floor = parseInt(floor);
    if (search) {
      query.roomNumber = { $regex: search, $options: 'i' };
    }

    const rooms = await Room.find(query)
      .sort({ roomNumber: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Room.countDocuments(query);

    res.json({
      rooms,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get room by ID
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('currentBooking', 'bookingNumber guest checkInDate checkOutDate status');
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new room
router.post('/', [
  body('roomNumber').trim().isLength({ min: 1 }).withMessage('Room number is required'),
  body('type').isIn(['single', 'double', 'suite', 'deluxe']).withMessage('Valid room type is required'),
  body('floor').isInt({ min: 1 }).withMessage('Valid floor number is required'),
  body('rate.baseRate').isFloat({ min: 0 }).withMessage('Valid base rate is required'),
  body('rate.weekendRate').isFloat({ min: 0 }).withMessage('Valid weekend rate is required'),
  body('rate.holidayRate').isFloat({ min: 0 }).withMessage('Valid holiday rate is required'),
  body('capacity').isInt({ min: 1, max: 6 }).withMessage('Valid capacity is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { roomNumber } = req.body;
    
    // Check if room already exists
    const existingRoom = await Room.findOne({ roomNumber });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room with this number already exists' });
    }

    const room = new Room(req.body);
    const savedRoom = await room.save();
    
    res.status(201).json(savedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update room
router.put('/:id', [
  body('type').optional().isIn(['single', 'double', 'suite', 'deluxe']).withMessage('Valid room type is required'),
  body('floor').optional().isInt({ min: 1 }).withMessage('Valid floor number is required'),
  body('rate.baseRate').optional().isFloat({ min: 0 }).withMessage('Valid base rate is required'),
  body('rate.weekendRate').optional().isFloat({ min: 0 }).withMessage('Valid weekend rate is required'),
  body('rate.holidayRate').optional().isFloat({ min: 0 }).withMessage('Valid holiday rate is required'),
  body('capacity').optional().isInt({ min: 1, max: 6 }).withMessage('Valid capacity is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update room status
router.patch('/:id/status', [
  body('status').isIn(['available', 'occupied', 'maintenance', 'reserved', 'cleaning']).withMessage('Valid status is required'),
  body('maintenanceNotes').optional().isString().withMessage('Maintenance notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateData = { status: req.body.status };
    if (req.body.maintenanceNotes) {
      updateData.maintenanceNotes = req.body.maintenanceNotes;
    }
    if (req.body.status === 'maintenance') {
      updateData.lastCleaned = new Date();
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete room (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get room availability
router.get('/availability/check', async (req, res) => {
  try {
    const { checkInDate, checkOutDate, type, guests } = req.query;
    
    if (!checkInDate || !checkOutDate) {
      return res.status(400).json({ message: 'Check-in and check-out dates are required' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkIn >= checkOut) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    // Find rooms that are available for the given dates
    const availableRooms = await Room.find({
      isActive: true,
      status: { $in: ['available', 'cleaning'] },
      ...(type && { type }),
      ...(guests && { capacity: { $gte: parseInt(guests) } })
    }).populate('currentBooking');

    // Filter out rooms that have conflicting bookings
    const trulyAvailableRooms = availableRooms.filter(room => {
      if (!room.currentBooking) return true;
      
      const booking = room.currentBooking;
      const bookingCheckIn = new Date(booking.checkInDate);
      const bookingCheckOut = new Date(booking.checkOutDate);
      
      // Check if there's any overlap
      return !(checkIn < bookingCheckOut && checkOut > bookingCheckIn);
    });

    res.json({
      availableRooms: trulyAvailableRooms,
      totalAvailable: trulyAvailableRooms.length,
      searchCriteria: {
        checkInDate,
        checkOutDate,
        type: type || 'any',
        guests: guests || 'any'
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get room statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalRooms = await Room.countDocuments({ isActive: true });
    const availableRooms = await Room.countDocuments({ isActive: true, status: 'available' });
    const occupiedRooms = await Room.countDocuments({ isActive: true, status: 'occupied' });
    const maintenanceRooms = await Room.countDocuments({ isActive: true, status: 'maintenance' });
    const cleaningRooms = await Room.countDocuments({ isActive: true, status: 'cleaning' });

    const roomTypes = await Room.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    res.json({
      totalRooms,
      availableRooms,
      occupiedRooms,
      maintenanceRooms,
      cleaningRooms,
      occupancyRate: totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(2) : 0,
      roomTypes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 