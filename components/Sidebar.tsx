'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Layers, 
  Database, 
  MessageSquare, 
  Settings,
  Store,
  Cpu,
  X,
  LogOut
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Agents', href: '/agents', icon: Users },
  { name: 'Scenes', href: '/scenes', icon: Layers },
  { name: 'Memory Vault', href: '/vault', icon: Database },
  { name: 'Coordination', href: '/chat', icon: MessageSquare },
  { name: 'Marketplace', href: '/marketplace', icon: Store },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen }: { isOpen?: boolean, setIsOpen?: (v: boolean) => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [activeAgents, setActiveAgents] = useState(0);

  useEffect(() => {
    if (session?.user) {
      fetch('/api/agents')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setActiveAgents(data.filter(a => a.status === 'active').length);
          }
        })
        .catch(console.error);
    }
  }, [session]);

  return (
    <>
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          onClick={() => setIsOpen?.(false)}
        />
      )}
      <div className={`w-64 h-screen fixed left-0 top-0 glass-panel border-r border-cyan-900/40 flex flex-col z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between border-b border-cyan-900/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-none bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
              <Cpu size={20} />
            </div>
            <h1 className="font-display font-bold text-2xl tracking-widest text-white text-glow truncate">SYNCED<span className="text-cyan-400">ABODE</span></h1>
          </div>
          <button className="md:hidden text-cyan-400/60 hover:text-cyan-400 shrink-0" onClick={() => setIsOpen?.(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 flex flex-col gap-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className="relative group" onClick={() => setIsOpen?.(false)}>
                {isActive && (
                  <motion.div 
                    layoutId="active-nav"
                    className="absolute inset-0 bg-cyan-500/10 border-l-2 border-cyan-400"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <div className={`relative flex items-center gap-3 px-4 py-3 transition-colors ${isActive ? 'text-cyan-400' : 'text-gray-400 group-hover:text-cyan-200 group-hover:bg-cyan-900/20'}`}>
                  <item.icon size={18} className={isActive ? 'text-glow' : ''} />
                  <span className="font-mono text-sm tracking-widest uppercase">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-cyan-900/40">
          {session?.user && (
            <div className="mb-4 px-4 py-3 bg-black/40 border border-cyan-900/40 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/50" />
              <div className="flex flex-col pl-2">
                <span className="text-[10px] text-cyan-400/60 font-mono uppercase tracking-widest">Logged in as</span>
                <span className="text-sm font-medium text-cyan-400 truncate max-w-[120px] font-mono">{session.user.name}</span>
              </div>
              <button 
                onClick={() => signOut()} 
                className="p-2 text-cyan-400/60 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
          <div className="bg-black/40 p-4 border border-cyan-900/40 relative">
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-500/50" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-500/50" />
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-none bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-[10px] font-mono text-cyan-400/60 uppercase tracking-widest">System Status</span>
            </div>
            <div className="text-sm font-medium text-emerald-400 uppercase tracking-wider text-glow-emerald">All Systems Nominal</div>
            <div className="text-xs text-gray-500 mt-1 font-mono uppercase">{activeAgents} Agents Active</div>
          </div>
        </div>
      </div>
    </>
  );
}
