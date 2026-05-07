import React from 'react';
import { 
  TrendingUp, Activity, PieChart, Newspaper, 
  Settings, LogOut, Search, Command
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Link, useLocation } from 'react-router-dom';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

function NavItem({ to, icon, label }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 mx-3 my-1 transition-all rounded-xl",
        isActive ? "bg-cyan-500/10 text-cyan-400" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
      )}
    >
      <div className={cn(
        "transition-transform duration-300",
        isActive ? "scale-110" : "group-hover:scale-110"
      )}>
        {icon}
      </div>
      <span className="text-sm font-medium tracking-tight">{label}</span>
    </Link>
  );
}

export function Sidebar({ onLogout, userEmail }: { onLogout: () => void, userEmail: string }) {
  return (
    <aside className="w-64 border-r border-white/5 bg-[#0b0f19]/80 backdrop-blur-2xl flex flex-col h-screen sticky top-0">
      <div className="p-8 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <TrendingUp size={22} className="text-[#020617]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display italic text-2xl text-white">Quant</span>
            <span className="text-[10px] font-medium opacity-40 uppercase tracking-widest -mt-1">Insights Platform</span>
          </div>
        </div>
      </div>

      <nav className="flex-1">
        <div className="px-7 py-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Navigation</span>
        </div>
        <NavItem to="/" icon={<Activity size={18} />} label="Analyzer" />
        <NavItem to="/portfolio" icon={<PieChart size={18} />} label="My Portfolio" />
        <NavItem to="/intel" icon={<Newspaper size={18} />} label="Market Feed" />
        
        <div className="px-7 py-2 mt-6">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Preferences</span>
        </div>
        <NavItem to="/settings" icon={<Settings size={18} />} label="Settings" />
      </nav>

      <div className="p-6">
        <div className="glass-card p-4 flex flex-col gap-4 !rounded-2xl bg-white/5 border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center font-bold text-xs text-white/50">
              {userEmail[0].toUpperCase()}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-white/90 truncate">{userEmail.split('@')[0]}</span>
              <span className="text-[10px] opacity-40">Pro Member</span>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all rounded-xl text-xs font-semibold border border-rose-500/20"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
