import React, { useEffect, useState, useCallback } from 'react';
import { paymentAPI, bookingAPI } from '../services/api';
import { FiPlus, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [booking, setBooking] = useState('');
  const [bookings, setBookings] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await paymentAPI.getAll({ status, booking });
      setPayments(res.data.payments);
    } catch { toast.error('Failed to load payments'); }
    finally { setLoading(false); }
  }, [status, booking]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);
  useEffect(() => { (async()=>{ try{ const r=await bookingAPI.getAll({limit:100}); setBookings(r.data.bookings);}catch{}})(); }, []);


  const createQuickPayment = async () => {
    if (!booking) return toast.error('Select booking');
    try {
      await paymentAPI.create({ booking, amount: 100, method: 'cash' });
      toast.success('Payment recorded');
      fetchPayments();
    } catch { toast.error('Failed to create'); }
  };

  const refundPayment = async (id) => {
    try { await paymentAPI.refund(id); toast.success('Refunded'); fetchPayments(); } catch { toast.error('Failed to refund'); }
  };

  if (loading) return (<div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">Track payments and refunds</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <button className="btn-primary inline-flex items-center" onClick={()=>setShowAdd(true)}><FiPlus className="mr-2 h-4 w-4"/>Add Payment</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Status</label>
          <select className="input-field" value={status} onChange={(e)=>setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="initiated">Initiated</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div>
          <label className="form-label">Booking</label>
          <select className="input-field" value={booking} onChange={(e)=>setBooking(e.target.value)}>
            <option value="">All</option>
            {bookings.map(b => <option key={b._id} value={b._id}>{b.bookingNumber}</option>)}
          </select>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Booking *</label>
              <select className="input-field" value={booking} onChange={(e)=>setBooking(e.target.value)}>
                <option value="">Select Booking</option>
                {bookings.map(b => <option key={b._id} value={b._id}>{b.bookingNumber}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Amount *</label>
              <input type="number" min="0" step="0.01" className="input-field" value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label className="form-label">Method *</label>
              <select className="input-field" value={method} onChange={(e)=>setMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="online">Online</option>
                <option value="upi">UPI</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <button className="btn-primary" onClick={async()=>{
              if (!booking || !amount) { toast.error('Booking and amount are required'); return; }
              try { await paymentAPI.create({ booking, amount: parseFloat(amount), method }); toast.success('Payment recorded'); setShowAdd(false); setAmount(''); fetchPayments(); } catch { toast.error('Failed to create'); }
            }}>Save Payment</button>
            <button className="btn-secondary" onClick={()=>{ setShowAdd(false); setAmount(''); }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">{p.booking?.bookingNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${p.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">{p.method.replace('_',' ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">{p.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {p.status==='paid' && (
                      <button className="text-orange-600 hover:text-orange-900 inline-flex items-center" onClick={()=>refundPayment(p._id)}>
                        <FiRefreshCw className="h-4 w-4 mr-1"/> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Payments;


