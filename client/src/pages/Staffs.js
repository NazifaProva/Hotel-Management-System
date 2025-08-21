import React, { useEffect, useState, useCallback } from 'react';
import { staffAPI } from '../services/api';
import { FiPlus, FiSearch, FiEdit, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Staffs = () => {
  const [staffs, setStaffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [role, setRole] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'receptionist',
    salary: ''
  });

  const fetchStaffs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await staffAPI.getAll({ page: currentPage, limit: 10, search: searchTerm, role });
      setStaffs(res.data.staffs);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (e) {
      toast.error('Failed to load staff');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, role]);

  useEffect(() => {
    fetchStaffs();
  }, [fetchStaffs]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this staff?')) return;
    try {
      await staffAPI.delete(id);
      toast.success('Staff deleted');
      fetchStaffs();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      if (!newStaff.name || !newStaff.email || !newStaff.phone || !newStaff.role || !newStaff.salary) {
        return toast.error('Fill all required fields');
      }
      const payload = { ...newStaff, salary: parseFloat(newStaff.salary) };
      await staffAPI.create(payload);
      toast.success('Staff added');
      setShowAdd(false);
      setNewStaff({ name: '', email: '', phone: '', role: 'receptionist', salary: '' });
      fetchStaffs();
    } catch (e) {
      if (e.response?.data?.message) toast.error(e.response.data.message);
      else toast.error('Failed to add staff');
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
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="mt-1 text-sm text-gray-500">Manage staff roles, shifts and contact info</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button className="btn-primary inline-flex items-center" onClick={() => setShowAdd(true)}>
            <FiPlus className="mr-2 h-4 w-4" />
            Add Staff
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Name *</label>
              <input className="input-field" value={newStaff.name} onChange={(e)=>setNewStaff(s=>({...s,name:e.target.value}))} placeholder="Full name" />
            </div>
            <div>
              <label className="form-label">Email *</label>
              <input type="email" className="input-field" value={newStaff.email} onChange={(e)=>setNewStaff(s=>({...s,email:e.target.value}))} placeholder="email@example.com" />
            </div>
            <div>
              <label className="form-label">Phone *</label>
              <input className="input-field" value={newStaff.phone} onChange={(e)=>setNewStaff(s=>({...s,phone:e.target.value}))} placeholder="Phone" />
            </div>
            <div>
              <label className="form-label">Role *</label>
              <select className="input-field" value={newStaff.role} onChange={(e)=>setNewStaff(s=>({...s,role:e.target.value}))}>
                <option value="receptionist">Receptionist</option>
                <option value="housekeeper">Housekeeper</option>
                <option value="manager">Manager</option>
                <option value="chef">Chef</option>
                <option value="maintenance">Maintenance</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="form-label">Salary *</label>
              <input type="number" min="0" className="input-field" value={newStaff.salary} onChange={(e)=>setNewStaff(s=>({...s,salary:e.target.value}))} placeholder="0" />
            </div>
            <div className="flex items-end space-x-2">
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" className="btn-secondary" onClick={()=>setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by name, email or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div>
            <select className="input-field" value={role} onChange={(e) => { setRole(e.target.value); setCurrentPage(1); }}>
              <option value="">All roles</option>
              <option value="receptionist">Receptionist</option>
              <option value="housekeeper">Housekeeper</option>
              <option value="manager">Manager</option>
              <option value="chef">Chef</option>
              <option value="maintenance">Maintenance</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shift</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {staffs.map(s => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{s.name}</div>
                    <div className="text-sm text-gray-500">{new Date(s.dateJoined).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{s.email}</div>
                    <div className="text-sm text-gray-500">{s.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">{s.role}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {s.shift?.startTime} - {s.shift?.endTime}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">${s.salary}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900" onClick={() => toast('Implement edit staff')}><FiEdit className="h-4 w-4" /></button>
                      <button className="text-red-600 hover:text-red-900" onClick={() => handleDelete(s._id)}><FiTrash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="text-sm text-gray-700">Total: {total}</div>
            <div className="flex items-center space-x-2">
              <button className="btn-secondary" disabled={currentPage===1} onClick={()=>setCurrentPage(currentPage-1)}>Prev</button>
              <span className="text-sm">{currentPage}/{totalPages}</span>
              <button className="btn-secondary" disabled={currentPage===totalPages} onClick={()=>setCurrentPage(currentPage+1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Staffs;


