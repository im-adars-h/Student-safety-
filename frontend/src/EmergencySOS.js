import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { AlertCircle, CheckCircle, Zap } from 'lucide-react';

const EmergencySOS = () => {
  const { token } = useAuth();
  const [status, setStatus] = useState('idle');

  const triggerSOS = async () => {
    setStatus('sending');
    try {
      const res = await fetch('http://localhost:4000/api/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: 'CRITICAL SOS',
          urgency: 'Critical',
          location: 'CURRENT LOCATION',
          description: 'EMERGENCY SOS TRIGGERED.',
          isAnonymous: false
        }),
      });
      if (res.ok) {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 10000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center">
      <div className="text-red-600 inline-flex p-2 bg-red-100 rounded-lg mb-3">
        <Zap size={20} className="fill-red-600" />
      </div>
      <h2 className="text-sm font-bold text-red-900 uppercase tracking-wider mb-1">Quick SOS</h2>
      <p className="text-[11px] text-red-700/70 font-medium mb-4">Immediate emergency broadcast</p>
      
      <button
        onClick={triggerSOS}
        disabled={status === 'sending' || status === 'success'}
        className={`w-full py-4 rounded-lg font-black text-xl tracking-tight transition-all active:scale-95 ${
          status === 'sending' ? 'bg-slate-200 text-slate-400' : 
          status === 'success' ? 'bg-green-600 text-white' : 
          'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200'
        }`}
      >
        {status === 'sending' ? '...' : status === 'success' ? 'SENT' : 'SOS'}
      </button>

      {status === 'success' && (
        <p className="mt-3 text-[10px] text-green-700 font-bold uppercase tracking-widest animate-pulse">
          Responders Dispatched
        </p>
      )}
    </div>
  );
};

export default EmergencySOS;
