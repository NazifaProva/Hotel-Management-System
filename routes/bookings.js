const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Guest = require('../models/Guest');
const { body, validationResult } = require('express-validator');

// Get all bookings
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = { isActive: true };
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { bookingNumber: { $regex: search, $options: 'i' } },
        { specialRequests: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const bookings = await Booking.find(query)
      .populate('guest', 'name email phone')
      .populate('room', 'roomNumber type floor')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('guest', 'name email phone address idProof preferences')
      .populate('room', 'roomNumber type floor rate amenities');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new booking
router.post('/', [
  body('guest').isMongoId().withMessage('Valid guest ID is required'),
  body('room').isMongoId().withMessage('Valid room ID is required'),
  body('checkInDate').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOutDate').isISO8601().withMessage('Valid check-out date is required'),
  body('numberOfGuests.adults').isInt({ min: 1 }).withMessage('At least one adult is required'),
  body('numberOfGuests.children').optional().isInt({ min: 0 }).withMessage('Children count must be non-negative'),
  body('payment.method').isIn(['cash', 'credit_card', 'debit_card', 'online', 'upi']).withMessage('Valid payment method is required'),
  body('payment.amount').isFloat({ min: 0 }).withMessage('Valid payment amount is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { guest, room, checkInDate, checkOutDate } = req.body;

    // Check if guest exists
    const guestExists = await Guest.findById(guest);
    if (!guestExists) {
      return res.status(404).json({ message: 'Guest not found' });
    }

    // Check if room exists and is available
    const roomExists = await Room.findById(room);
    if (!roomExists) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (roomExists.status !== 'available' && roomExists.status !== 'cleaning') {
      return res.status(400).json({ message: 'Room is not available for booking' });
    }

    // Check for booking conflicts
    const conflictingBooking = await Booking.findOne({
      room,
      isActive: true,
      status: { $in: ['confirmed', 'checked_in'] },
      $or: [
        {
          checkInDate: { $lt: new Date(checkOutDate) },
          checkOutDate: { $gt: new Date(checkInDate) }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({ message: 'Room is not available for the selected dates' });
    }

    // Auto-generate booking number if not provided
    if (!req.body.bookingNumber) {
      req.body.bookingNumber = `BK${Date.now()}`;
    }

    const booking = new Booking(req.body);
    const savedBooking = await booking.save();

    // Update room status to reserved
    await Room.findByIdAndUpdate(room, { 
      status: 'reserved',
      currentBooking: savedBooking._id
    });

    // Populate the saved booking for response
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('guest', 'name email phone')
      .populate('room', 'roomNumber type floor');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update booking
router.put('/:id', [
  body('checkInDate').optional().isISO8601().withMessage('Valid check-in date is required'),
  body('checkOutDate').optional().isISO8601().withMessage('Valid check-out date is required'),
  body('numberOfGuests.adults').optional().isInt({ min: 1 }).withMessage('At least one adult is required'),
  body('numberOfGuests.children').optional().isInt({ min: 0 }).withMessage('Children count must be non-negative'),
  body('payment.amount').optional().isFloat({ min: 0 }).withMessage('Valid payment amount is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('guest', 'name email phone').populate('room', 'roomNumber type floor');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel booking
router.patch('/:id/cancel', [
  body('cancellationReason').optional().isString().withMessage('Cancellation reason must be a string'),
  body('cancellationCharge').optional().isFloat({ min: 0 }).withMessage('Cancellation charge must be non-negative')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'checked_in') {
      return res.status(400).json({ message: 'Cannot cancel a booking that is already checked in' });
    }

    const updateData = {
      status: 'cancelled',
      cancellationDate: new Date(),
      ...(req.body.cancellationReason && { cancellationReason: req.body.cancellationReason }),
      ...(req.body.cancellationCharge && { cancellationCharge: req.body.cancellationCharge })
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('guest', 'name email phone').populate('room', 'roomNumber type floor');

    // Update room status back to available
    await Room.findByIdAndUpdate(booking.room, { 
      status: 'available',
      currentBooking: null
    });

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check-in booking
router.patch('/:id/checkin', [
  body('checkedInBy').isString().withMessage('Staff name is required'),
  body('roomKeyIssued').optional().isBoolean().withMessage('Room key status must be boolean'),
  body('welcomeDrink').optional().isBoolean().withMessage('Welcome drink status must be boolean'),
  body('roomTour').optional().isBoolean().withMessage('Room tour status must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can be checked in' });
    }

    const updateData = {
      status: 'checked_in',
      'checkInDetails.actualCheckInTime': new Date(),
      'checkInDetails.checkedInBy': req.body.checkedInBy,
      ...(req.body.roomKeyIssued !== undefined && { 'checkInDetails.roomKeyIssued': req.body.roomKeyIssued }),
      ...(req.body.welcomeDrink !== undefined && { 'checkInDetails.welcomeDrink': req.body.welcomeDrink }),
      ...(req.body.roomTour !== undefined && { 'checkInDetails.roomTour': req.body.roomTour })
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('guest', 'name email phone').populate('room', 'roomNumber type floor');

    // Update room status to occupied
    await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check-out booking
router.patch('/:id/checkout', [
  body('checkedOutBy').isString().withMessage('Staff name is required'),
  body('roomKeyReturned').optional().isBoolean().withMessage('Room key return status must be boolean'),
  body('finalBillAmount').optional().isFloat({ min: 0 }).withMessage('Final bill amount must be non-negative'),
  body('additionalCharges').optional().isArray().withMessage('Additional charges must be an array'),
  body('feedback.rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('feedback.comments').optional().isString().withMessage('Feedback comments must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'checked_in') {
      return res.status(400).json({ message: 'Only checked-in bookings can be checked out' });
    }

    const updateData = {
      status: 'checked_out',
      'checkOutDetails.actualCheckOutTime': new Date(),
      'checkOutDetails.checkedOutBy': req.body.checkedOutBy,
      ...(req.body.roomKeyReturned !== undefined && { 'checkOutDetails.roomKeyReturned': req.body.roomKeyReturned }),
      ...(req.body.finalBillAmount !== undefined && { 'checkOutDetails.finalBillAmount': req.body.finalBillAmount }),
      ...(req.body.additionalCharges && { 'checkOutDetails.additionalCharges': req.body.additionalCharges }),
      ...(req.body.feedback && { 'checkOutDetails.feedback': req.body.feedback })
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('guest', 'name email phone').populate('room', 'roomNumber type floor');

    // Update room status to cleaning
    await Room.findByIdAndUpdate(booking.room, { 
      status: 'cleaning',
      currentBooking: null,
      lastCleaned: new Date()
    });

    // Add to guest's stay history
    await Guest.findByIdAndUpdate(booking.guest, {
      $push: {
        stayHistory: {
          bookingId: booking._id,
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate,
          roomNumber: (await Room.findById(booking.room)).roomNumber,
          totalAmount: req.body.finalBillAmount || booking.payment.amount,
          status: 'completed'
        }
      }
    });

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete booking (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update room status if booking was active
    if (booking.status === 'confirmed' || booking.status === 'checked_in') {
      await Room.findByIdAndUpdate(booking.room, { 
        status: 'available',
        currentBooking: null
      });
    }

    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get booking statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ isActive: true });
    const confirmedBookings = await Booking.countDocuments({ isActive: true, status: 'confirmed' });
    const checkedInBookings = await Booking.countDocuments({ isActive: true, status: 'checked_in' });
    const checkedOutBookings = await Booking.countDocuments({ isActive: true, status: 'checked_out' });
    const cancelledBookings = await Booking.countDocuments({ isActive: true, status: 'cancelled' });

    const todayBookings = await Booking.countDocuments({
      isActive: true,
      checkInDate: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    const totalRevenue = await Booking.aggregate([
      { $match: { isActive: true, status: 'checked_out' } },
      { $group: { _id: null, total: { $sum: '$payment.amount' } } }
    ]);

    res.json({
      totalBookings,
      confirmedBookings,
      checkedInBookings,
      checkedOutBookings,
      cancelledBookings,
      todayBookings,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 