import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Cpu, LayoutDashboard, Key, LogOut, PlusCircle } from 'lucide-react';

export function Navbar({ onOpenSecrets }) {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) return null;

  return (
    <nav className="h-14 bg-[#0D0D12]/95 border-b border-white/[0.085] backdrop-blur-md flex items-stretch justify-between sticky top-0 z-40 text-white">
      {/* Left Brand Cell + Navigation Links */}
      <div className="flex items-stretch">
        <Link
          to="/dashboard"
          className="px-4 sm:px-6 border-r border-white/[0.085] flex items-center gap-3 hover:bg-white/[0.02] transition-colors group"
        >
          <div
            className="w-7 h-7 rounded-lg p-[1px] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
            style={{
              background:
                'linear-gradient(135deg, #6366F1 0%, #38BDF8 28%, #FACC15 55%, #F97316 78%, #EC4899 100%)',
            }}
          >
            <div className="w-full h-full rounded-[7px] bg-[#0D0D12] flex items-center justify-center">
              <Cpu className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm tracking-tight text-white">
              FlowForge
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] px-1.5 py-0.5 border border-white/15 bg-white/[0.03] text-zinc-300">
              OS
            </span>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-stretch">
          <Link
            to="/dashboard"
            className={`px-5 border-r border-white/[0.085] font-mono text-[11px] uppercase tracking-[0.16em] transition-colors flex items-center gap-2 ${
              location.pathname === '/dashboard'
                ? 'bg-white/[0.05] text-white border-b-2 border-b-[#38BDF8]'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#38BDF8]" />
            Dashboard
          </Link>
          <button
            onClick={() => navigate('/builder')}
            className={`px-5 border-r border-white/[0.085] font-mono text-[11px] uppercase tracking-[0.16em] transition-colors flex items-center gap-2 ${
              location.pathname === '/builder'
                ? 'bg-white/[0.05] text-white border-b-2 border-b-[#EC4899]'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5 text-zinc-300" />
            Workflow Studio
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-stretch">
        <div className="px-3 sm:px-4 border-l border-white/[0.085] flex items-center">
          <button
            onClick={onOpenSecrets}
            className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] bg-white/[0.03] hover:bg-white/[0.07] text-zinc-200 hover:text-white border border-white/[0.12] hover:border-amber-400/50 flex items-center gap-2 transition-all"
          >
            <Key className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Secrets Vault</span>
            <span className="sm:hidden">Vault</span>
          </button>
        </div>

        {/* User Badge */}
        <div className="px-3 sm:px-5 border-l border-white/[0.085] flex items-center gap-3">
          <div className="text-right hidden sm:block leading-tight">
            <div className="text-xs font-medium text-white">{user?.name || 'Developer'}</div>
            <div className="text-[10px] text-zinc-500 font-mono">{user?.email || 'user@flowforge.ai'}</div>
          </div>
          <button
            onClick={logout}
            className="p-2 border border-white/[0.1] text-zinc-400 hover:text-red-400 hover:border-red-400/40 hover:bg-red-500/10 transition-colors"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
