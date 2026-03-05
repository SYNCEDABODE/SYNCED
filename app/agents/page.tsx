'use client';

import { useState, useEffect } from 'react';
import { Settings, Plus, Cpu, SlidersHorizontal, Trash2, Power, Loader2, Save, X } from 'lucide-react';

type Agent = {
  id: number;
  name: string;
  role: string;
  status: string;
  type: string;
  personality: string;
  systemPrompt: string;
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  
  const [newAgent, setNewAgent] = useState({
    name: '',
    role: '',
    personality: '',
    systemPrompt: ''
  });

  useEffect(() => {
    fetch('/api/agents')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setAgents(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch agents:', err);
        setError(err.message || 'Failed to fetch agents');
        setIsLoading(false);
      });
  }, []);

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.name || !newAgent.role || !newAgent.systemPrompt) return;
    
    setIsAdding(true);
    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAgent)
      });
      const savedAgent = await res.json();
      setAgents([...agents, savedAgent]);
      setNewAgent({ name: '', role: '', personality: '', systemPrompt: '' });
    } catch (err) {
      console.error('Failed to save agent:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgent) return;

    try {
      const res = await fetch(`/api/agents/${editingAgent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingAgent)
      });
      const updatedAgent = await res.json();
      setAgents(agents.map(a => a.id === updatedAgent.id ? updatedAgent : a));
      setEditingAgent(null);
    } catch (err) {
      console.error('Failed to update agent:', err);
    }
  };

  const toggleStatus = async (agent: Agent) => {
    const newStatus = agent.status === 'active' ? 'idle' : 'active';
    try {
      const res = await fetch(`/api/agents/${agent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const updatedAgent = await res.json();
      setAgents(agents.map(a => a.id === updatedAgent.id ? updatedAgent : a));
    } catch (err) {
      console.error('Failed to update agent status:', err);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow">Agent Roster</h1>
          <p className="text-cyan-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Manage, tune, and monitor your personal AI entities.</p>
        </div>
      </header>

      {/* Add New Agent Form */}
      <div className="glass-panel tech-border p-6 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50" />
        <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2 uppercase tracking-widest">
          <Plus size={20} className="text-cyan-400" />
          Deploy New Agent
        </h2>
        <form onSubmit={handleAddAgent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            type="text" 
            placeholder="Agent Name (e.g., Budi)" 
            value={newAgent.name}
            onChange={e => setNewAgent({...newAgent, name: e.target.value})}
            className="bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white font-mono placeholder:text-cyan-900"
            required
          />
          <input 
            type="text" 
            placeholder="Role (e.g., Accountant)" 
            value={newAgent.role}
            onChange={e => setNewAgent({...newAgent, role: e.target.value})}
            className="bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white font-mono placeholder:text-cyan-900"
            required
          />
          <input 
            type="text" 
            placeholder="Personality Summary (e.g., Strict, detail-oriented)" 
            value={newAgent.personality}
            onChange={e => setNewAgent({...newAgent, personality: e.target.value})}
            className="md:col-span-2 bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white font-mono placeholder:text-cyan-900"
            required
          />
          <textarea 
            placeholder="System Prompt (The exact instructions given to the LLM)" 
            value={newAgent.systemPrompt}
            onChange={e => setNewAgent({...newAgent, systemPrompt: e.target.value})}
            className="md:col-span-2 bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white min-h-[100px] font-mono placeholder:text-cyan-900"
            required
          />
          <button 
            type="submit" 
            disabled={isAdding}
            className="md:col-span-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 font-bold py-3 px-6 rounded-none flex items-center justify-center gap-2 transition-all disabled:opacity-50 uppercase tracking-widest tech-border"
          >
            {isAdding ? <Loader2 size={18} className="animate-spin" /> : <Cpu size={18} />}
            <span>Initialize Deployment</span>
          </button>
        </form>
      </div>

      {/* Edit Agent Modal */}
      {editingAgent && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel tech-border p-6 w-full max-w-2xl border border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.15)] relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500/50" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display font-bold text-2xl flex items-center gap-2 uppercase tracking-widest text-glow">
                <SlidersHorizontal className="text-cyan-400" />
                Tuning: {editingAgent.name}
              </h2>
              <button onClick={() => setEditingAgent(null)} className="text-cyan-400/60 hover:text-cyan-400 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateAgent} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">Personality Summary</label>
                <input 
                  type="text" 
                  value={editingAgent.personality}
                  onChange={e => setEditingAgent({...editingAgent, personality: e.target.value})}
                  className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">System Prompt (Core Directive)</label>
                <textarea 
                  value={editingAgent.systemPrompt}
                  onChange={e => setEditingAgent({...editingAgent, systemPrompt: e.target.value})}
                  className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white min-h-[200px] font-mono"
                />
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-cyan-900/40 mt-6">
                <button 
                  type="button"
                  onClick={() => setEditingAgent(null)}
                  className="px-6 py-2 rounded-none border border-cyan-900/40 bg-black/40 hover:bg-cyan-900/20 text-cyan-400/80 transition-colors font-mono uppercase tracking-widest text-xs"
                >
                  Abort
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 rounded-none bg-cyan-500/20 border border-cyan-500/50 hover:bg-cyan-500/30 text-cyan-400 font-bold flex items-center gap-2 transition-colors shadow-[0_0_15px_rgba(6,182,212,0.4)] font-mono uppercase tracking-widest text-xs"
                >
                  <Save size={16} />
                  Commit Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-none text-sm font-mono uppercase tracking-widest">
          [ ERROR ] {error}. Please try refreshing the page.
        </div>
      )}

      {/* Agents Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={32} className="animate-spin text-cyan-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <div key={agent.id} className="glass-panel tech-border p-6 relative group border border-cyan-900/40 hover:border-cyan-500/50 transition-all flex flex-col">
              <div className="absolute top-0 left-0 w-1 h-full bg-cyan-900/40 group-hover:bg-cyan-500/50 transition-colors" />
              <div className="flex justify-between items-start mb-6 pl-2">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-none flex items-center justify-center border ${agent.status === 'active' ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]' : 'bg-black/40 border-cyan-900/40 text-cyan-900'}`}>
                    <Cpu size={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-widest text-glow">{agent.name}</h3>
                    <p className="text-xs text-cyan-400/60 font-mono uppercase">{agent.role}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-none text-[10px] font-mono border tracking-widest ${agent.status === 'active' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-black/40 border-cyan-900/40 text-cyan-900'}`}>
                  {agent.status.toUpperCase()}
                </div>
              </div>

              <div className="space-y-4 mb-8 flex-1 pl-2">
                <div>
                  <span className="text-[10px] text-cyan-400/40 font-mono uppercase tracking-widest block mb-1">Core Engine</span>
                  <span className="text-sm text-cyan-100 font-mono">{agent.type}</span>
                </div>
                <div>
                  <span className="text-[10px] text-cyan-400/40 font-mono uppercase tracking-widest block mb-1">Personality</span>
                  <span className="text-sm text-cyan-100 font-mono">{agent.personality}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-cyan-900/40 mt-auto pl-2">
                <button 
                  onClick={() => setEditingAgent(agent)}
                  className="flex-1 bg-black/40 border border-cyan-900/40 hover:bg-cyan-900/20 text-cyan-400 py-2 rounded-none text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                >
                  <SlidersHorizontal size={14} />
                  Tune
                </button>
                <button 
                  onClick={() => toggleStatus(agent)}
                  className={`p-2 rounded-none border transition-colors ${agent.status === 'active' ? 'bg-black/40 border-cyan-900/40 hover:bg-red-500/10 hover:border-red-500/50 text-cyan-400/60 hover:text-red-400' : 'bg-black/40 border-cyan-900/40 hover:bg-emerald-500/10 hover:border-emerald-500/50 text-cyan-400/60 hover:text-emerald-400'}`}
                  title={agent.status === 'active' ? 'Deactivate' : 'Activate'}
                >
                  <Power size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
