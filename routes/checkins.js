const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Guest = require('../models/Guest');
const { body, validationResult } = require('express-validator');

// Get all check-ins for today
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const checkIns = await Booking.find({
      isActive: true,
      checkInDate: {
        $gte: today,
        $lt: tomorrow
      },
      status: { $in: ['confirmed', 'checked_in'] }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkInDate: 1 });

    const checkOuts = await Booking.find({
      isActive: true,
      checkOutDate: {
        $gte: today,
        $lt: tomorrow
      },
      status: { $in: ['checked_in', 'checked_out'] }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkOutDate: 1 });

    res.json({
      checkIns,
      checkOuts,
      totalCheckIns: checkIns.length,
      totalCheckOuts: checkOuts.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get check-ins for a specific date range
router.get('/date-range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const checkIns = await Booking.find({
      isActive: true,
      checkInDate: {
        $gte: start,
        $lte: end
      }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkInDate: 1 });

    const checkOuts = await Booking.find({
      isActive: true,
      checkOutDate: {
        $gte: start,
        $lte: end
      }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkOutDate: 1 });

    res.json({
      checkIns,
      checkOuts,
      totalCheckIns: checkIns.length,
      totalCheckOuts: checkOuts.length,
      dateRange: { startDate, endDate }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current occupancy
router.get('/occupancy', async (req, res) => {
  try {
    const occupiedRooms = await Room.find({
      isActive: true,
      status: 'occupied'
    }).populate('currentBooking');

    const checkedInBookings = await Booking.find({
      isActive: true,
      status: 'checked_in'
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor');

    const totalRooms = await Room.countDocuments({ isActive: true });
    const occupancyRate = totalRooms > 0 ? ((occupiedRooms.length / totalRooms) * 100).toFixed(2) : 0;

    res.json({
      occupiedRooms,
      checkedInBookings,
      totalOccupied: occupiedRooms.length,
      totalRooms,
      occupancyRate: parseFloat(occupancyRate)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get check-in statistics
router.get('/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    // Today's statistics
    const todayCheckIns = await Booking.countDocuments({
      isActive: true,
      'checkInDetails.actualCheckInTime': {
        $gte: today,
        $lt: tomorrow
      }
    });

    const todayCheckOuts = await Booking.countDocuments({
      isActive: true,
      'checkOutDetails.actualCheckOutTime': {
        $gte: today,
        $lt: tomorrow
      }
    });

    // This month's statistics
    const monthCheckIns = await Booking.countDocuments({
      isActive: true,
      'checkInDetails.actualCheckInTime': {
        $gte: thisMonth,
        $lt: nextMonth
      }
    });

    const monthCheckOuts = await Booking.countDocuments({
      isActive: true,
      'checkOutDetails.actualCheckOutTime': {
        $gte: thisMonth,
        $lt: nextMonth
      }
    });

    // Average check-in time
    const checkInTimes = await Booking.aggregate([
      {
        $match: {
          isActive: true,
          'checkInDetails.actualCheckInTime': { $exists: true }
        }
      },
      {
        $addFields: {
          checkInDelay: {
            $subtract: [
              '$checkInDetails.actualCheckInTime',
              '$checkInDate'
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgDelay: { $avg: '$checkInDelay' }
        }
      }
    ]);

    res.json({
      today: {
        checkIns: todayCheckIns,
        checkOuts: todayCheckOuts
      },
      thisMonth: {
        checkIns: monthCheckIns,
        checkOuts: monthCheckOuts
      },
      averageCheckInDelay: checkInTimes[0]?.avgDelay || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get pending check-ins
router.get('/pending', async (req, res) => {
  try {
    const pendingCheckIns = await Booking.find({
      isActive: true,
      status: 'confirmed',
      checkInDate: {
        $lte: new Date(new Date().getTime() + 24 * 60 * 60 * 1000) // Next 24 hours
      }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkInDate: 1 });

    res.json({
      pendingCheckIns,
      total: pendingCheckIns.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get pending check-outs
router.get('/pending-checkouts', async (req, res) => {
  try {
    const pendingCheckOuts = await Booking.find({
      isActive: true,
      status: 'checked_in',
      checkOutDate: {
        $lte: new Date(new Date().getTime() + 24 * 60 * 60 * 1000) // Next 24 hours
      }
    })
    .populate('guest', 'name email phone')
    .populate('room', 'roomNumber type floor')
    .sort({ checkOutDate: 1 });

    res.json({
      pendingCheckOuts,
      total: pendingCheckOuts.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Quick check-in (simplified version)
router.post('/quick-checkin', [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('staffName').isString().withMessage('Staff name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId, staffName } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can be checked in' });
    }

    const updateData = {
      status: 'checked_in',
      'checkInDetails.actualCheckInTime': new Date(),
      'checkInDetails.checkedInBy': staffName,
      'checkInDetails.roomKeyIssued': true,
      'checkInDetails.welcomeDrink': true,
      'checkInDetails.roomTour': false
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      updateData,
      { new: true }
    ).populate('guest', 'name email phone').populate('room', 'roomNumber type floor');

    // Update room status to occupied
    await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });

    res.json({
      message: 'Check-in completed successfully',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Quick check-out (simplified version)
router.post('/quick-checkout', [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('staffName').isString().withMessage('Staff name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId, staffName } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'checked_in') {
      return res.status(400).json({ message: 'Only checked-in bookings can be checked out' });
    }

    const updateData = {
      status: 'checked_out',
      'checkOutDetails.actualCheckOutTime': new Date(),
      'checkOutDetails.checkedOutBy': staffName,
      'checkOutDetails.roomKeyReturned': true,
      'checkOutDetails.finalBillAmount': booking.payment.amount
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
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
    const room = await Room.findById(booking.room);
    await Guest.findByIdAndUpdate(booking.guest, {
      $push: {
        stayHistory: {
          bookingId: booking._id,
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate,
          roomNumber: room.roomNumber,
          totalAmount: booking.payment.amount,
          status: 'completed'
        }
      }
    });

    res.json({
      message: 'Check-out completed successfully',
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 