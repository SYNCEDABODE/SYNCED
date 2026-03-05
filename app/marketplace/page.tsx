'use client';

import { useState } from 'react';
import { Store, Search, Download, Star, Code, Zap } from 'lucide-react';

export default function MarketplacePage() {
  const [modules, setModules] = useState<any[]>([]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow">Marketplace</h1>
          <p className="text-cyan-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Discover and install new AI modules, personalities, and skills.</p>
        </div>
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400/60" size={18} />
          <input 
            type="text" 
            placeholder="Search modules..." 
            className="w-full md:w-64 bg-black/40 border border-cyan-900/40 rounded-none pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white font-mono placeholder:text-cyan-900/60"
          />
        </div>
      </header>

      {modules.length === 0 ? (
        <div className="glass-panel tech-border p-12 text-center flex flex-col items-center justify-center">
          <Store size={48} className="text-cyan-900 mb-4" />
          <h2 className="text-xl font-display font-bold text-cyan-400 mb-2 uppercase tracking-widest">Marketplace Offline</h2>
          <p className="text-cyan-400/60 font-mono text-sm uppercase tracking-widest max-w-md mx-auto">
            No modules are currently available for installation in your sector. Please check back later or connect to a global repository.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <div key={mod.id} className="glass-panel tech-border p-6 relative group border border-cyan-900/40 hover:border-cyan-500/50 transition-all flex flex-col h-full">
              <div className="absolute top-0 left-0 w-1 h-full bg-cyan-900/40 group-hover:bg-cyan-500/50 transition-colors" />
              <div className="flex justify-between items-start mb-6 pl-2">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-none flex items-center justify-center border ${mod.bg} ${mod.border} ${mod.color} shadow-[0_0_10px_currentColor]`}>
                    <mod.icon size={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-widest text-glow">{mod.name}</h3>
                    <p className="text-[10px] text-cyan-400/60 font-mono uppercase tracking-widest">{mod.author}</p>
                  </div>
                </div>
                <div className="px-2 py-1 rounded-none bg-black/40 border border-cyan-900/40 text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                  {mod.price}
                </div>
              </div>

              <p className="text-sm text-cyan-100/80 mb-8 flex-1 pl-2 font-mono">Enhance your AI ecosystem with this specialized module.</p>

              <div className="flex items-center justify-between pt-4 border-t border-cyan-900/40 mt-auto pl-2">
                <div className="flex items-center gap-4 text-[10px] text-cyan-400/60 font-mono uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <Star size={12} className="text-yellow-400" />
                    {mod.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download size={12} />
                    {mod.downloads}
                  </span>
                </div>
                <button className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 py-2 px-4 rounded-none text-xs font-mono uppercase tracking-widest transition-colors flex items-center gap-2 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  <Download size={14} />
                  Install
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
