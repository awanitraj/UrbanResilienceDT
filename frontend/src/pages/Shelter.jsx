import React, { useState, useMemo, useEffect } from 'react';
import { Home, Users, AlertTriangle, Truck, CheckCircle, Filter, Activity, Plus, Edit2, Trash2, X } from 'lucide-react';
import axios from 'axios';

const API_BASE = "http://localhost:8000/api/v1/shelter"; // Apne backend port se match karna

const Shelter = () => {
  // CRUD States
  const [shelters, setShelters] = useState([]); // Start with empty array
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({ id: '', location: '', total: '', filled: '', supplies: 'Adequate', latitude: 0, longitude: 0 });

  const [filter, setFilter] = useState('ALL'); 
  const [dispatchStatus, setDispatchStatus] = useState({}); 

  // --- FETCH DATA ON LOAD ---
  const fetchShelters = async () => {
    try {
      const response = await axios.get(`${API_BASE}/`);
      setShelters(response.data);
    } catch (error) {
      console.error("Error fetching shelters:", error);
    }
  };

  useEffect(() => {
    fetchShelters();
  }, []);

  // --- CRUD OPERATIONS ---
  const handleOpenModal = (shelter = null) => {
    if (shelter) {
      setEditingId(shelter.id);
      setFormData({ 
        id: shelter.id,
        location: shelter.location, 
        total: shelter.capacity, 
        filled: shelter.occupied, 
        supplies: shelter.status,
        latitude: shelter.latitude || 0,
        longitude: shelter.longitude || 0
      });
    } else {
      setEditingId(null);
      // Generate a random string ID for new shelter since DB expects string ID
      setFormData({ id: `S${Date.now()}`, location: '', total: '', filled: '', supplies: 'Adequate', latitude: 0, longitude: 0 });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this shelter?")) {
      try {
        await axios.delete(`${API_BASE}/${id}`);
        fetchShelters(); // Refresh data from server
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      id: formData.id,
      location: formData.location,
      capacity: parseInt(formData.total),
      occupied: parseInt(formData.filled),
      status: formData.supplies,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude)
    };

    try {
      if (editingId) {
        await axios.put(`${API_BASE}/${editingId}`, payload);
      } else {
        await axios.post(`${API_BASE}/`, payload);
      }
      setIsModalOpen(false);
      fetchShelters(); // Refresh data
    } catch (error) {
      console.error("Save failed:", error);
      alert("Error saving data: " + error.message);
    }
  };

  // Metrics based on DYNAMIC state from Backend
  const metrics = useMemo(() => {
    let totalCapacity = 0;
    let totalFilled = 0;
    let criticalCount = 0;

    shelters.forEach(s => {
      totalCapacity += s.capacity;
      totalFilled += s.occupied;
      if (s.occupied / s.capacity >= 0.9) criticalCount++;
    });

    return { totalCapacity, totalFilled, available: totalCapacity - totalFilled, criticalCount };
  }, [shelters]);

  const filteredShelters = useMemo(() => {
    return shelters.filter(s => {
      const occupancy = s.occupied / s.capacity;
      if (filter === 'CRITICAL') return occupancy >= 0.9;
      if (filter === 'AVAILABLE') return occupancy < 0.9;
      return true; 
    });
  }, [filter, shelters]);

  const handleDispatch = (id) => {
    setDispatchStatus(prev => ({ ...prev, [id]: 'loading' }));
    setTimeout(() => {
      setDispatchStatus(prev => ({ ...prev, [id]: 'success' }));
      setTimeout(() => setDispatchStatus(prev => ({ ...prev, [id]: null })), 3000);
    }, 1500);
  };

  return (
    <div className="bg-[#0b1120] min-h-screen w-full p-4 md:p-6 text-slate-200 font-sans flex flex-col gap-6 overflow-y-auto custom-scrollbar relative">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-1">
            <Home className="text-blue-500" /> Emergency Shelter Management
          </h1>
          <p className="text-sm text-slate-400">Live occupancy tracking and resource allocation across city zones.</p>
        </div>
        
        <button 
          onClick={() => handleOpenModal()}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all"
        >
          <Plus size={18} /> Add New Shelter
        </button>
      </div>

      {/* METRICS DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-400 font-bold tracking-wider mb-1">Total Capacity</p>
            <h2 className="text-3xl font-bold text-white">{metrics.totalCapacity} <span className="text-sm text-slate-500">Beds</span></h2>
          </div>
          <div className="p-3 bg-blue-900/30 rounded-full border border-blue-800/50">
            <Users className="text-blue-400" size={28} />
          </div>
        </div>

        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-400 font-bold tracking-wider mb-1">Available Safe Beds</p>
            <h2 className="text-3xl font-bold text-emerald-400">{metrics.available} <span className="text-sm text-slate-500">Beds</span></h2>
          </div>
          <div className="p-3 bg-emerald-900/30 rounded-full border border-emerald-800/50">
            <CheckCircle className="text-emerald-400" size={28} />
          </div>
        </div>

        <div className="bg-[#1e293b] border border-slate-700/60 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-400 font-bold tracking-wider mb-1">Critical / Full Shelters</p>
            <h2 className="text-3xl font-bold text-red-500">{metrics.criticalCount} <span className="text-sm text-slate-500">Zones</span></h2>
          </div>
          <div className="p-3 bg-red-900/30 rounded-full border border-red-800/50">
            <AlertTriangle className="text-red-500" size={28} />
          </div>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="flex items-center gap-4 bg-[#1e293b] p-2 rounded-lg border border-slate-700 w-fit">
        <Filter size={16} className="text-slate-400 ml-2" />
        <button onClick={() => setFilter('ALL')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'ALL' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
          All Shelters
        </button>
        <button onClick={() => setFilter('AVAILABLE')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'AVAILABLE' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
          Available Only
        </button>
        <button onClick={() => setFilter('CRITICAL')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${filter === 'CRITICAL' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
          Critical / Full
        </button>
      </div>

      {/* SHELTER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
        {filteredShelters.map((shelter) => {
          const occupancyPercent = shelter.capacity > 0 ? Math.round((shelter.occupied / shelter.capacity) * 100) : 0;
          let statusText, statusColor, barColor, bgGlow;
          
          if (occupancyPercent >= 100) {
            statusText = "SHELTER FULL"; statusColor = "text-red-500"; barColor = "bg-red-500"; bgGlow = "border-red-900/50 bg-red-950/10";
          } else if (occupancyPercent >= 90) {
            statusText = "CRITICAL LOAD"; statusColor = "text-orange-500"; barColor = "bg-orange-500"; bgGlow = "border-orange-900/30 bg-orange-950/10";
          } else if (occupancyPercent >= 70) {
            statusText = "FILLING FAST"; statusColor = "text-yellow-400"; barColor = "bg-yellow-400"; bgGlow = "border-slate-700/60";
          } else {
            statusText = "ACTIVE & SAFE"; statusColor = "text-emerald-400"; barColor = "bg-emerald-500"; bgGlow = "border-slate-700/60";
          }

          const isDispatching = dispatchStatus[shelter.id] === 'loading';
          const isSuccess = dispatchStatus[shelter.id] === 'success';

          return (
            <div key={shelter.id} className={`p-5 rounded-xl border shadow-lg flex flex-col justify-between transition-colors relative group ${bgGlow} bg-[#1e293b]`}>
              
              <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(shelter)} className="p-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(shelter.id)} className="p-1.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white rounded transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="flex justify-between items-start mb-4 pr-16">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{shelter.location}</h3>
                  <p className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${statusColor}`}>
                    <Activity size={12} /> STATUS: {statusText}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">
                    {shelter.occupied} <span className="text-sm font-normal text-slate-500">/ {shelter.capacity}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 uppercase">People Housed</p>
                </div>
              </div>

              <div className="mb-4">
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${Math.min(occupancyPercent, 100)}%` }}></div>
                </div>
                <div className="flex justify-between mt-1 text-[10px] font-mono text-slate-400">
                  <span>0%</span>
                  <span>{occupancyPercent}%</span>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-slate-700/60 pt-4 mt-2">
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Supplies Status:</p>
                  <p className={`text-xs font-bold ${shelter.status === 'Adequate' || shelter.status === 'Stocked' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {shelter.status}
                  </p>
                </div>
                
                <button 
                  onClick={() => handleDispatch(shelter.id)}
                  disabled={isDispatching || isSuccess}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                    ${isSuccess ? 'bg-emerald-600 text-white border border-emerald-400' : 
                      isDispatching ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 
                      'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_10px_rgba(37,99,235,0.3)]'}`}
                >
                  {isSuccess ? <><CheckCircle size={14} /> Dispatched</> : isDispatching ? <><span className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 border-t-transparent animate-spin"></span> Routing...</> : <><Truck size={14} /> Dispatch Aid</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CRUD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-slate-600 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-white font-bold flex items-center gap-2">
                {editingId ? <Edit2 size={18} className="text-blue-400"/> : <Plus size={18} className="text-emerald-400"/>}
                {editingId ? 'Edit Shelter Details' : 'Add New Shelter'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Shelter Name/Location</label>
                <input required type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors" placeholder="e.g. Pune Relief Camp" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Capacity</label>
                  <input required type="number" min="1" value={formData.total} onChange={(e) => setFormData({...formData, total: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="e.g. 500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Currently Filled</label>
                  <input required type="number" min="0" value={formData.filled} onChange={(e) => setFormData({...formData, filled: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="e.g. 250" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Supplies Status</label>
                <select value={formData.supplies} onChange={(e) => setFormData({...formData, supplies: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-blue-500">
                  <option value="Stocked">Stocked (Optimal)</option>
                  <option value="Adequate">Adequate (Stable)</option>
                  <option value="Low">Low (Warning)</option>
                  <option value="Depleted">Depleted (Critical)</option>
                </select>
              </div>

              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-bold transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-colors">
                  {editingId ? 'Save Changes' : 'Create Shelter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shelter;