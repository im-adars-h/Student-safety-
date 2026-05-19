import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';
import { 
  LayoutDashboard, Clock, CheckCircle2, 
  User, MapPin, Activity, ShieldAlert, 
  Search, Bell
} from 'lucide-react';

const Dashboard = () => {
  const { token, user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, investigating: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const socket = io('http://localhost:4000');
    socket.emit('join-room', 'authority');

    socket.on('new-incident', (incident) => {
      setIncidents((prev) => [incident, ...prev]);
      fetchStats();
    });

    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchIncidents = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/incidents', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setIncidents(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
      }
    };

    fetchStats();
    fetchIncidents();

    return () => socket.disconnect();
  }, [token]);

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`http://localhost:4000/api/incidents/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setIncidents(incidents.map(inc => inc.id === id ? { ...inc, status: newStatus } : inc));
        const oldInc = incidents.find(i => i.id === id);
        setStats(prev => ({
          ...prev,
          [oldInc.status.toLowerCase()]: prev[oldInc.status.toLowerCase()] - 1,
          [newStatus.toLowerCase()]: prev[newStatus.toLowerCase()] + 1
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredIncidents = incidents
    .filter(i => filter === 'All' || i.status === filter)
    .filter(i => 
      i.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
      {/* Refined Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-red-600 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Command Center</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Active Intelligence</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Authenticated</p>
            <p className="text-xs font-bold text-slate-700">{user?.name}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-bold italic">HQ</div>
        </div>
      </div>

      {/* Intelligence Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Alerts', value: stats.total, color: 'text-slate-900', bg: 'bg-white' },
          { label: 'Pending', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Active', value: stats.investigating, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Resolved', value: stats.resolved, color: 'text-green-600', bg: 'bg-green-50' }
        ].map((stat, i) => (
          <div key={i} className={`card-minimal p-5 ${stat.bg}`}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          {['All', 'Pending', 'Investigating', 'Resolved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${
                filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input 
            type="text" 
            placeholder="Search stream..."
            className="input-minimal pl-8 py-1.5 italic"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Incident Stream */}
      {loading ? (
        <div className="py-20 text-center animate-pulse space-y-3">
          <Activity size={24} className="mx-auto text-slate-300" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Syncing Stream...</p>
        </div>
      ) : filteredIncidents.length === 0 ? (
        <div className="card-minimal p-20 text-center border-dashed border-2 bg-transparent shadow-none">
          <p className="text-xs font-bold text-slate-300 uppercase tracking-widest italic">No Data Stream Matches</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIncidents.map((incident) => (
            <div key={incident.id} className="card-minimal group hover:border-slate-300 transition-all duration-300">
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`badge-minimal ${
                      incident.urgency === 'Critical' ? 'bg-red-50 text-red-600 border-red-100' : 
                      incident.urgency === 'High' ? 'bg-orange-50 text-orange-600 border-orange-100' : 
                      'bg-indigo-50 text-indigo-600 border-indigo-100'
                    }`}>
                      {incident.urgency}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {new Date(incident.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Status: <span className="ml-2 text-slate-900">{incident.status}</span>
                  </div>
                </div>

                <div className="flex flex-col xl:flex-row gap-8">
                  <div className="flex-1 space-y-4">
                    <h3 className="text-lg font-bold text-slate-800">{incident.type}</h3>
                    <p className="text-sm text-slate-600 italic bg-slate-50 p-4 rounded-lg border border-slate-100 leading-relaxed">
                      "{incident.description}"
                    </p>
                    <div className="flex flex-wrap gap-6 text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                      <div className="flex items-center"><MapPin size={14} className="mr-1.5 text-slate-400" />{incident.location}</div>
                      <div className="flex items-center"><User size={14} className="mr-1.5 text-slate-400" />{incident.isAnonymous ? 'REDACTED' : incident.reporterName}</div>
                    </div>
                  </div>

                  <div className="xl:w-48 flex flex-col justify-end space-y-2 pt-4 xl:pt-0 xl:border-l xl:pl-6 border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center xl:text-left">Protocol Update</p>
                    <div className="grid grid-cols-3 xl:grid-cols-1 gap-2">
                      {['Pending', 'Investigating', 'Resolved'].map(s => (
                        <button 
                          key={s}
                          onClick={() => updateStatus(incident.id, s)}
                          className={`py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all border ${
                            incident.status === s ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-400'
                          }`}
                        >
                          {s === 'Investigating' ? 'Active' : s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
