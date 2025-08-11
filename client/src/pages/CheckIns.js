import React, { useState, useEffect } from 'react';
import { FiLogIn, FiLogOut, FiUsers, FiGrid, FiTrendingUp, FiClock, FiCheckCircle } from 'react-icons/fi';
import { checkInAPI } from '../services/api';
import toast from 'react-hot-toast';

const CheckIns = () => {
  const [todayData, setTodayData] = useState({});
  const [occupancyData, setOccupancyData] = useState({});
  const [stats, setStats] = useState({});
  const [pendingCheckIns, setPendingCheckIns] = useState([]);
  const [pendingCheckOuts, setPendingCheckOuts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCheckInData();
  }, []);

  const fetchCheckInData = async () => {
    try {
      setLoading(true);
      const [
        todayResponse,
        occupancyResponse,
        statsResponse,
        pendingCheckInsResponse,
        pendingCheckOutsResponse
      ] = await Promise.all([
        checkInAPI.getToday(),
        checkInAPI.getOccupancy(),
        checkInAPI.getStats(),
        checkInAPI.getPending(),
        checkInAPI.getPendingCheckouts()
      ]);

      setTodayData(todayResponse.data);
      setOccupancyData(occupancyResponse.data);
      setStats(statsResponse.data);
      setPendingCheckIns(pendingCheckInsResponse.data.pendingCheckIns || []);
      setPendingCheckOuts(pendingCheckOutsResponse.data.pendingCheckOuts || []);
    } catch (error) {
      console.error('Error fetching check-in data:', error);
      toast.error('Failed to load check-in data');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCheckIn = async (bookingId) => {
    try {
      const staffName = prompt('Enter staff name:');
      if (!staffName) return;

      await checkInAPI.quickCheckIn({ bookingId, staffName });
      toast.success('Check-in completed successfully');
      fetchCheckInData();
    } catch (error) {
      console.error('Error during quick check-in:', error);
      toast.error('Failed to complete check-in');
    }
  };

  const handleQuickCheckOut = async (bookingId) => {
    try {
      const staffName = prompt('Enter staff name:');
      if (!staffName) return;

      await checkInAPI.quickCheckOut({ bookingId, staffName });
      toast.success('Check-out completed successfully');
      fetchCheckInData();
    } catch (error) {
      console.error('Error during quick check-out:', error);
      toast.error('Failed to complete check-out');
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Check-ins & Check-outs</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage today's check-ins, check-outs, and current occupancy
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 p-3 rounded-lg bg-blue-500">
              <FiLogIn className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Today's Check-ins</p>
              <p className="text-2xl font-semibold text-gray-900">{todayData.totalCheckIns || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 p-3 rounded-lg bg-red-500">
              <FiLogOut className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Today's Check-outs</p>
              <p className="text-2xl font-semibold text-gray-900">{todayData.totalCheckOuts || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 p-3 rounded-lg bg-green-500">
              <FiUsers className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Current Occupancy</p>
              <p className="text-2xl font-semibold text-gray-900">{occupancyData.totalOccupied || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0 p-3 rounded-lg bg-purple-500">
              <FiTrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Occupancy Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{occupancyData.occupancyRate || 0}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Check-ins */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Today's Check-ins</h3>
            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
              {todayData.checkIns?.length || 0}
            </span>
          </div>
          
          {todayData.checkIns && todayData.checkIns.length > 0 ? (
            <div className="space-y-3">
              {todayData.checkIns.map((checkIn) => (
                <div key={checkIn._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{checkIn.guest?.name}</p>
                    <p className="text-sm text-gray-500">Room {checkIn.room?.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatTime(checkIn.checkInDate)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {checkIn.status === 'checked_in' ? 'Checked In' : 'Confirmed'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No check-ins scheduled for today</p>
          )}
        </div>

        {/* Today's Check-outs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Today's Check-outs</h3>
            <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
              {todayData.checkOuts?.length || 0}
            </span>
          </div>
          
          {todayData.checkOuts && todayData.checkOuts.length > 0 ? (
            <div className="space-y-3">
              {todayData.checkOuts.map((checkOut) => (
                <div key={checkOut._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{checkOut.guest?.name}</p>
                    <p className="text-sm text-gray-500">Room {checkOut.room?.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatTime(checkOut.checkOutDate)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {checkOut.status === 'checked_out' ? 'Checked Out' : 'Checked In'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No check-outs scheduled for today</p>
          )}
        </div>
      </div>

      {/* Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Check-ins */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Pending Check-ins</h3>
            <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
              {pendingCheckIns.length}
            </span>
          </div>
          
          {pendingCheckIns.length > 0 ? (
            <div className="space-y-3">
              {pendingCheckIns.map((booking) => (
                <div key={booking._id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{booking.guest?.name}</p>
                    <p className="text-sm text-gray-500">
                      Room {booking.room?.roomNumber} • {formatDate(booking.checkInDate)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickCheckIn(booking._id)}
                    className="btn-primary text-xs px-3 py-1"
                  >
                    Check In
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No pending check-ins</p>
          )}
        </div>

        {/* Pending Check-outs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Pending Check-outs</h3>
            <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
              {pendingCheckOuts.length}
            </span>
          </div>
          
          {pendingCheckOuts.length > 0 ? (
            <div className="space-y-3">
              {pendingCheckOuts.map((booking) => (
                <div key={booking._id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{booking.guest?.name}</p>
                    <p className="text-sm text-gray-500">
                      Room {booking.room?.roomNumber} • {formatDate(booking.checkOutDate)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickCheckOut(booking._id)}
                    className="btn-danger text-xs px-3 py-1"
                  >
                    Check Out
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No pending check-outs</p>
          )}
        </div>
      </div>

      {/* Current Occupancy Details */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Current Occupancy Details</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{occupancyData.totalOccupied || 0}</p>
            <p className="text-sm text-gray-500">Occupied Rooms</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{occupancyData.totalRooms || 0}</p>
            <p className="text-sm text-gray-500">Total Rooms</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{occupancyData.occupancyRate || 0}%</p>
            <p className="text-sm text-gray-500">Occupancy Rate</p>
          </div>
        </div>

        {occupancyData.checkedInBookings && occupancyData.checkedInBookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Guest
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Room
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-in Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-out Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {occupancyData.checkedInBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{booking.guest?.name}</div>
                        <div className="text-sm text-gray-500">{booking.guest?.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">Room {booking.room?.roomNumber}</div>
                      <div className="text-sm text-gray-500 capitalize">{booking.room?.type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {booking.checkInDetails?.actualCheckInTime ? 
                        formatTime(booking.checkInDetails.actualCheckInTime) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(booking.checkOutDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No guests currently checked in</p>
        )}
      </div>
    </div>
  );
};

export default CheckIns; 