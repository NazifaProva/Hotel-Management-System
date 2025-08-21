import React, { useEffect, useState, useCallback } from 'react';
import { housekeepingAPI, roomAPI } from '../services/api';
import { FiPlus, FiCheck, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Housekeeping = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await housekeepingAPI.getAll({ page: currentPage, limit: 10, status, room });
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages);
    } catch (e) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [currentPage, status, room]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    (async () => {
      try {
        const res = await roomAPI.getAll({ limit: 100 });
        setRooms(res.data.rooms);
      } catch {}
    })();
  }, []);

  const createQuickTask = async () => {
    if (!room) return toast.error('Select a room');
    const when = new Date().toISOString();
    try {
      await housekeepingAPI.create({ room, taskType: 'cleaning', scheduledAt: when });
      toast.success('Task created');
      fetchTasks();
    } catch {
      toast.error('Failed to create task');
    }
  };

  const completeTask = async (id) => {
    try {
      await housekeepingAPI.updateStatus(id, { status: 'completed' });
      toast.success('Task completed');
      fetchTasks();
    } catch {
      toast.error('Failed to update task');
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
          <h1 className="text-2xl font-bold text-gray-900">Housekeeping</h1>
          <p className="mt-1 text-sm text-gray-500">Schedule and track room cleaning tasks</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <select className="input-field" value={room} onChange={(e)=>setRoom(e.target.value)}>
            <option value="">Select Room</option>
            {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber}</option>)}
          </select>
          <button className="btn-primary inline-flex items-center" onClick={createQuickTask}>
            <FiPlus className="mr-2 h-4 w-4" />
            Add Cleaning Task
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Status</label>
            <select className="input-field" value={status} onChange={(e)=>{setStatus(e.target.value); setCurrentPage(1);}}>
              <option value="">All</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map(t => (
          <div key={t._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">Room</div>
                <div className="text-lg font-semibold">{t.room?.roomNumber}</div>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${t.status==='completed'?'bg-green-100 text-green-800':'bg-yellow-100 text-yellow-800'}`}>{t.status}</span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <div>Task: {t.taskType.replace('_',' ')}</div>
              <div className="flex items-center"><FiClock className="h-4 w-4 mr-1" /> {new Date(t.scheduledAt).toLocaleString()}</div>
              {t.completedAt && <div>Completed: {new Date(t.completedAt).toLocaleString()}</div>}
            </div>
            {t.status !== 'completed' && (
              <button className="btn-secondary mt-4 inline-flex items-center" onClick={()=>completeTask(t._id)}>
                <FiCheck className="mr-2 h-4 w-4" /> Mark Completed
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

export default Housekeeping;


