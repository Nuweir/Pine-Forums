import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useApp } from '../../context/AppContext';
import { CloseIcon } from '../icons/PineIcons';

gsap.registerPlugin(useGSAP);

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!authModalOpen || !dialogRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(dialogRef.current, {
        scale: 0.96,
        y: 8,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { dependencies: [authModalOpen] }
  );

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = await login(username, password);
      if (!res.ok) {
        setError(res.error || 'Failed to sign in');
      } else {
        setAuthModalOpen(false);
        setUsername('');
        setPassword('');
      }
    } else {
      const res = await register(username, displayName, password);
      if (!res.ok) {
        setError(res.error || 'Failed to create account');
      } else {
        setAuthModalOpen(false);
        setUsername('');
        setDisplayName('');
        setPassword('');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setAuthModalOpen(false)}
      />
      <div
        ref={dialogRef}
        className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif-display text-xl font-bold">
            {mode === 'login' ? 'Sign in to Pine Forums' : 'Create an account'}
          </h2>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-70 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-pill)' }}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <div className="flex gap-2 mb-5">
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
              }}
              className="flex-1 h-9 rounded-full text-[13px] font-semibold border cursor-pointer transition-colors"
              style={
                mode === tab
                  ? {
                      backgroundColor: 'var(--accent-tint)',
                      borderColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              {tab === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={mode === 'login' ? 'demo_user' : 'choose_username'}
              className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-[12px] font-semibold mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Demo User"
                className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {error && (
            <p className="text-[12px] font-medium" style={{ color: 'var(--accent-primary)' }}>
              {error}
            </p>
          )}

          {mode === 'login' && (
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Demo tip: sign in as <strong>demo_user</strong> with any password.
            </p>
          )}

          <button
            type="submit"
            className="w-full h-10 rounded-full text-[13px] font-semibold text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
