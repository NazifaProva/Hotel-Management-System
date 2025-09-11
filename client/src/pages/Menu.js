import React, { useEffect, useState, useCallback } from 'react';
import { menuAPI } from '../services/api';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Menu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [available, setAvailable] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: '', price: '', available: true });
  const [editingId, setEditingId] = useState('');
  const [editItem, setEditItem] = useState({ name: '', category: '', price: '', available: true });

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (category) params.category = category;
      if (available === 'true' || available === 'false') params.available = available;
      const res = await menuAPI.getAll(params);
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
          <button className="btn-primary inline-flex items-center" onClick={()=>setShowAdd(true)}><FiPlus className="mr-2 h-4 w-4"/>Add Item</button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label">Name</label>
              <input className="input-field" value={newItem.name} onChange={e=>setNewItem({...newItem, name: e.target.value})} placeholder="e.g., Margherita Pizza" />
            </div>
            <div>
              <label className="form-label">Category</label>
              <select className="input-field" value={newItem.category} onChange={e=>setNewItem({...newItem, category: e.target.value})}>
                <option value="">Select</option>
                {['breakfast','lunch','dinner','snacks','beverages'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Price</label>
              <input type="number" min="0" step="0.01" className="input-field" value={newItem.price} onChange={e=>setNewItem({...newItem, price: e.target.value})} placeholder="e.g., 9.99" />
            </div>
            <div>
              <label className="form-label">Available</label>
              <select className="input-field" value={newItem.available ? 'true' : 'false'} onChange={e=>setNewItem({...newItem, available: e.target.value === 'true'})}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <button
              className="btn-primary"
              onClick={async ()=>{
                if (!newItem.name || !newItem.category || newItem.price === '' ) { toast.error('Fill name, category and price'); return; }
                try {
                  const payload = { name: newItem.name.trim(), category: newItem.category, price: parseFloat(newItem.price), available: newItem.available };
                  await menuAPI.create(payload);
                  toast.success('Menu item added');
                  setShowAdd(false);
                  setNewItem({ name: '', category: '', price: '', available: true });
                  fetchItems();
                } catch { toast.error('Failed to add item'); }
              }}
            >Save Item</button>
            <button className="btn-secondary" onClick={()=>{ setShowAdd(false); }}>Cancel</button>
          </div>
        </div>
      )}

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
            {editingId === i._id ? (
              <>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="form-label">Name</label>
                    <input className="input-field" value={editItem.name} onChange={e=>setEditItem({...editItem, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label">Category</label>
                    <select className="input-field" value={editItem.category} onChange={e=>setEditItem({...editItem, category: e.target.value})}>
                      {['breakfast','lunch','dinner','snacks','beverages'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Price</label>
                    <input type="number" min="0" step="0.01" className="input-field" value={editItem.price} onChange={e=>setEditItem({...editItem, price: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label">Available</label>
                    <select className="input-field" value={editItem.available ? 'true' : 'false'} onChange={e=>setEditItem({...editItem, available: e.target.value === 'true'})}>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4 flex items-center space-x-2">
                  <button
                    className="btn-primary"
                    onClick={async ()=>{
                      try {
                        const payload = { name: editItem.name.trim(), category: editItem.category, price: parseFloat(editItem.price), available: editItem.available };
                        await menuAPI.update(i._id, payload);
                        toast.success('Item updated');
                        setEditingId('');
                        fetchItems();
                      } catch { toast.error('Failed to update'); }
                    }}
                  >Save</button>
                  <button className="btn-secondary" onClick={()=>setEditingId('')}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div className="text-lg font-semibold">{i.name}</div>
                  <span className={`px-2 py-1 text-xs rounded-full ${i.available?'bg-green-100 text-green-800':'bg-red-100 text-red-800'}`}>{i.available?'Available':'Unavailable'}</span>
                </div>
                <div className="mt-1 text-sm text-gray-500 capitalize">{i.category}</div>
                <div className="mt-4 text-2xl font-bold">${i.price}</div>
                <div className="mt-4 flex items-center space-x-2">
                  <button
                    className="text-blue-600 hover:text-blue-900"
                    onClick={()=>{
                      setEditingId(i._id);
                      setEditItem({ name: i.name, category: i.category, price: String(i.price), available: i.available });
                    }}
                  >
                    <FiEdit className="h-4 w-4"/>
                  </button>
                  <button
                    className="text-red-600 hover:text-red-900"
                    onClick={async ()=>{
                      if (!window.confirm('Delete this item?')) return;
                      try {
                        await menuAPI.delete(i._id);
                        toast.success('Item deleted');
                        fetchItems();
                      } catch { toast.error('Failed to delete'); }
                    }}
                  >
                    <FiTrash2 className="h-4 w-4"/>
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;


