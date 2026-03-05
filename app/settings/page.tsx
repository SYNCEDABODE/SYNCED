'use client';

import { Save, Shield, Key, Bell, CreditCard, User } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow">System Settings</h1>
          <p className="text-cyan-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Configure your Synced Abode preferences and security.</p>
        </div>
        <button className="w-full md:w-auto bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 font-bold py-3 px-6 rounded-none flex items-center justify-center gap-2 transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] uppercase tracking-widest tech-border">
          <Save size={18} />
          <span>Save Config</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-2">
          <button className="w-full text-left px-4 py-3 rounded-none bg-cyan-900/20 border-l-2 border-cyan-400 text-cyan-400 font-mono text-sm uppercase tracking-widest flex items-center gap-3">
            <User size={18} />
            Profile
          </button>
          <button className="w-full text-left px-4 py-3 rounded-none text-cyan-400/60 hover:bg-cyan-900/10 hover:text-cyan-400 transition-colors font-mono text-sm uppercase tracking-widest flex items-center gap-3 border-l-2 border-transparent hover:border-cyan-900/40">
            <Shield size={18} />
            Security
          </button>
          <button className="w-full text-left px-4 py-3 rounded-none text-cyan-400/60 hover:bg-cyan-900/10 hover:text-cyan-400 transition-colors font-mono text-sm uppercase tracking-widest flex items-center gap-3 border-l-2 border-transparent hover:border-cyan-900/40">
            <Key size={18} />
            API Keys
          </button>
          <button className="w-full text-left px-4 py-3 rounded-none text-cyan-400/60 hover:bg-cyan-900/10 hover:text-cyan-400 transition-colors font-mono text-sm uppercase tracking-widest flex items-center gap-3 border-l-2 border-transparent hover:border-cyan-900/40">
            <Bell size={18} />
            Notifications
          </button>
          <button className="w-full text-left px-4 py-3 rounded-none text-cyan-400/60 hover:bg-cyan-900/10 hover:text-cyan-400 transition-colors font-mono text-sm uppercase tracking-widest flex items-center gap-3 border-l-2 border-transparent hover:border-cyan-900/40">
            <CreditCard size={18} />
            Billing
          </button>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel tech-border p-6 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50" />
            <h2 className="font-display font-semibold text-xl mb-6 uppercase tracking-widest text-cyan-400">Profile Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">DISPLAY NAME</label>
                <input 
                  type="text" 
                  defaultValue="Commander"
                  className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">EMAIL ADDRESS</label>
                <input 
                  type="email" 
                  defaultValue="commander@syncedabode.ai"
                  className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono"
                />
              </div>
            </div>
          </div>

          <div className="glass-panel tech-border p-6 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50" />
            <h2 className="font-display font-semibold text-xl mb-6 uppercase tracking-widest text-cyan-400">System Preferences</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-black/40 border border-cyan-900/40">
                <div>
                  <h3 className="font-mono text-sm uppercase tracking-widest text-cyan-100">Auto-Sync Memory Vault</h3>
                  <p className="text-xs text-cyan-400/60 mt-1 font-mono uppercase tracking-wider">Automatically share new memories across all active agents.</p>
                </div>
                <div className="w-12 h-6 bg-cyan-500/20 border border-cyan-500/50 rounded-none relative cursor-pointer shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  <div className="w-4 h-4 bg-cyan-400 rounded-none absolute right-1 top-0.5 shadow-sm"></div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-black/40 border border-cyan-900/40">
                <div>
                  <h3 className="font-mono text-sm uppercase tracking-widest text-cyan-100">Strict Agent Isolation</h3>
                  <p className="text-xs text-cyan-400/60 mt-1 font-mono uppercase tracking-wider">Prevent agents from communicating outside of designated scenes.</p>
                </div>
                <div className="w-12 h-6 bg-black/60 border border-cyan-900/40 rounded-none relative cursor-pointer">
                  <div className="w-4 h-4 bg-cyan-900 rounded-none absolute left-1 top-0.5 shadow-sm"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
