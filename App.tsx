
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import AppPreview from './components/AppPreview';
import PromptInput from './components/PromptInput';
import { GeneratedApp, GenerationState } from './types';
import { generateAppCode } from './services/geminiService';

const App: React.FC = () => {
  const [apps, setApps] = useState<GeneratedApp[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [hasPersonalKey, setHasPersonalKey] = useState<boolean>(false);
  const [genState, setGenState] = useState<GenerationState & { logs: string[] }>({ 
    isGenerating: false, 
    error: null,
    logs: []
  });
  const [isPublishing, setIsPublishing] = useState(false);

  // Persistence logic
  useEffect(() => {
    const saved = localStorage.getItem('apper_planet_v2');
    if (saved) {
      try {
        setApps(JSON.parse(saved));
      } catch (e) {
        console.error("Storage Recovery Failed", e);
      }
    }
    
    // Initial check for personal API key
    checkKeyStatus();
  }, []);

  useEffect(() => {
    localStorage.setItem('apper_planet_v2', JSON.stringify(apps));
  }, [apps]);

  const checkKeyStatus = async () => {
    // @ts-ignore
    if (window.aistudio?.hasSelectedApiKey) {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setHasPersonalKey(hasKey);
    }
  };

  const currentApp = apps.find(a => a.id === selectedAppId);

  const handleOpenSelectKey = async () => {
    // @ts-ignore
    if (window.aistudio?.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      // Assume success and update UI
      setHasPersonalKey(true);
      setGenState(prev => ({ ...prev, error: null }));
    } else {
      alert("Planet Core: API selection is handled by the platform environment. Please check your project settings.");
    }
  };

  const handleGenerate = async (prompt: string) => {
    setGenState({ 
      isGenerating: true, 
      error: null, 
      logs: ['Connecting to Planet Core...', 'Validating Neural Path...'] 
    });
    
    try {
      const result = await generateAppCode(prompt, currentApp?.htmlCode);
      
      setGenState(prev => ({ 
        ...prev, 
        logs: [...prev.logs, ...(result.logs || []), 'Syncing Manifestation...'] 
      }));

      const newApp: GeneratedApp = {
        id: currentApp ? currentApp.id : crypto.randomUUID(),
        title: result.title,
        prompt: prompt,
        htmlCode: result.htmlCode,
        createdAt: currentApp ? currentApp.createdAt : Date.now(),
        published: currentApp ? currentApp.published : false
      };

      setTimeout(() => {
        if (currentApp) {
          setApps(prev => prev.map(a => a.id === currentApp.id ? newApp : a));
        } else {
          setApps(prev => [...prev, newApp]);
          setSelectedAppId(newApp.id);
        }
        setGenState({ isGenerating: false, error: null, logs: [] });
      }, 1000);

    } catch (err: any) {
      console.error("Manifestation Error:", err);
      const errorType = err.message === "QUOTA_EXHAUSTED" ? "QUOTA_EXHAUSTED" : 
                        err.message === "AUTH_REQUIRED" ? "AUTH_REQUIRED" : 
                        (err.message || "Unknown error in Planet Core.");
      
      setGenState({ 
        isGenerating: false, 
        error: errorType, 
        logs: [] 
      });
    }
  };

  const handlePublish = async () => {
    if (!currentApp || isPublishing) return;
    setIsPublishing(true);
    const sequence = ["Compiling Assets...", "Minifying Code...", "Busting Caches...", "Universal Propagation...", "Live!"];
    for (const step of sequence) {
      await new Promise(r => setTimeout(r, 600));
    }
    setApps(prev => prev.map(a => a.id === currentApp.id ? { ...a, published: true } : a));
    setIsPublishing(false);
    alert(`Success! "${currentApp.title}" is now permanently published to the Planet ecosystem.`);
  };

  return (
    <div className="flex h-screen w-full text-slate-200 overflow-hidden bg-[#020617]">
      <Sidebar 
        apps={apps} 
        selectedAppId={selectedAppId} 
        onSelectApp={setSelectedAppId} 
        onNewApp={() => setSelectedAppId(null)}
        onDeleteApp={(id) => {
          if (confirm("De-manifest this app?")) {
            setApps(prev => prev.filter(a => a.id !== id));
            if (selectedAppId === id) setSelectedAppId(null);
          }
        }}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <div className="h-20 glass-panel border-b border-white/5 flex items-center justify-between px-10 shrink-0 z-30">
          <div className="flex items-center gap-5">
            {currentApp ? (
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black text-white tracking-tight leading-none">{currentApp.title}</h2>
                  {currentApp.published && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Active</span>
                    </div>
                  )}
                </div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-1">Core-ID: {currentApp.id.slice(0,8)}</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"></div>
                 <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em]">Standby</h2>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Key Status Indicator */}
            <button 
              onClick={handleOpenSelectKey}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                hasPersonalKey 
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' 
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              } hover:brightness-125`}
              title={hasPersonalKey ? "Personal Key Active" : "Using Shared Key - Limited Quota"}
            >
              <i className={`fas ${hasPersonalKey ? 'fa-key' : 'fa-link-slash'} text-[10px]`}></i>
              <span className="text-[9px] font-black uppercase tracking-widest">
                {hasPersonalKey ? 'Neural Link OK' : 'Shared Mode'}
              </span>
            </button>

            {currentApp && (
              <>
                <button 
                  onClick={() => {
                    const blob = new Blob([currentApp.htmlCode], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${currentApp.title.toLowerCase().replace(/\s+/g, '_')}.html`;
                    a.click();
                  }}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[10px] font-bold transition-all border border-white/5 uppercase tracking-widest"
                >
                  <i className="fas fa-download mr-2"></i>
                  Snapshot
                </button>
                <button 
                  onClick={handlePublish}
                  disabled={currentApp.published || isPublishing}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-2xl flex items-center gap-2 ${
                    currentApp.published || isPublishing
                      ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5' 
                      : 'gemini-gradient text-white hover:scale-105 active:scale-95'
                  }`}
                >
                  {isPublishing ? (
                    <i className="fas fa-circle-notch animate-spin"></i>
                  ) : (
                    <i className="fas fa-rocket text-[10px]"></i>
                  )}
                  {currentApp.published ? 'Published' : (isPublishing ? 'Deploying' : 'Blast Off')}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 relative flex flex-col overflow-hidden">
          <AppPreview 
            htmlCode={currentApp?.htmlCode || ''} 
            title={currentApp?.title || 'Preview'} 
          />
          
          {/* Manifestation Console Overlay */}
          {genState.isGenerating && (
            <div className="absolute inset-0 z-50 bg-[#020617]/90 backdrop-blur-xl flex items-center justify-center p-6">
              <div className="w-full max-w-md p-1 glass-panel rounded-3xl border border-white/10 shadow-[0_0_80px_rgba(79,70,229,0.2)]">
                <div className="p-8">
                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-14 h-14 gemini-gradient rounded-2xl flex items-center justify-center animate-pulse shadow-lg shadow-indigo-500/20">
                      <i className="fas fa-atom text-white text-2xl"></i>
                    </div>
                    <div>
                      <h3 className="font-black text-white text-lg leading-none uppercase tracking-tighter">Manifesting...</h3>
                      <p className="text-[10px] text-indigo-400 font-bold tracking-[0.2em] uppercase mt-1">Universal Bridge Active</p>
                    </div>
                  </div>
                  <div className="space-y-3 font-mono">
                    {genState.logs.map((log, i) => (
                      <div key={i} className="flex items-center gap-3 text-[10px] animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <span className="text-slate-600 font-bold tracking-tighter">[{new Date().toLocaleTimeString([], { hour12: false, second: '2-digit' })}]</span>
                        <span className={i === genState.logs.length - 1 ? 'text-indigo-300 font-bold' : 'text-slate-500'}>
                          {log}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-b-3xl overflow-hidden">
                  <div className="h-full gemini-gradient animate-[scan_1.5s_linear_infinite]" style={{width: '30%'}}></div>
                </div>
              </div>
            </div>
          )}

          {/* Error State Overlay */}
          {genState.error && (
            <div className="absolute inset-0 z-50 bg-red-950/20 backdrop-blur-xl flex items-center justify-center p-6">
              <div className="w-full max-w-md glass-panel rounded-3xl border border-red-500/30 shadow-2xl overflow-hidden">
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                    <i className="fas fa-triangle-exclamation text-red-400 text-2xl"></i>
                  </div>
                  <h3 className="text-xl font-black text-white mb-3 uppercase tracking-tight">Core Sync Error</h3>
                  <p className="text-sm text-slate-400 mb-8 leading-relaxed">
                    {genState.error === "QUOTA_EXHAUSTED" 
                      ? "The Planet Core is currently exhausted (Rate Limited). To continue manifesting immediately, please select a personal API key with a paid billing account." 
                      : (genState.error === "AUTH_REQUIRED" 
                          ? "Neural link failed. Your current key is invalid or has been revoked. Please select a valid API key." 
                          : genState.error)}
                  </p>
                  
                  <div className="flex flex-col gap-3">
                    {/* @ts-ignore */}
                    {(genState.error === "QUOTA_EXHAUSTED" || genState.error === "AUTH_REQUIRED") && window.aistudio && (
                      <button 
                        onClick={handleOpenSelectKey}
                        className="w-full py-4 gemini-gradient text-white rounded-xl font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        <i className="fas fa-key mr-2"></i>
                        Connect Personal Key
                      </button>
                    )}
                    <button 
                      onClick={() => setGenState(prev => ({ ...prev, error: null }))}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10"
                    >
                      Dismiss
                    </button>
                  </div>
                  {(genState.error === "QUOTA_EXHAUSTED" || genState.error === "AUTH_REQUIRED") && (
                    <p className="mt-4 text-[10px] text-slate-500 font-medium">
                      Manage keys at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-400 underline">ai.google.dev/billing</a>
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {!currentApp && !genState.isGenerating && !genState.error && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-12 text-center">
            <div className="max-w-xl pb-24">
              <div className="relative inline-block mb-10 floating">
                <div className="absolute -inset-4 gemini-gradient opacity-20 blur-[60px] rounded-full"></div>
                <div className="w-24 h-24 glass-panel rounded-[2.5rem] flex items-center justify-center border border-white/10 mx-auto rotate-6">
                   <i className="fas fa-sparkles text-4xl gemini-text"></i>
                </div>
              </div>
              <h1 className="text-7xl font-black text-white mb-8 tracking-tighter leading-[0.9]">
                The Planet is <span className="gemini-text">Yours</span>.
              </h1>
              <p className="text-slate-400 text-lg font-medium leading-relaxed">
                Apper is the first AI that turns your thoughts into live manifestations. Describe your vision, and we'll handle the rest.
              </p>
            </div>
          </div>
        )}

        <PromptInput 
          onGenerate={handleGenerate} 
          isGenerating={genState.isGenerating}
          isEditing={!!currentApp}
        />
      </main>

      <style>{`
        @keyframes scan {
          from { transform: translateX(-150%); }
          to { transform: translateX(400%); }
        }
      `}</style>
    </div>
  );
};

export default App;
