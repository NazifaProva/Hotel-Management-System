import React, { useEffect, useState, useCallback } from 'react';
import { maintenanceAPI, roomAPI } from '../services/api';
import { FiPlus, FiTool, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Maintenance = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [room, setRoom] = useState('');
  const [rooms, setRooms] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await maintenanceAPI.getAll({ page: currentPage, limit: 10, status, priority, room });
      setTickets(res.data.tickets);
      setTotalPages(res.data.totalPages);
    } catch { toast.error('Failed to load tickets'); }
    finally { setLoading(false); }
  }, [currentPage, status, priority, room]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);
  useEffect(() => { (async()=>{ try{ const r=await roomAPI.getAll({limit:100}); setRooms(r.data.rooms);}catch{}})(); }, []);


  const createQuickTicket = async () => {
    if (!room) return toast.error('Select a room');
    try {
      await maintenanceAPI.create({ title: 'Quick Maintenance', room, priority: 'medium' });
      toast.success('Ticket created');
      fetchTickets();
    } catch { toast.error('Failed to create'); }
  };

  const resolveTicket = async (id) => {
    try { await maintenanceAPI.updateStatus(id, { status: 'resolved' }); toast.success('Resolved'); fetchTickets(); } catch { toast.error('Failed'); }
  };

  if (loading) return (<div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
          <p className="mt-1 text-sm text-gray-500">Track maintenance issues and resolutions</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <select className="input-field" value={room} onChange={(e)=>setRoom(e.target.value)}>
            <option value="">Select Room</option>
            {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber}</option>)}
          </select>
          <button className="btn-primary inline-flex items-center" onClick={createQuickTicket}><FiPlus className="mr-2 h-4 w-4"/>Add Ticket</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Status</label>
          <select className="input-field" value={status} onChange={(e)=>{setStatus(e.target.value); setCurrentPage(1);}}>
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div>
          <label className="form-label">Priority</label>
          <select className="input-field" value={priority} onChange={(e)=>{setPriority(e.target.value); setCurrentPage(1);}}>
            <option value="">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div>
          <label className="form-label">Room</label>
          <select className="input-field" value={room} onChange={(e)=>{setRoom(e.target.value); setCurrentPage(1);}}>
            <option value="">All</option>
            {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tickets.map(t => (
          <div key={t._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FiTool className="h-5 w-5 text-gray-500" />
                <div className="text-lg font-semibold">{t.title}</div>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full capitalize ${t.priority==='critical'?'bg-red-100 text-red-800': t.priority==='high'?'bg-orange-100 text-orange-800': t.priority==='medium'?'bg-yellow-100 text-yellow-800':'bg-green-100 text-green-800'}`}>{t.priority}</span>
            </div>
            <div className="mt-2 text-sm text-gray-600">{t.description || '—'}</div>
            <div className="mt-4 text-sm text-gray-500">Room {t.room?.roomNumber || 'N/A'}</div>
            <div className="mt-2">
              <span className={`px-2 py-1 text-xs rounded-full capitalize ${t.status==='resolved'?'bg-green-100 text-green-800': t.status==='open'?'bg-blue-100 text-blue-800':'bg-gray-100 text-gray-800'}`}>{t.status}</span>
            </div>
            {t.status !== 'resolved' && (
              <button className="btn-secondary mt-4 inline-flex items-center" onClick={()=>resolveTicket(t._id)}>
                <FiAlertTriangle className="mr-2 h-4 w-4"/> Mark Resolved
              </button>
            )}
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-end border-t border-gray-200 sm:px-6">
          <div className="flex items-center space-x-2">
            <button className="btn-secondary" disabled={currentPage===1} onClick={()=>setCurrentPage(currentPage-1)}>Prev</button>
            <span className="text-sm">{currentPage}/{totalPages}</span>
            <button className="btn-secondary" disabled={currentPage===totalPages} onClick={()=>setCurrentPage(currentPage+1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;


