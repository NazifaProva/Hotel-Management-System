import React, { useEffect, useState, useCallback } from 'react';
import { foodOrderAPI, bookingAPI, menuAPI, roomAPI } from '../services/api';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

const FoodOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [booking, setBooking] = useState('');
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [newItems, setNewItems] = useState([]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await foodOrderAPI.getAll({ status, booking });
      setOrders(res.data.orders);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [status, booking]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    (async () => {
      try {
        let b = await bookingAPI.getAll({ limit: 100, status: 'checked_in' });
        let list = Array.isArray(b.data.bookings) ? b.data.bookings : [];
        if (list.length === 0) {
          const b2 = await bookingAPI.getAll({ limit: 100, status: 'confirmed' });
          list = Array.isArray(b2.data.bookings) ? b2.data.bookings : [];
        }
        setBookings(list);
        const r = await roomAPI.getAll({ limit: 100 });
        setRooms(r.data.rooms);
        const m = await menuAPI.getAll({ limit: 200 });
        setMenuItems(m.data.items);
      } catch {}
    })();
  }, []);

  // Auto-select room when booking chosen
  useEffect(() => {
    if (!booking) return;
    const bk = bookings.find(b => b._id === booking);
    if (bk?.room?._id) setRoom(bk.room._id);
  }, [booking, bookings]);

  const addItem = (menuItemId) => {
    const existing = newItems.find(i => i.menuItem === menuItemId);
    if (existing) {
      setNewItems(newItems.map(i => i.menuItem === menuItemId ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setNewItems([...newItems, { menuItem: menuItemId, quantity: 1 }]);
    }
  };

  const createOrder = async () => {
    if (!booking || newItems.length === 0) return toast.error('Select booking and items');
    try {
      const finalRoom = room || (bookings.find(b => b._id === booking)?.room?._id || '');
      if (!finalRoom) return toast.error('No room associated with selected booking');
      await foodOrderAPI.create({ booking, room: finalRoom, items: newItems });
      toast.success('Order placed');
      setNewItems([]);
      fetchOrders();
    } catch {
      toast.error('Failed to place order');
    }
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Food Orders</h1>
          <p className="mt-1 text-sm text-gray-500">Create and track room-service orders</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <select className="input-field" value={booking} onChange={(e) => setBooking(e.target.value)}>
            <option value="">Select Booking</option>
            {bookings.map(b => <option key={b._id} value={b._id}>{b.bookingNumber}</option>)}
          </select>
          <select className="input-field" value={room} onChange={(e) => setRoom(e.target.value)}>
            <option value="">Select Room</option>
            {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber}</option>)}
          </select>
          <button className="btn-primary inline-flex items-center" onClick={createOrder}><FiPlus className="mr-2 h-4 w-4" />Place Order</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-sm font-medium text-gray-700 mb-2">Add Items</div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {menuItems.map(mi => (
            <button key={mi._id} className="border rounded p-3 text-left hover:bg-gray-50" onClick={() => addItem(mi._id)}>
              <div className="font-medium">{mi.name}</div>
              <div className="text-xs text-gray-500 capitalize">{mi.category}</div>
              <div className="mt-1 font-semibold">${mi.price}</div>
            </button>
          ))}
        </div>
        {newItems.length > 0 && (
          <div className="mt-4 text-sm text-gray-600">Selected: {newItems.map(i => {
            const mi = menuItems.find(m => m._id === i.menuItem);
            return `${mi?.name || 'Item'} x${i.quantity}`;
          }).join(', ')}</div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map(o => (
                <tr key={o._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">{o.booking?.bookingNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{o.room?.roomNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{o.items?.map(it => `${it.menuItem?.name} x${it.quantity}`).join(', ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold">${o.totalAmount}</td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FoodOrders;



