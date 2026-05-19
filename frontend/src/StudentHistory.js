import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Clock, CheckCircle2, MapPin, Tag, ShieldAlert, ChevronRight } from 'lucide-react';

const StudentHistory = () => {
  const { token, user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:4000/api/my-incidents', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setIncidents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token]);

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-green-50 text-green-700 border-green-100';
      case 'Investigating': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      default: return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-100 pb-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Reporting History</h2>
          <p className="text-sm text-slate-500">Track progress of your safety alerts.</p>
        </div>
        <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 hidden sm:block">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1 text-center">Active</p>
          <p className="text-sm font-black text-slate-900 leading-none text-center">
            {incidents.filter(i => i.status !== 'Resolved').length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : incidents.length === 0 ? (
        <div className="card-minimal p-16 text-center">
          <CheckCircle2 size={32} className="text-slate-200 mx-auto mb-4" />
          <h3 className="text-sm font-bold text-slate-800">No reports found</h3>
          <p className="text-xs text-slate-500 mt-1">Your history will appear here once you submit a report.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map((incident) => (
            <div key={incident.id} className="card-minimal group hover:border-slate-300 transition-colors">
              <div className="p-5">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`badge-minimal ${getStatusStyles(incident.status)}`}>
                      {incident.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center uppercase tracking-widest">
                      <Clock size={12} className="mr-1.5" /> {new Date(incident.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {incident.isAnonymous && (
                    <span className="flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                      <ShieldAlert size={10} className="mr-1" /> Anonymous
                    </span>
                  )}
                </div>
                
                <div className="flex justify-between items-center gap-6">
                  <div className="flex-1 space-y-3">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">{incident.type}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed italic">"{incident.description}"</p>
                    
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center text-[11px] font-medium text-slate-500">
                        <MapPin size={14} className="mr-1.5 text-slate-400" />
                        {incident.location}
                      </div>
                      <div className="flex items-center text-[11px] font-medium text-slate-500">
                        <Tag size={14} className="mr-1.5 text-slate-400" />
                        Priority: {incident.urgency}
                      </div>
                    </div>
                  </div>
                  <div className="hidden sm:block text-slate-200 group-hover:text-slate-400 transition-colors">
                    <ChevronRight size={24} />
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

export default StudentHistory;
