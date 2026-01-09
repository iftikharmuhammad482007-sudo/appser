
import React from 'react';

interface AppPreviewProps {
  htmlCode: string;
  title: string;
}

const AppPreview: React.FC<AppPreviewProps> = ({ htmlCode, title }) => {
  if (!htmlCode) return null;

  return (
    <div className="flex-1 flex flex-col bg-[#020617] overflow-hidden relative">
      <div className="h-12 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 flex items-center px-6 justify-between shrink-0 z-20">
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/5">
             <i className="fas fa-atom text-[10px] text-indigo-400"></i>
             <span className="text-[10px] font-black text-slate-300 font-mono tracking-tight uppercase">{title}.planet</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Neural Stream</span>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-white overflow-hidden m-4 rounded-2xl shadow-2xl border border-white/5">
        <iframe 
          title={title}
          srcDoc={htmlCode}
          className="w-full h-full border-none"
          sandbox="allow-scripts allow-modals allow-forms allow-popups allow-downloads allow-presentation"
          allow="camera; microphone; geolocation"
        />
      </div>
    </div>
  );
};

export default AppPreview;
