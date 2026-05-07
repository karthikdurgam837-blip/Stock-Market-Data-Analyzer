import React from 'react';
import { motion } from 'motion/react';
import { PieChart, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight, Briefcase } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function Portfolio() {
  const holdings = [
    { symbol: 'AAPL', name: 'Apple Inc.', shares: 50, avgPrice: 195.20, currentPrice: 224.31, change: '+14.9%' },
    { symbol: 'NVDA', name: 'Nvidia Corp.', shares: 120, avgPrice: 85.50, currentPrice: 138.45, change: '+61.9%' },
    { symbol: 'TSLA', name: 'Tesla, Inc.', shares: 30, avgPrice: 255.00, currentPrice: 245.10, change: '-3.8%' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', shares: 40, avgPrice: 380.15, currentPrice: 412.40, change: '+8.4%' },
  ];

  const totalValue = holdings.reduce((acc, h) => acc + (h.shares * h.currentPrice), 0);
  const totalCost = holdings.reduce((acc, h) => acc + (h.shares * h.avgPrice), 0);
  const totalGain = totalValue - totalCost;
  const gainPercent = (totalGain / totalCost) * 100;

  return (
    <div className="space-y-10 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display italic text-white mb-2">Investment Portfolio</h1>
          <p className="text-sm text-slate-400">Manage and track your asset performance</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold hover:bg-white/10 transition-all">Download Report</button>
          <button className="px-6 py-2.5 bg-cyan-500 text-slate-950 rounded-xl text-xs font-bold hover:brightness-110 transition-all">+ Add Asset</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatsCard 
          label="Total Equity" 
          value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
          info="Current market valuation"
          icon={<Wallet className="text-cyan-400" size={20} />}
        />
        <StatsCard 
          label="Profit / Loss" 
          value={`$${totalGain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
          info={`${gainPercent.toFixed(2)}% Overall Return`}
          trend={totalGain >= 0 ? 'up' : 'down'}
          icon={<TrendingUp className="text-emerald-400" size={20} />}
        />
        <StatsCard 
          label="Active Positions" 
          value={holdings.length.toString()} 
          info="Managed asset nodes"
          icon={<Briefcase className="text-amber-400" size={20} />}
        />
      </div>

      <div className="glass-card flex-1 overflow-hidden flex flex-col border-white/10 shadow-none bg-white/[0.02]">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <span className="text-sm font-semibold text-white/80">Asset Holdings</span>
          <div className="flex gap-6 text-[11px] font-medium opacity-40">
             <span>Sort: Total Value</span>
             <span>Filter: Active</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-8 pt-2 scrollbar-hide">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-semibold opacity-30 uppercase tracking-widest border-b border-white/5">
                <th className="pb-6 font-normal">Asset</th>
                <th className="pb-6 font-normal">Positon</th>
                <th className="pb-6 font-normal text-right">Avg Cost</th>
                <th className="pb-6 font-normal text-right">Market Price</th>
                <th className="pb-6 font-normal text-right">Performance</th>
                <th className="pb-6 font-normal text-right">Holdings</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h, i) => (
                <motion.tr 
                  key={h.symbol}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group cursor-pointer"
                >
                  <td className="py-7">
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-base">{h.symbol}</span>
                      <span className="text-[11px] text-slate-500">{h.name}</span>
                    </div>
                  </td>
                  <td className="py-7 font-medium text-slate-300">{h.shares} units</td>
                  <td className="py-7 text-right text-slate-400 font-mono text-xs">${h.avgPrice.toFixed(2)}</td>
                  <td className="py-7 text-right font-bold text-white font-mono text-sm">${h.currentPrice.toFixed(2)}</td>
                  <td className="py-7 text-right">
                    <span className={cn(
                      "px-2 py-1 rounded-md font-bold text-[11px]",
                      h.change.startsWith('+') ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    )}>
                      {h.change}
                    </span>
                  </td>
                  <td className="py-7 text-right text-white font-bold font-mono">
                    ${(h.shares * h.currentPrice).toLocaleString()}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ label, value, info, trend, icon }: any) {
  return (
    <div className="glass-card p-8 border-white/10 hover:border-cyan-500/30 transition-all group overflow-hidden relative">
      <div className="flex items-start justify-between mb-6 relative z-10">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">{label}</p>
          <h3 className="text-3xl font-bold text-white tracking-tight group-hover:text-cyan-400 transition-colors font-mono">{value}</h3>
        </div>
        <div className="p-4 bg-white/5 rounded-2xl group-hover:bg-cyan-500/10 transition-colors">
          {icon}
        </div>
      </div>
      <div className="flex items-center gap-2.5 relative z-10">
        {trend && (
           <div className={cn(
            "p-1.5 rounded-full",
            trend === 'up' ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
           )}>
             {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
           </div>
        )}
        <p className="text-[11px] font-medium opacity-40 italic">{info}</p>
      </div>
      <div className="absolute -bottom-8 -right-8 opacity-[0.03] group-hover:opacity-[0.08] transition-all transform rotate-12 group-hover:scale-110">
        {icon && React.cloneElement(icon, { size: 120 })}
      </div>
    </div>
  );
}
