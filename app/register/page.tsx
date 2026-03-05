'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Loader2, UserPlus, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      // Automatically sign in after registration
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        router.push('/login?registered=true');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="w-full max-w-md glass-panel tech-border p-8 relative z-10">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50" />
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-cyan-500/10 rounded-none mb-4 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            <UserPlus className="text-cyan-400" size={32} />
          </motion.div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-glow mb-2 uppercase">Create Account</h1>
          <p className="text-cyan-400/60 font-mono text-xs uppercase tracking-widest">[ SYS.OP ] Join the Synced Abode ecosystem</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" suppressHydrationWarning>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-none text-sm font-mono uppercase tracking-widest text-center">
              [ ERROR ] {error}
            </div>
          )}
          
          <div>
            <label className="block text-[10px] font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">Username / ID</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono placeholder:text-cyan-900/60"
              placeholder="Choose a username"
              required
              suppressHydrationWarning
            />
          </div>
          
          <div>
            <label className="block text-[10px] font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">Passcode</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono placeholder:text-cyan-900/60"
              placeholder="Create a password"
              required
              suppressHydrationWarning
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono text-cyan-400/80 mb-2 uppercase tracking-widest">Confirm Passcode</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-black/40 border border-cyan-900/40 rounded-none px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono placeholder:text-cyan-900/60"
              placeholder="Repeat password"
              required
              suppressHydrationWarning
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !username || !password || !confirmPassword}
            className="w-full mt-6 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 font-bold py-3 rounded-none transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest tech-border"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Initializing...
              </>
            ) : (
              'Register & Enter'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-cyan-900/40 text-center">
          <Link 
            href="/login" 
            className="text-xs text-cyan-400/60 hover:text-cyan-400 transition-colors inline-flex items-center gap-2 font-mono uppercase tracking-widest underline underline-offset-4"
          >
            <ArrowLeft size={14} />
            Already have an account? Login
          </Link>
        </div>
      </div>
    </div>
  );
}
