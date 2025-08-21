import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import { bookingAPI, guestAPI, roomAPI } from '../services/api';
import toast from 'react-hot-toast';

const BookingForm = () => {
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    guest: '',
    room: '',
    checkInDate: '',
    checkOutDate: '',
    adults: 1,
    children: 0,
    paymentMethod: 'cash',
    paymentAmount: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const loadOptions = useCallback(async () => {
    try {
      const [g, r] = await Promise.all([
        guestAPI.getAll({ limit: 100 }),
        roomAPI.getAll({ limit: 100, status: 'available' })
      ]);
      setGuests(g.data.guests);
      setRooms(r.data.rooms);
    } catch {
      toast.error('Failed to load options');
    }
  }, []);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (!form.guest || !form.room || !form.checkInDate || !form.checkOutDate || !form.paymentAmount) {
        toast.error('Fill all required fields');
        return;
      }
      setSubmitting(true);
      const payload = {
        guest: form.guest,
        room: form.room,
        checkInDate: new Date(form.checkInDate),
        checkOutDate: new Date(form.checkOutDate),
        numberOfGuests: { adults: parseInt(form.adults), children: parseInt(form.children) },
        payment: { method: form.paymentMethod, amount: parseFloat(form.paymentAmount) }
      };
      const res = await bookingAPI.create(payload);
      toast.success('Booking created');
      navigate(`/bookings/${res.data._id}`);
    } catch (err) {
      if (err.response?.data?.message) toast.error(err.response.data.message);
      else toast.error('Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/bookings')}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create New Booking</h1>
            <p className="mt-1 text-sm text-gray-500">
              Make a new reservation for a guest
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Guest *</label>
            <select className="input-field" value={form.guest} onChange={(e)=>setForm(f=>({...f,guest:e.target.value}))}>
              <option value="">Select Guest</option>
              {guests.map(g => <option key={g._id} value={g._id}>{g.name} • {g.email}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Room *</label>
            <select className="input-field" value={form.room} onChange={(e)=>setForm(f=>({...f,room:e.target.value}))}>
              <option value="">Select Room</option>
              {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber} • {r.type}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Check-in *</label>
            <input type="date" className="input-field" value={form.checkInDate} onChange={(e)=>setForm(f=>({...f,checkInDate:e.target.value}))} />
          </div>
          <div>
            <label className="form-label">Check-out *</label>
            <input type="date" className="input-field" value={form.checkOutDate} onChange={(e)=>setForm(f=>({...f,checkOutDate:e.target.value}))} />
          </div>
          <div>
            <label className="form-label">Adults</label>
            <input type="number" min="1" className="input-field" value={form.adults} onChange={(e)=>setForm(f=>({...f,adults:e.target.value}))} />
          </div>
          <div>
            <label className="form-label">Children</label>
            <input type="number" min="0" className="input-field" value={form.children} onChange={(e)=>setForm(f=>({...f,children:e.target.value}))} />
          </div>
          <div>
            <label className="form-label">Payment Method *</label>
            <select className="input-field" value={form.paymentMethod} onChange={(e)=>setForm(f=>({...f,paymentMethod:e.target.value}))}>
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="online">Online</option>
              <option value="upi">UPI</option>
            </select>
          </div>
          <div>
            <label className="form-label">Payment Amount *</label>
            <input type="number" min="0" step="0.01" className="input-field" value={form.paymentAmount} onChange={(e)=>setForm(f=>({...f,paymentAmount:e.target.value}))} />
          </div>
          <div className="sm:col-span-2 flex justify-end space-x-2">
            <button type="button" className="btn-secondary" onClick={()=>navigate('/bookings')}>Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary inline-flex items-center"><FiSave className="h-4 w-4 mr-2"/>{submitting ? 'Saving...' : 'Create Booking'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm; 