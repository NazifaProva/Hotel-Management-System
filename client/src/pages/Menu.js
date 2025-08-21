import React, { useEffect, useState, useCallback } from 'react';
import { menuAPI } from '../services/api';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Menu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [available, setAvailable] = useState('');

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await menuAPI.getAll({ category, available });
      setItems(res.data.items);
    } catch { toast.error('Failed to load menu'); }
    finally { setLoading(false); }
  }, [category, available]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  if (loading) return (<div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu</h1>
          <p className="mt-1 text-sm text-gray-500">Manage food items and pricing</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button className="btn-primary inline-flex items-center" onClick={()=>toast('Implement add menu item')}><FiPlus className="mr-2 h-4 w-4"/>Add Item</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Category</label>
          <select className="input-field" value={category} onChange={(e)=>setCategory(e.target.value)}>
            <option value="">All</option>
            {['breakfast','lunch','dinner','snacks','beverages'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Availability</label>
          <select className="input-field" value={available} onChange={(e)=>setAvailable(e.target.value)}>
            <option value="">All</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(i => (
          <div key={i._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold">{i.name}</div>
              <span className={`px-2 py-1 text-xs rounded-full ${i.available?'bg-green-100 text-green-800':'bg-red-100 text-red-800'}`}>{i.available?'Available':'Unavailable'}</span>
            </div>
            <div className="mt-1 text-sm text-gray-500 capitalize">{i.category}</div>
            <div className="mt-4 text-2xl font-bold">${i.price}</div>
            <div className="mt-4 flex items-center space-x-2">
              <button className="text-blue-600 hover:text-blue-900" onClick={()=>toast('Implement edit item')}><FiEdit className="h-4 w-4"/></button>
              <button className="text-red-600 hover:text-red-900" onClick={()=>toast('Implement delete item')}><FiTrash2 className="h-4 w-4"/></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;


