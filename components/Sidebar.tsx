
import React from 'react';
import { GeneratedApp } from '../types';

interface SidebarProps {
  apps: GeneratedApp[];
  selectedAppId: string | null;
  onSelectApp: (id: string) => void;
  onNewApp: () => void;
  onDeleteApp: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ apps, selectedAppId, onSelectApp, onNewApp, onDeleteApp }) => {
  return (
    <div className="w-72 glass-panel border-r border-white/5 flex flex-col h-full overflow-hidden shrink-0 z-10">
      <div className="p-8">
        <div className="flex items-center gap-4 mb-10 group cursor-pointer" onClick={onNewApp}>
          <div className="w-12 h-12 gemini-gradient rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/30 group-hover:scale-110 transition-transform duration-300">
            <i className="fas fa-sparkles text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-white leading-none">APPER</h1>
            <span className="text-[10px] font-bold text-purple-400 tracking-[0.2em] uppercase">Planet OS</span>
          </div>
        </div>
        
        <button 
          onClick={onNewApp}
          className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-semibold transition-all flex items-center justify-center gap-3 border border-white/10 active:scale-95 group"
        >
          <i className="fas fa-plus text-xs group-hover:rotate-90 transition-transform"></i>
          Create New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-1">
        <div className="flex items-center justify-between px-3 mb-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Library</p>
          <span className="text-[10px] font-bold text-slate-600 bg-white/5 px-2 py-0.5 rounded-full">{apps.length}</span>
        </div>
        
        {apps.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
              <i className="fas fa-ghost text-slate-700"></i>
            </div>
            <p className="text-xs text-slate-500 font-medium">Your creative space is empty.</p>
          </div>
        ) : (
          apps.sort((a, b) => b.createdAt - a.createdAt).map(app => (
            <div 
              key={app.id}
              className={`group flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all duration-200 ${
                selectedAppId === app.id 
                ? 'bg-purple-600/20 text-white border border-purple-500/30' 
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
              }`}
              onClick={() => onSelectApp(app.id)}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  selectedAppId === app.id ? 'bg-purple-500/20' : 'bg-slate-800/50'
                }`}>
                  <i className={`fas ${app.published ? 'fa-globe text-emerald-400' : 'fa-code'} text-xs shrink-0`}></i>
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-semibold leading-tight">{app.title}</span>
                  <span className="text-[10px] opacity-50 truncate">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteApp(app.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-all"
              >
                <i className="fas fa-trash-alt text-[10px]"></i>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="p-6 mt-auto">
        <div className="glass-panel rounded-2xl p-4 flex items-center gap-4 border border-white/5 bg-white/[0.02]">
          <div className="w-10 h-10 rounded-full gemini-gradient p-[1px]">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
               <i className="fas fa-user-astronaut text-slate-300"></i>
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-slate-200 truncate">Explorer Mode</span>
            <span className="text-[10px] text-slate-500 font-medium">Planet Guest</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
