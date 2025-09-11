import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Guests from './pages/Guests';
import Rooms from './pages/Rooms';
import Bookings from './pages/Bookings';
import CheckIns from './pages/CheckIns';
import GuestForm from './pages/GuestForm';
import RoomForm from './pages/RoomForm';
import BookingForm from './pages/BookingForm';
import GuestDetail from './pages/GuestDetail';
import RoomDetail from './pages/RoomDetail';
import BookingDetail from './pages/BookingDetail';
import Staffs from './pages/Staffs';
import Housekeeping from './pages/Housekeeping';
import Maintenance from './pages/Maintenance';
import Payments from './pages/Payments';
import Feedbacks from './pages/Feedbacks';
import Menu from './pages/Menu';
import FoodOrders from './pages/FoodOrders';
import Landing from './pages/Landing';

function App() {
  return (
    <div className="App">
      <Routes>
        <Route index element={<Landing />} />
        <Route path="/" element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="guests" element={<Guests />} />
          <Route path="guests/new" element={<GuestForm />} />
          <Route path="guests/:id" element={<GuestDetail />} />
          <Route path="guests/:id/edit" element={<GuestForm />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/new" element={<RoomForm />} />
          <Route path="rooms/:id" element={<RoomDetail />} />
          <Route path="rooms/:id/edit" element={<RoomForm />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bookings/new" element={<BookingForm />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="checkins" element={<CheckIns />} />
          <Route path="staffs" element={<Staffs />} />
          <Route path="housekeeping" element={<Housekeeping />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="payments" element={<Payments />} />
          {/* <Route path="feedbacks" element={<Feedbacks />} /> */}
          <Route path="menu" element={<Menu />} />
          <Route path="food-orders" element={<FoodOrders />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App; 