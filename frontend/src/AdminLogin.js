import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { ShieldAlert, Lock, ArrowLeft } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      
      if (res.ok) {
        if (data.user.role !== 'authority') {
          setError('Access Denied');
          return;
        }
        login(data.user, data.token);
        navigate('/admin/dashboard');
      } else {
        setError(data.message || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6">
      <div className="w-full max-w-sm space-y-6">
        <button 
          onClick={() => navigate('/login')}
          className="flex items-center text-slate-500 hover:text-slate-300 text-xs font-bold uppercase tracking-widest transition-colors mb-4"
        >
          <ArrowLeft size={14} className="mr-2" /> Student Portal
        </button>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl">
          <div className="text-center space-y-2 mb-8">
            <div className="inline-flex p-2 bg-red-500/10 text-red-500 rounded-lg mb-2">
              <ShieldAlert size={20} />
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight uppercase">Admin Login</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-[0.2em]">Authority Access Only</p>
          </div>
          
          {error && (
            <div className="text-[10px] font-bold text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/20 mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official Email</label>
              <input
                type="email"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-600"
                placeholder="admin@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Secure Passcode</label>
              <input
                type="password"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-600"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-2.5 rounded-lg transition-all flex items-center justify-center uppercase tracking-widest text-xs mt-6"
            >
              <Lock size={14} className="mr-2" /> Unlock
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
