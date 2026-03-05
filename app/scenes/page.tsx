'use client';

import { useState, useEffect } from 'react';
import { Layers, Plus, Users, Settings, Play, MoreVertical, Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Scene = {
  id: number;
  name: string;
  description: string;
  agents: string[];
  active: boolean;
};

export default function ScenesPage() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const router = useRouter();
  
  const [newScene, setNewScene] = useState({
    name: '',
    description: '',
    agents: ''
  });

  useEffect(() => {
    fetch('/api/scenes')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setScenes(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch scenes:', err);
        setError(err.message || 'Failed to fetch scenes');
        setIsLoading(false);
      });
  }, []);

  const handleAddScene = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScene.name || !newScene.description || !newScene.agents) return;
    
    setIsAdding(true);
    const sceneData = {
      name: newScene.name,
      description: newScene.description,
      agents: newScene.agents.split(',').map(s => s.trim()).filter(s => s)
    };

    try {
      const res = await fetch('/api/scenes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sceneData)
      });
      const savedScene = await res.json();
      setScenes([...scenes, savedScene]);
      setNewScene({ name: '', description: '', agents: '' });
      setShowAddForm(false);
    } catch (err) {
      console.error('Failed to save scene:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleEnterScene = async (scene: Scene) => {
    if (!scene.active) {
      try {
        await fetch(`/api/scenes/${scene.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ active: true })
        });
        // Update local state to reflect the change
        setScenes(scenes.map(s => ({ ...s, active: s.id === scene.id })));
      } catch (err) {
        console.error('Failed to activate scene:', err);
        return;
      }
    }
    router.push('/chat');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow-purple">Scenario Designer</h1>
          <p className="text-purple-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Build virtual rooms and define inter-agent coordination rules.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="w-full md:w-auto bg-purple-500/10 border border-purple-500/50 hover:bg-purple-500/20 text-purple-400 font-bold py-2 px-6 rounded-none flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(168,85,247,0.2)] hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] tech-border"
        >
          <Plus size={18} />
          <span className="uppercase tracking-wider">New Scene</span>
        </button>
      </header>

      {/* Add New Scene Form */}
      {showAddForm && (
        <div className="glass-panel tech-border p-6 relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500/0 via-purple-500/50 to-purple-500/0 opacity-50" />
          <button 
            onClick={() => setShowAddForm(false)}
            className="absolute top-6 right-6 text-purple-400/60 hover:text-purple-400"
          >
            <X size={20} />
          </button>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2 uppercase tracking-widest">
            <Plus size={20} className="text-purple-400" />
            Create New Scene
          </h2>
          <form onSubmit={handleAddScene} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
              type="text" 
              placeholder="Scene Name (e.g., Development Lab)" 
              value={newScene.name}
              onChange={e => setNewScene({...newScene, name: e.target.value})}
              className="bg-black/40 border border-purple-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all text-white font-mono placeholder:text-purple-900"
              required
            />
            <input 
              type="text" 
              placeholder="Assigned Agents (comma separated, e.g., Nova, Atlas)" 
              value={newScene.agents}
              onChange={e => setNewScene({...newScene, agents: e.target.value})}
              className="bg-black/40 border border-purple-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all text-white font-mono placeholder:text-purple-900"
              required
            />
            <input 
              type="text" 
              placeholder="Description / Objective" 
              value={newScene.description}
              onChange={e => setNewScene({...newScene, description: e.target.value})}
              className="md:col-span-2 bg-black/40 border border-purple-900/40 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all text-white font-mono placeholder:text-purple-900"
              required
            />
            <button 
              type="submit" 
              disabled={isAdding}
              className="md:col-span-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/50 font-bold py-3 px-6 rounded-none flex items-center justify-center gap-2 transition-all disabled:opacity-50 uppercase tracking-widest tech-border"
            >
              {isAdding ? <Loader2 size={18} className="animate-spin" /> : <Layers size={18} />}
              <span>Initialize Scene</span>
            </button>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-none text-sm font-mono uppercase tracking-widest">
          [ ERROR ] {error}. Please try refreshing the page.
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={32} className="animate-spin text-purple-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {scenes.map((scene) => (
            <div key={scene.id} className="glass-panel tech-border p-6 relative group border border-purple-900/40 hover:border-purple-500/50 transition-all flex flex-col h-full">
              <div className="absolute top-0 left-0 w-1 h-full bg-purple-900/40 group-hover:bg-purple-500/50 transition-colors" />
              <div className="flex justify-between items-start mb-6 pl-2">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-none flex items-center justify-center border ${scene.active ? 'bg-purple-500/10 border-purple-500/50 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]' : 'bg-black/40 border-purple-900/40 text-purple-900'}`}>
                    <Layers size={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl uppercase tracking-widest text-glow-purple">{scene.name}</h3>
                    <p className="text-xs text-purple-400/60 font-mono uppercase">{scene.description}</p>
                  </div>
                </div>
                <button className="text-purple-400/40 hover:text-purple-400 transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>

              <div className="mb-8 flex-1 pl-2">
                <span className="text-[10px] text-purple-400/40 font-mono uppercase tracking-widest block mb-3">Assigned Agents</span>
                <div className="flex flex-wrap gap-2">
                  {scene.agents.map((agent, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-none bg-black/40 border border-purple-900/40 text-xs flex items-center gap-2 text-purple-100 font-mono uppercase tracking-wider">
                      <Users size={12} className="text-purple-400/60" />
                      {agent}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-purple-900/40 mt-auto pl-2">
                <button 
                  onClick={() => handleEnterScene(scene)}
                  className={`flex-1 py-2 rounded-none text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-center gap-2 border ${scene.active ? 'bg-purple-500/20 border-purple-500/50 text-purple-400 hover:bg-purple-500/30' : 'bg-black/40 border-purple-900/40 text-purple-400/60 hover:bg-purple-900/20 hover:text-purple-400'}`}
                >
                  <Play size={14} />
                  {scene.active ? 'Enter Scene' : 'Start Scene'}
                </button>
                <button className="p-2 bg-black/40 border border-purple-900/40 hover:bg-purple-900/20 text-purple-400/60 hover:text-purple-400 rounded-none transition-colors">
                  <Settings size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
