import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiUsers, 
  FiGrid, 
  FiCalendar, 
  FiLogIn,
  FiTrendingUp,
  FiDollarSign,
  FiCheckCircle,
  FiClock
} from 'react-icons/fi';
import { guestAPI, roomAPI, bookingAPI, checkInAPI } from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    guests: {},
    rooms: {},
    bookings: {},
    checkIns: {}
  });
  const [loading, setLoading] = useState(true);
  const [todayData, setTodayData] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [
        guestStats,
        roomStats,
        bookingStats,
        checkInStats,
        todayCheckIns
      ] = await Promise.all([
        guestAPI.getStats(),
        roomAPI.getStats(),
        bookingAPI.getStats(),
        checkInAPI.getStats(),
        checkInAPI.getToday()
      ]);

      setStats({
        guests: guestStats.data,
        rooms: roomStats.data,
        bookings: bookingStats.data,
        checkIns: checkInStats.data
      });

      setTodayData(todayCheckIns.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, link }) => {
    const CardContent = (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${link ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}>
        <div className="flex items-center">
          <div className={`flex-shrink-0 p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-semibold text-gray-900">
              {loading ? '...' : value}
            </p>
          </div>
        </div>
      </div>
    );

    if (link) {
      return <Link to={link}>{CardContent}</Link>;
    }

    return CardContent;
  };

  const QuickActionCard = ({ title, description, icon: Icon, link, color }) => (
    <Link to={link} className="block">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center">
          <div className={`flex-shrink-0 p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
      </div>
    </Link>
  );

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
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to Check-In
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Guests"
          value={stats.guests.totalGuests || 0}
          icon={FiUsers}
          color="bg-blue-500"
          link="/guests"
        />
        <StatCard
          title="Total Rooms"
          value={stats.rooms.totalRooms || 0}
          icon={FiGrid}
          color="bg-green-500"
          link="/rooms"
        />
        <StatCard
          title="Total Bookings"
          value={stats.bookings.totalBookings || 0}
          icon={FiCalendar}
          color="bg-purple-500"
          link="/bookings"
        />
        <StatCard
          title="Revenue"
          value={`$${(stats.bookings.totalRevenue || 0).toLocaleString()}`}
          icon={FiDollarSign}
          color="bg-yellow-500"
        />
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Available Rooms"
          value={stats.rooms.availableRooms || 0}
          icon={FiCheckCircle}
          color="bg-green-500"
        />
        <StatCard
          title="Occupied Rooms"
          value={stats.rooms.occupiedRooms || 0}
          icon={FiLogIn}
          color="bg-red-500"
        />
        <StatCard
          title="Occupancy Rate"
          value={`${stats.rooms.occupancyRate || 0}%`}
          icon={FiTrendingUp}
          color="bg-indigo-500"
        />
        <StatCard
          title="Today's Check-ins"
          value={todayData.totalCheckIns || 0}
          icon={FiClock}
          color="bg-orange-500"
        />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard
            title="Add New Guest"
            description="Register a new guest in the system"
            icon={FiUsers}
            link="/guests/new"
            color="bg-blue-500"
          />
          <QuickActionCard
            title="Add New Room"
            description="Add a new room to the inventory"
            icon={FiGrid}
            link="/rooms/new"
            color="bg-green-500"
          />
          <QuickActionCard
            title="Create Booking"
            description="Make a new reservation"
            icon={FiCalendar}
            link="/bookings/new"
            color="bg-purple-500"
          />
          <QuickActionCard
            title="Check-ins Today"
            description="View today's check-ins and check-outs"
            icon={FiLogIn}
            link="/checkins"
            color="bg-orange-500"
          />
          <QuickActionCard
            title="Room Availability"
            description="Check room availability"
            icon={FiGrid}
            link="/rooms"
            color="bg-indigo-500"
          />
          <QuickActionCard
            title="Guest Management"
            description="Manage guest information"
            icon={FiUsers}
            link="/guests"
            color="bg-pink-500"
          />
        </div>
      </div>

      {/* Today's activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Today's check-ins */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Today's Check-ins</h3>
          {todayData.checkIns && todayData.checkIns.length > 0 ? (
            <div className="space-y-3">
              {todayData.checkIns.slice(0, 5).map((checkIn) => (
                <div key={checkIn._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{checkIn.guest?.name}</p>
                    <p className="text-sm text-gray-500">Room {checkIn.room?.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(checkIn.checkInDate).toLocaleTimeString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {checkIn.status === 'checked_in' ? 'Checked In' : 'Confirmed'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No check-ins scheduled for today</p>
          )}
        </div>

        {/* Today's check-outs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Today's Check-outs</h3>
          {todayData.checkOuts && todayData.checkOuts.length > 0 ? (
            <div className="space-y-3">
              {todayData.checkOuts.slice(0, 5).map((checkOut) => (
                <div key={checkOut._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{checkOut.guest?.name}</p>
                    <p className="text-sm text-gray-500">Room {checkOut.room?.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(checkOut.checkOutDate).toLocaleTimeString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {checkOut.status === 'checked_out' ? 'Checked Out' : 'Checked In'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No check-outs scheduled for today</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 