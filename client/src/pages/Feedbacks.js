import React, { useEffect, useState, useCallback } from 'react';
import { feedbackAPI } from '../services/api';
import toast from 'react-hot-toast';

const Feedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState('');
  const [category, setCategory] = useState('');

  const fetchFeedbacks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await feedbackAPI.getAll({ rating, category });
      setFeedbacks(res.data.feedbacks);
    } catch { toast.error('Failed to load feedback'); }
    finally { setLoading(false); }
  }, [rating, category]);

  useEffect(() => { fetchFeedbacks(); }, [fetchFeedbacks]);

  if (loading) return (<div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
          <p className="mt-1 text-sm text-gray-500">See customer feedback and ratings</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Rating</label>
          <select className="input-field" value={rating} onChange={(e)=>setRating(e.target.value)}>
            <option value="">All</option>
            {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} stars</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Category</label>
          <select className="input-field" value={category} onChange={(e)=>setCategory(e.target.value)}>
            <option value="">All</option>
            {['room','service','food','cleanliness','staff','other'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {feedbacks.map(f => (
          <div key={f._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold">{Array.from({length:f.rating}).map((_,i)=>'⭐').join('')}</div>
              <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 capitalize">{f.category}</span>
            </div>
            <div className="mt-2 text-sm text-gray-600">{f.comments || '—'}</div>
            <div className="mt-4 text-sm text-gray-500">By {f.guest?.name || 'Guest'} {f.booking?.bookingNumber && <>• {f.booking.bookingNumber}</>}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Feedbacks;


