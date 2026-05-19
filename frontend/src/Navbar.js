import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Shield, LogOut, FileText, Clock, HelpCircle, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    const isAuthority = user?.role === 'authority';
    logout();
    navigate(isAuthority ? '/admin/login' : '/login');
  };

  if (!user) return null;

  const isAdmin = user.role === 'authority';

  return (
    <nav className={`sticky top-0 z-50 ${
      isAdmin ? 'bg-slate-900 text-white' : 'bg-white border-b border-slate-200 text-slate-900'
    }`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between h-14">
          <div className="flex items-center space-x-6">
            <div 
              onClick={() => navigate('/')} 
              className="flex items-center cursor-pointer space-x-2 group"
            >
              <Shield size={18} className={isAdmin ? 'text-red-500' : 'text-slate-900'} />
              <span className="text-sm font-bold tracking-tight uppercase">Campus Safety</span>
            </div>

            <div className="hidden md:flex items-center space-x-1">
              {isAdmin ? (
                <button 
                  onClick={() => navigate('/admin/dashboard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    location.pathname === '/admin/dashboard' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Dashboard
                </button>
              ) : (
                <>
                  <button 
                    onClick={() => navigate('/report')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      location.pathname === '/report' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Report
                  </button>
                  <button 
                    onClick={() => navigate('/history')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      location.pathname === '/history' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    History
                  </button>
                  <button 
                    onClick={() => navigate('/resources')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      location.pathname === '/resources' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Resources
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-[10px] font-black uppercase tracking-widest opacity-40">
              {user.name.split(' ')[0]}
            </div>
            <button
              onClick={handleLogout}
              className={`p-1.5 rounded-lg transition-all ${
                isAdmin ? 'text-slate-500 hover:text-red-400 hover:bg-white/5' : 'text-slate-400 hover:text-red-500 hover:bg-slate-100'
              }`}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
