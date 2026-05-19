import React from 'react';
import { Shield, Phone, Activity, Heart, MapPin, ArrowRight } from 'lucide-react';

const CampusResources = () => {
  const sections = [
    {
      title: 'Emergency',
      items: [
        { name: 'Campus Police', contact: '555-0123', icon: Shield, color: 'text-red-600' },
        { name: 'Medical Help', contact: '911', icon: Activity, color: 'text-red-600' },
      ]
    },
    {
      title: 'Support',
      items: [
        { name: 'Health Center', contact: '555-0199', icon: Heart, color: 'text-indigo-600' },
        { name: 'Counseling', contact: '555-0155', icon: Heart, color: 'text-purple-600' },
      ]
    },
    {
      title: 'Transit',
      items: [
        { name: 'Night Escort', contact: '555-0111', icon: MapPin, color: 'text-slate-900' },
        { name: 'Campus Shuttle', contact: '555-0122', icon: Phone, color: 'text-slate-900' },
      ]
    }
  ];

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-10">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight uppercase">Resource Directory</h1>
        <p className="text-sm text-slate-500">Official safety and wellness contact protocols.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="card-minimal flex flex-col">
            <div className="p-4 border-b border-slate-50 bg-slate-50/50">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{section.title}</h2>
            </div>
            <div className="p-2 flex-1">
              {section.items.map((item, iIdx) => (
                <div key={iIdx} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-all group">
                  <div className="flex items-center space-x-3">
                    <item.icon size={16} className={item.color} />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 tracking-tight leading-none">{item.name}</p>
                      <p className="text-[10px] font-medium text-slate-400">{item.contact}</p>
                    </div>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white transition-all">
                    <ArrowRight size={12} className="text-slate-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-xl p-8 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg font-bold tracking-tight">Need immediate dispatch?</h3>
            <p className="text-xs text-slate-400 font-medium">Responders are available 24 hours a day.</p>
          </div>
          <button className="bg-white text-slate-900 px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
            Call Dispatcher
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampusResources;
