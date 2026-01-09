
import React, { useState } from 'react';

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  isEditing: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({ onGenerate, isGenerating, isEditing }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isGenerating) {
      onGenerate(prompt.trim());
      setPrompt('');
    }
  };

  return (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-3xl px-8 z-40">
      <form 
        onSubmit={handleSubmit}
        className={`group relative glass-panel p-2.5 rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex items-center gap-4 transition-all duration-500 border-white/10 ${
            isGenerating ? 'ring-2 ring-indigo-500/50 scale-95 opacity-80' : 'hover:ring-1 hover:ring-white/20'
        }`}
      >
        <div className="absolute -inset-0.5 gemini-gradient opacity-0 blur-2xl group-hover:opacity-10 transition-opacity rounded-[2.5rem] -z-10"></div>
        
        <div className="w-12 h-12 rounded-[1.2rem] bg-white/5 flex items-center justify-center shrink-0 border border-white/5">
          <i className={`fas ${isGenerating ? 'fa-spinner animate-spin text-indigo-400' : (isEditing ? 'fa-wand-magic-sparkles text-indigo-400' : 'fa-brain text-slate-500')}`}></i>
        </div>

        <input 
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={isEditing ? "Refine manifestation..." : "Manifest something new..."}
          className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-600 text-sm font-semibold py-3 px-1 tracking-tight"
          disabled={isGenerating}
        />

        <button 
          type="submit"
          disabled={!prompt.trim() || isGenerating}
          className={`h-12 px-8 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 relative overflow-hidden group/btn ${
            isGenerating 
              ? 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5' 
              : 'gemini-gradient text-white shadow-xl shadow-indigo-600/20 active:scale-95'
          }`}
        >
          {isGenerating ? (
            <span className="flex gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-.3s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-.5s]"></span>
            </span>
          ) : (
            <>
              <span>{isEditing ? 'Sync' : 'Execute'}</span>
              <i className="fas fa-arrow-right text-[8px] group-hover/btn:translate-x-1 transition-transform"></i>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default PromptInput;
