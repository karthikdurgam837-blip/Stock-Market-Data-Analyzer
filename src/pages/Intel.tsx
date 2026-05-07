import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Newspaper, Brain, Sparkles, MessageSquare, ChevronRight, Globe, Zap } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function Intel() {
  const [activeTab, setActiveTab] = useState('insights');

  const signals = [
    { title: 'Treasury Yield Shift', status: 'HAWKISH', impact: 'High', time: '2h ago', desc: 'Neural analysis suggests terminal rate maintenance through Q4 2026 based on recent labor metrics.' },
    { title: 'Tech Sector Expansion', status: 'BULLISH', impact: 'Medium', time: '5h ago', desc: 'Sector rotation matrix shows increased capital flow into AI semiconductor nodes.' },
    { title: 'Energy Supply Update', status: 'VOLATILE', impact: 'Critical', time: '12h ago', desc: 'Regional geopolitics triggering supply-side pressure on Brent Crude futures.' },
  ];

  return (
    <div className="h-full flex flex-col gap-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display italic text-white mb-2">Market Watch</h1>
          <p className="text-sm text-slate-400">Live intelligence and global market signals</p>
        </div>
        <div className="flex bg-white/5 p-1.5 border border-white/10 rounded-2xl">
          {['insights', 'news', 'reports'].map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn(
                "px-8 py-2.5 text-xs font-bold uppercase transition-all rounded-xl",
                activeTab === t ? "bg-cyan-500 text-slate-950 shadow-xl shadow-cyan-500/20" : "text-slate-500 hover:text-white"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-10 flex-1 overflow-hidden">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-8 overflow-y-auto pr-4 scrollbar-hide">
           <AnimatePresence mode="wait">
             {activeTab === 'insights' ? (
                <motion.div 
                  key="insights"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {signals.map((s, i) => (
                    <div key={i} className="glass-card p-10 border-white/10 hover:border-cyan-500/30 transition-all group flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-glow shadow-cyan-500/50" />
                          <span className="text-xs font-semibold opacity-40 uppercase tracking-widest">{s.time} • Global Intelligence</span>
                        </div>
                        <span className={cn(
                          "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest",
                          s.impact === 'Critical' ? "bg-rose-500/90 text-white" : "bg-white/5 text-slate-500"
                        )}>{s.impact} Impact</span>
                      </div>
                      <h3 className="text-3xl font-display italic text-white group-hover:text-cyan-400 transition-colors">{s.title}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed italic border-l-2 border-cyan-500/20 pl-6">"{s.desc}"</p>
                      <div className="flex items-center justify-between mt-2">
                         <div className="flex items-center gap-10">
                            <SignalBadge label="Sentiment" value={s.status} />
                            <SignalBadge label="AI Confidence" value="94%" />
                         </div>
                         <button className="flex items-center gap-2 text-xs font-bold text-cyan-400/80 hover:text-cyan-400 transition-colors uppercase tracking-widest">
                           View Deep Dive <ChevronRight size={16} />
                         </button>
                      </div>
                    </div>
                  ))}
                </motion.div>
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center opacity-20 text-center gap-8">
                  <Brain size={80} strokeWidth={0.5} className="animate-pulse text-cyan-400" />
                  <p className="text-sm font-semibold uppercase tracking-[0.3em]">Syncing Intelligence nodes...</p>
                </div>
             )}
           </AnimatePresence>
        </div>

        <div className="hidden lg:flex col-span-4 flex-col gap-10">
           <div className="glass-card p-8 border-white/10 bg-gradient-to-br from-cyan-500/5 to-transparent">
              <div className="flex items-center gap-3 mb-8">
                 <Zap className="text-cyan-400" size={20} />
                 <h2 className="text-sm font-bold uppercase tracking-widest">Market Feed</h2>
              </div>
              <div className="space-y-8">
                 <NewsPeek title="Nvidia Blackwell ship delays exaggerated by analysts" source="Reuters" />
                 <NewsPeek title="Gold reserves hitting record peaks in Asian markets" source="Bloomberg" />
                 <NewsPeek title="Fed Swaps hint at potential 50bps cut cycle" source="Financial Times" />
              </div>
           </div>

           <div className="glass-card p-8 border-white/10 flex flex-col gap-8">
              <div className="flex items-center gap-3">
                 <Globe className="text-slate-400" size={20} />
                 <h2 className="text-sm font-bold uppercase tracking-widest">Geo Context</h2>
              </div>
              <div className="aspect-video bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 relative overflow-hidden group">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(34,211,238,0.05),_transparent_70%)]" />
                 <Globe size={180} strokeWidth={0.5} className="opacity-10 group-hover:opacity-20 transition-opacity" />
                 <div className="text-[11px] font-medium text-slate-500 z-10 text-center px-12 italic">Visual Matrix restricted to Tier 2 Insight Access</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function SignalBadge({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col">
       <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1">{label}</span>
       <span className="text-xs font-bold text-white tracking-widest">{value}</span>
    </div>
  );
}

function NewsPeek({ title, source }: { title: string, source: string }) {
  return (
    <div className="group cursor-pointer">
       <span className="text-[10px] font-bold text-cyan-400/60 group-hover:text-cyan-400 transition-colors uppercase tracking-widest">{source}</span>
       <p className="text-sm font-semibold text-white/80 group-hover:text-white transition-opacity mt-2 leading-relaxed">{title}</p>
    </div>
  );
}
