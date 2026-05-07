import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar
} from 'recharts';
import { 
  TrendingUp, BarChart3, PieChart, Activity, 
  AlertCircle, Download, Cpu, TrendingDown,
  Sparkles, Info, Brain
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';
import { calculateSMA, calculateDailyReturns, calculateVolatility, StockDataPoint } from '@/src/services/analysis';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export function Analyzer({ data, analysis, symbol, onAIReport, aiReport, onGenerateStart, loading }: any) {
  const [generatingReport, setGeneratingReport] = useState(false);

  const generateAIInsights = async () => {
    if (!data || !analysis) return;
    setGeneratingReport(true);
    onGenerateStart(true);
    try {
      const prompt = `
        Perform a Deep Market Intelligence check for ${symbol} (${data.quote.longName || symbol}):
        Mkt Price: ${data.quote.regularMarketPrice}
        Volatility: ${analysis.volatility.toFixed(2)}%
        Avg Volume: ${analysis.avgVolume.toFixed(0)}
        52W Range: ${data.quote.fiftyTwoWeekLow} - ${data.quote.fiftyTwoWeekHigh}
        
        Provide:
        1. STRATEGY: (Technical outlook)
        2. RISK: (Assessment)
        3. MOMENTUM: (Trend status)
        4. TARGET: (Support/Resistance estimate)
        Keep it concise, like a professional trading terminal notification.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      onAIReport(response.text || 'Insight generation blocked.');
    } catch (err) {
      console.error('AI Insight Error:', err);
      onAIReport('System analysis failed.');
    } finally {
      setGeneratingReport(false);
      onGenerateStart(false);
    }
  };

  if (!data || !analysis) return (
     <div className="flex-1 flex flex-col items-center justify-center opacity-10 gap-8">
        <motion.div 
           animate={{ y: [0, -20, 0] }}
           transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          <TrendingUp size={120} strokeWidth={1} />
        </motion.div>
        <div className="text-center">
          <h2 className="font-display italic text-5xl text-white mb-4">Market Watch</h2>
          <p className="text-sm tracking-[0.2em] opacity-50 uppercase">Select an asset to begin analysis</p>
        </div>
      </div>
  );

  return (
    <div className="grid grid-cols-12 grid-rows-12 gap-8 h-full">
      <div className="col-span-12 md:col-span-10 grid grid-cols-2 md:grid-cols-4 gap-6 row-span-2">
        <HUDCard 
          label="Current Price" 
          value={`$${data.quote.regularMarketPrice.toFixed(2)}`} 
          trend={data.quote.regularMarketChangePercent > 0 ? 'up' : 'down'}
          info={`${data.quote.regularMarketChangePercent.toFixed(2)}% Daily Change`}
          color="border-cyan-500/20"
        />
        <HUDCard 
          label="Volatility Index" 
          value={`${analysis.volatility.toFixed(2)}%`}
          info={analysis.volatility > 2.5 ? 'High Market Risk' : 'Stable Movement'}
          color="border-emerald-500/20"
        />
        <HUDCard 
          label="Yearly High" 
          value={`$${data.quote.fiftyTwoWeekHigh.toFixed(2)}`}
          info={`Target Gap: ${( (1 - data.quote.regularMarketPrice / data.quote.fiftyTwoWeekHigh) * 100).toFixed(1)}%`}
          color="border-amber-500/20"
        />
        <HUDCard 
          label="Market Cap" 
          value={Intl.NumberFormat('en', { notation: 'compact' }).format(data.quote.marketCap)}
          info="Total Valuation"
          color="border-white/5"
        />
      </div>

      <div className="col-span-12 md:col-span-2 row-span-2">
         <button 
          onClick={generateAIInsights}
          disabled={generatingReport}
          className="w-full h-full glass-card border-cyan-500/30 flex flex-col items-center justify-center gap-3 hover:bg-cyan-500/10 group active:scale-95 text-cyan-400"
        >
          <Cpu size={32} className={generatingReport ? "animate-spin" : "group-hover:scale-110 transition-transform"} />
          <span className="text-xs font-bold tracking-widest uppercase">
            {generatingReport ? "Thinking..." : "AI Insight"}
          </span>
        </button>
      </div>

      <div className="col-span-12 lg:col-span-9 row-span-7 glass-card p-10 flex flex-col overflow-hidden">
         <div className="flex items-center justify-between mb-10 border-b border-white/5 pb-8">
            <div>
              <h2 className="text-xs font-semibold tracking-widest opacity-40 uppercase mb-3">Historical Performance</h2>
              <div className="flex items-end gap-6">
                <span className="text-5xl font-display italic text-white leading-none">{symbol}</span>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-cyan-400">{data.quote.longName}</span>
                  <span className="text-xs opacity-30 mt-0.5">{data.quote.fullExchangeName}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-8 items-center">
              <LegendTag color="#22d3ee" label="SMA (20)" />
              <LegendTag color="#fbbf24" label="SMA (50)" />
              <LegendTag color="#f8fafc" label="Price" />
              <div className="h-8 w-[1px] bg-white/10 mx-2" />
              <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                <Download size={18} />
              </button>
            </div>
         </div>

         <div className="flex-1 w-full min-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analysis.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.5} />
                <XAxis 
                  dataKey="formattedDate" 
                  fontSize={9} 
                  tickMargin={12} 
                  axisLine={false}
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontFamily: 'JetBrains Mono' }}
                />
                <YAxis 
                  domain={['auto', 'auto']} 
                  fontSize={9} 
                  axisLine={false} 
                  tick={{ fill: 'rgba(255,255,255,0.3)', fontFamily: 'JetBrains Mono' }}
                  tickFormatter={(v) => `$${v}`}
                  orientation="right"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid rgba(34, 211, 238, 0.2)', 
                    borderRadius: '0px',
                    color: '#f1f5f9',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '11px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="close" 
                  stroke="#f8fafc" 
                  strokeWidth={2} 
                  dot={false}
                  activeDot={{ r: 5, stroke: '#22d3ee', strokeWidth: 2, fill: '#020617' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="sma20" 
                  stroke="#22d3ee" 
                  strokeWidth={1.5} 
                  dot={false}
                  opacity={0.7}
                />
                <Line 
                  type="monotone" 
                  dataKey="sma50" 
                  stroke="#fbbf24" 
                  strokeWidth={1.5} 
                  dot={false}
                  opacity={0.7}
                />
              </LineChart>
            </ResponsiveContainer>
         </div>
      </div>

      <div className="col-span-12 lg:col-span-3 row-span-10 flex flex-col gap-8 h-full">
         <div className="glass-card flex-1 flex flex-col overflow-hidden border-cyan-500/20">
            <div className="p-5 border-b border-white/5 flex items-center gap-3 bg-white/5">
              <Sparkles size={16} className="text-cyan-400" />
              <span className="text-xs font-bold tracking-widest uppercase italic">AI Intelligence</span>
            </div>
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
              {aiReport ? (
                <div className="space-y-6">
                  <div className="text-[13px] leading-relaxed text-slate-200 whitespace-pre-wrap">
                    {aiReport}
                  </div>
                  <div className="pt-6 border-t border-white/5 mt-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Info size={14} className="text-cyan-400" />
                      <span className="text-[10px] font-semibold uppercase opacity-40">Analyst Note</span>
                    </div>
                    <p className="text-[11px] opacity-40 italic">
                       This report is generated by our custom AI model using real-time market metrics.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-10 text-center gap-6 p-8">
                  <Brain size={64} strokeWidth={1} />
                  <p className="text-xs font-medium uppercase tracking-widest leading-relaxed">Invoke AI to generate asset intelligence report</p>
                </div>
              )}
            </div>
         </div>

         <div className="glass-card p-6 border-cyan-500/10">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 size={18} className="text-cyan-400" />
              <span className="text-xs font-bold tracking-widest uppercase">Fundamentals</span>
            </div>
            <div className="space-y-5">
              <ProfileData label="P/E Ratio" value={data.quote.trailingPE?.toFixed(2) || '---'} />
              <ProfileData label="EPS (ttm)" value={data.quote.epsTrailingTwelveMonths?.toFixed(2) || '---'} />
              <ProfileData label="Dividend" value={`${(data.quote.dividendYield * 100 || 0).toFixed(2)}%`} />
              <ProfileData label="Beta" value={data.quote.beta?.toFixed(2) || '---'} />
            </div>
         </div>
      </div>

      <div className="col-span-12 lg:col-span-9 row-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
              <h3 className="text-[10px] font-bold tracking-[0.4em] opacity-30 uppercase mb-6 flex items-center gap-2">
                  <PieChart size={14} className="text-cyan-400" />
                  Relative Strength
              </h3>
              <div className="h-40 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={analysis.chartData.slice(-40)}>
                     <defs>
                       <linearGradient id="rsiGrad" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                         <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                       </linearGradient>
                     </defs>
                     <XAxis dataKey="formattedDate" hide />
                     <Area type="monotone" dataKey="return" stroke="#22d3ee" fill="url(#rsiGrad)" strokeWidth={2} />
                   </AreaChart>
                 </ResponsiveContainer>
              </div>
          </div>
          <div className="glass-card p-6">
              <h3 className="text-[10px] font-bold tracking-[0.4em] opacity-30 uppercase mb-6 flex items-center gap-2">
                  <BarChart3 size={14} className="text-cyan-400" />
                  Volume Activity
              </h3>
              <div className="h-40 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={analysis.chartData.slice(-40)}>
                     <XAxis dataKey="formattedDate" hide />
                     <Tooltip content={() => null} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                     <Bar 
                       dataKey="volume" 
                       fill="#334155" 
                       radius={[1, 1, 0, 0]} 
                       className="hover:fill-[#22d3ee] transition-colors"
                     />
                   </BarChart>
                 </ResponsiveContainer>
              </div>
          </div>
      </div>
    </div>
  );
}

function HUDCard({ label, value, trend, info, color }: { label: string, value: string, trend?: 'up' | 'down', info: string, color?: string }) {
  return (
    <div className={cn("glass-card p-6 group overflow-hidden relative border-l-4 text-left transition-all hover:scale-[1.02]", color)}>
      <div className="flex flex-col gap-3 relative z-10">
        <span className="text-xs font-bold tracking-widest opacity-30 uppercase">{label}</span>
        <div className="flex items-center gap-4">
          <span className="text-3xl font-bold font-mono tracking-tighter group-hover:text-cyan-400 transition-colors">{value}</span>
          {trend && (
            <div className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-bold",
              trend === 'up' ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
            )}>
              {trend === 'up' ? '▲' : '▼'}
            </div>
          )}
        </div>
        <span className="text-[11px] font-medium opacity-40 italic">{info}</span>
      </div>
    </div>
  );
}

function ProfileData({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center border-b border-white/5 pb-4">
      <span className="text-xs font-semibold opacity-40">{label}</span>
      <span className="text-sm font-mono font-bold text-slate-100">{value}</span>
    </div>
  );
}

function LegendTag({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[11px] font-semibold opacity-40 uppercase tracking-wider">{label}</span>
    </div>
  );
}
