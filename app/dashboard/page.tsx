'use client';

import { Activity, Cpu, Database, Network, Plus, Zap, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const [data, setData] = useState({
    agents: [],
    scenes: [],
    memories: [],
    isLoading: true,
    error: null as string | null
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [agentsRes, scenesRes, memoriesRes] = await Promise.all([
          fetch('/api/agents'),
          fetch('/api/scenes'),
          fetch('/api/memories')
        ]);

        if (!agentsRes.ok || !scenesRes.ok || !memoriesRes.ok) {
          throw new Error('Failed to load dashboard data');
        }

        const agents = await agentsRes.json();
        const scenes = await scenesRes.json();
        const memories = await memoriesRes.json();

        setData({ agents, scenes, memories, isLoading: false, error: null });
      } catch (err: any) {
        setData(prev => ({ ...prev, isLoading: false, error: err.message }));
      }
    };

    fetchDashboardData();
  }, []);

  if (data.isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 size={32} className="animate-spin text-cyan-400" />
      </div>
    );
  }

  const activeAgentsCount = data.agents.filter((a: any) => a.status === 'active').length;
  const activeScenesCount = data.scenes.filter((s: any) => s.active).length;
  const memoryCount = data.memories.length;

  return (
    <motion.div 
      className="space-y-8"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.header variants={item} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow">Command Center</h1>
          <p className="text-cyan-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Welcome back, Commander. All systems operational.</p>
        </div>
        <Link href="/agents" className="w-full md:w-auto bg-cyan-500/10 border border-cyan-500/50 hover:bg-cyan-500/20 text-cyan-400 font-bold py-2 px-6 rounded-none flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] tech-border">
          <Plus size={18} />
          <span className="uppercase tracking-wider">Deploy Agent</span>
        </Link>
      </motion.header>

      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel tech-border p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Cpu size={100} />
          </div>
          <div className="flex items-center gap-3 text-cyan-400 mb-4">
            <Cpu size={24} />
            <h2 className="font-display font-semibold text-lg uppercase tracking-widest">Active Agents</h2>
          </div>
          <div className="text-5xl font-mono font-light mb-2 text-glow">{activeAgentsCount}</div>
          <p className="text-sm text-cyan-400/60 font-mono uppercase">Out of {data.agents.length} total agents</p>
        </div>

        <div className="glass-panel tech-border p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Network size={100} />
          </div>
          <div className="flex items-center gap-3 text-purple-400 mb-4">
            <Network size={24} />
            <h2 className="font-display font-semibold text-lg uppercase tracking-widest">Active Scenes</h2>
          </div>
          <div className="text-5xl font-mono font-light mb-2 text-glow-purple">{activeScenesCount}</div>
          <p className="text-sm text-purple-400/60 font-mono uppercase">Out of {data.scenes.length} total scenes</p>
        </div>

        <div className="glass-panel tech-border p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Database size={100} />
          </div>
          <div className="flex items-center gap-3 text-emerald-400 mb-4">
            <Database size={24} />
            <h2 className="font-display font-semibold text-lg uppercase tracking-widest">Memory Vault</h2>
          </div>
          <div className="text-5xl font-mono font-light mb-2 text-glow-emerald">{memoryCount}</div>
          <p className="text-sm text-emerald-400/60 font-mono uppercase">Stored memories & contexts</p>
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel tech-border p-6">
          <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
            <h2 className="font-display font-semibold text-xl flex items-center gap-2 uppercase tracking-widest">
              <Activity className="text-cyan-400" size={20} />
              Recent Activity
            </h2>
            <Link href="/chat" className="text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest">[ View Chat ]</Link>
          </div>
          
          <div className="space-y-4">
            {data.memories.slice(0, 4).map((memory: any, i: number) => (
              <div key={i} className="flex items-start gap-4 p-3 bg-black/20 hover:bg-cyan-900/20 transition-colors border-l-2 border-emerald-500/50 hover:border-emerald-400">
                <div className="mt-1 text-emerald-400">
                  <Zap size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-gray-200 uppercase tracking-wide">{memory.title}</span>
                    <span className="text-xs font-mono text-emerald-400/60">{memory.category}</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1 line-clamp-1 font-mono">{memory.content}</p>
                </div>
              </div>
            ))}
            {data.memories.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4 font-mono uppercase">No recent activity found.</p>
            )}
          </div>
        </div>

        <div className="glass-panel tech-border p-6">
          <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
            <h2 className="font-display font-semibold text-xl flex items-center gap-2 uppercase tracking-widest">
              <Network className="text-purple-400" size={20} />
              Quick Scenes
            </h2>
            <Link href="/scenes" className="text-xs font-mono text-purple-400 hover:text-purple-300 transition-colors uppercase tracking-widest">[ Manage ]</Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.scenes.slice(0, 4).map((scene: any, i: number) => (
              <Link href="/chat" key={i} className="p-4 border border-white/10 bg-black/20 hover:bg-purple-900/20 hover:border-purple-500/50 transition-all text-left group block relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-purple-500/50 group-hover:bg-purple-400 transition-colors" />
                <h3 className="font-display font-medium text-lg text-white group-hover:text-purple-400 transition-colors uppercase tracking-wider pl-2">{scene.name}</h3>
                <p className="text-xs text-gray-400 mt-1 mb-3 font-mono pl-2">{scene.agents.join(', ')}</p>
                <div className="flex -space-x-2 pl-2">
                  {scene.agents.slice(0, 3).map((agent: string, j: number) => (
                    <div key={j} className="w-6 h-6 rounded-none bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-[10px] text-cyan-400 font-bold font-mono">
                      {agent.charAt(0)}
                    </div>
                  ))}
                </div>
              </Link>
            ))}
            {data.scenes.length === 0 && (
              <p className="text-sm text-gray-500 col-span-2 text-center py-4 font-mono uppercase">No scenes available. Create one to get started.</p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
