import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { Send, CheckCircle, UserX, User, Info } from 'lucide-react';
import EmergencySOS from './EmergencySOS';

const ReportIncident = () => {
  const { token, user } = useAuth();
  const [formData, setFormData] = useState({
    type: 'Security',
    location: '',
    urgency: 'Medium',
    description: '',
    isAnonymous: false
  });
  const [status, setStatus] = useState('idle');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('http://localhost:4000/api/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStatus('success');
        setFormData({ type: 'Security', location: '', urgency: 'Medium', description: '', isAnonymous: false });
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">New Report</h1>
            <p className="text-sm text-slate-500">Provide details to alert campus responders.</p>
          </div>

          <div className="card-minimal">
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-0.5">Category</label>
                  <select
                    className="input-minimal"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                  >
                    <option>Security</option>
                    <option>Medical</option>
                    <option>Harassment</option>
                    <option>Theft</option>
                    <option>Maintenance</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-0.5">Urgency</label>
                  <select
                    className="input-minimal font-semibold"
                    value={formData.urgency}
                    onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-0.5">Location</label>
                <input
                  type="text"
                  placeholder="e.g., Library, Level 2"
                  className="input-minimal"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-0.5">Description</label>
                <textarea
                  rows="4"
                  placeholder="Describe the incident..."
                  className="input-minimal resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                ></textarea>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className={`p-1.5 rounded-md ${formData.isAnonymous ? 'bg-slate-200 text-slate-600' : 'bg-slate-900 text-white'}`}>
                    {formData.isAnonymous ? <UserX size={14} /> : <User size={14} />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Anonymous Reporting</p>
                    <p className="text-[10px] text-slate-500">Identity hidden from responders</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, isAnonymous: !formData.isAnonymous})}
                  className={`w-10 h-5 rounded-full transition-all relative ${formData.isAnonymous ? 'bg-slate-900' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${formData.isAnonymous ? 'left-6' : 'left-1'}`}></div>
                </button>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
                  ID: {formData.isAnonymous ? 'Redacted' : user?.name.split(' ')[0]}
                </div>
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className={`btn-minimal min-w-[120px] ${status === 'loading' ? 'opacity-50' : ''}`}
                >
                  {status === 'loading' ? 'Sending...' : 'Submit Report'}
                </button>
              </div>

              {status === 'success' && (
                <div className="text-xs font-bold text-green-700 bg-green-50 p-3 rounded-lg border border-green-100 flex items-center">
                  <CheckCircle size={14} className="mr-2" /> Report submitted successfully.
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <EmergencySOS />
          
          <div className="card-minimal p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Info size={14} className="mr-2 text-slate-400" /> Protocols
            </h3>
            <div className="space-y-3">
              {[
                "Stay in a secure area.",
                "Be specific about location.",
                "Use SOS for life threats only."
              ].map((text, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className="w-4 h-4 rounded bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 flex-shrink-0 mt-0.5">{i+1}</div>
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIncident;
