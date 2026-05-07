import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, Search, BarChart3, PieChart, Activity, 
  AlertCircle, ChevronRight, Info, Download, Database, Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '@/src/lib/utils';
import { calculateSMA, calculateDailyReturns, calculateVolatility, StockDataPoint } from '@/src/services/analysis';

// Components & Pages
import { Sidebar } from './components/Sidebar';
import { Analyzer } from './pages/Analyzer';
import { Portfolio } from './pages/Portfolio';
import { Intel } from './pages/Intel';

export default function App() {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // App State
  const [symbol, setSymbol] = useState('AAPL');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [data, setData] = useState<{ history: StockDataPoint[], quote: any } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Persistence check
  useEffect(() => {
    const saved = localStorage.getItem('mock_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setTimeout(() => {
      const userData = { email };
      setUser(userData);
      localStorage.setItem('mock_user', JSON.stringify(userData));
      setAuthLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mock_user');
  };

  const fetchData = async (s: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/stock/${s}`);
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setData(result);
      setSymbol(s);
      setSearchQuery('');
      setSearchResults([]);
      setAiReport(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    if (val.length < 1) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await fetch(`/api/search?q=${val}`);
      const results = await res.json();
      setSearchResults(results.filter((q: any) => q.quoteType === 'EQUITY'));
    } catch (err) {
      console.error('Search failed', err);
    }
  };

  useEffect(() => {
    if (user) fetchData('AAPL');
  }, [user]);

  const analysis = useMemo(() => {
    if (!data?.history) return null;
    const closes = data.history.map(p => p.close);
    const sma20 = calculateSMA(closes, 20);
    const sma50 = calculateSMA(closes, 50);
    const dailyReturns = calculateDailyReturns(closes);
    const volatility = calculateVolatility(dailyReturns);
    
    const chartData = data.history.map((p, i) => ({
      ...p,
      formattedDate: format(new Date(p.date), 'MM/dd'),
      sma20: sma20[i],
      sma50: sma50[i],
      return: dailyReturns[i]
    }));

    return {
      chartData,
      volatility,
      highest: Math.max(...closes),
      lowest: Math.min(...closes),
      avgVolume: data.history.reduce((a, b) => a + b.volume, 0) / data.history.length
    };
  }, [data]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,211,238,0.03),transparent)] pointer-events-none" />
        <motion.div 
          initial={{ opacity: 1, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md glass-card p-12 border-white/10 relative z-10"
        >
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-cyan-500 rounded-2xl flex items-center justify-center shadow-xl shadow-cyan-500/20 mb-6">
              <TrendingUp size={32} className="text-slate-900" />
            </div>
            <h1 className="font-display text-4xl italic text-white mb-2 text-center">Quant Dashboard</h1>
            <p className="text-slate-400 text-sm text-center">Please sign in to access market insights</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 ml-1 uppercase tracking-widest">Email Address</label>
              <input 
                required
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yours@example.com"
                className="human-input w-full"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 ml-1 uppercase tracking-widest">Security Access</label>
              <input 
                required
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="human-input w-full"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={authLoading}
              className="human-button w-full h-14 mt-4"
            >
              {authLoading ? (
                <div className="w-5 h-5 border-2 border-slate-900/20 border-t-slate-900 rounded-full animate-spin mx-auto" />
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-xs text-slate-600">
            Authorized access only. Security protocols active.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-[var(--bg)] selection:bg-cyan-500/30">
        <Sidebar onLogout={handleLogout} userEmail={user.email} />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-20 px-10 border-b border-white/5 flex items-center justify-between bg-[#0b0f19]/60 backdrop-blur-xl sticky top-0 z-50">
            <div className="flex items-center gap-8">
              <div className="hidden md:flex items-center gap-10 text-[10px] font-medium whitespace-nowrap overflow-hidden opacity-60">
                <TickerItem symbol="AAPL" price="224.31" change="+1.2%" color="text-cyan-400" />
                <TickerItem symbol="TSLA" price="245.10" change="-0.8%" color="text-rose-400" />
                <TickerItem symbol="NVDA" price="138.45" change="+2.4%" color="text-emerald-400" />
                <TickerItem symbol="BTC" price="68,241" change="+4.2%" color="text-amber-400" />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative w-80">
                <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 h-11 group focus-within:border-cyan-500/50 transition-all">
                  <Search size={16} className="text-slate-500 group-focus-within:text-cyan-400" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search stocks & assets..."
                    className="bg-transparent border-none outline-none flex-1 px-3 text-sm placeholder:text-slate-600 text-slate-100"
                  />
                </div>
                
                <AnimatePresence>
                  {searchResults.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute top-14 right-0 left-0 glass-card !bg-gray-900/95 z-[100] border-white/10"
                    >
                      {searchResults.map((q: any) => (
                        <button
                          key={q.symbol}
                          onClick={() => fetchData(q.symbol)}
                          className="w-full text-left px-5 py-4 hover:bg-white/5 border-b last:border-0 border-white/5 flex items-center justify-between group first:rounded-t-2xl last:rounded-b-2xl"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-bold text-[10px] text-cyan-400">
                              {q.symbol[0]}
                            </div>
                            <div>
                                <div className="font-bold text-sm text-white">{q.symbol}</div>
                                <div className="text-xs text-slate-500 truncate max-w-[180px]">{q.shortname || q.longname}</div>
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-slate-700 group-hover:text-cyan-400 transition-colors" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="h-6 w-[1px] bg-white/10 mx-2" />
              <div className="flex items-center gap-4 text-xs font-semibold opacity-60">
                <span className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500" />
                   Status: Live
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden p-8 scrollbar-hide">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-6">
                <div className="relative">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="w-20 h-20 border-b-2 border-cyan-500 rounded-full"
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 m-auto w-10 h-10 bg-cyan-500/20 rounded-full blur-xl"
                  />
                </div>
                <p className="font-mono text-[10px] tracking-[0.5em] opacity-40 uppercase animate-pulse">Syncing Neural Nodes</p>
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 opacity-50">
                 <AlertCircle size={48} className="text-rose-500" />
                 <p className="font-mono text-xs uppercase tracking-widest">{error}</p>
                 <button onClick={() => fetchData('AAPL')} className="text-[10px] font-bold text-cyan-400 underline underline-offset-4">RETRY INITIALIZATION</button>
              </div>
            ) : (
              <Routes>
                <Route path="/" element={
                  <Analyzer 
                    data={data} 
                    analysis={analysis} 
                    symbol={symbol} 
                    onAIReport={setAiReport}
                    aiReport={aiReport}
                    onGenerateStart={setIsGeneratingAI}
                    loading={loading}
                  />
                } />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/intel" element={<Intel />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </main>

          <footer className="h-12 px-10 border-t border-white/5 flex items-center justify-between text-[11px] font-medium opacity-40 tracking-tight bg-black/40">
            <div>Connected as {user.email}</div>
            <div className="flex gap-8">
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live Data Feed
              </span>
              <span className={cn(isGeneratingAI ? "text-cyan-400 animate-pulse" : "")}>
                {isGeneratingAI ? "Generating Insights..." : "AI Assistant Ready"}
              </span>
              <span>© Quant Dashboard 2026</span>
            </div>
          </footer>
        </div>
      </div>
    </Router>
  );
}

function TickerItem({ symbol, price, change, color }: { symbol: string, price: string, change: string, color?: string }) {
  return (
    <div className="flex items-center gap-2 border-r border-white/5 pr-8 last:border-0 h-4">
      <span className={cn("font-bold opacity-40", color)}>{symbol}</span>
      <span className="font-mono">{price}</span>
      <span className={cn(
        "font-mono font-bold text-[8px]",
        change.startsWith('+') ? "text-emerald-500/80" : "text-rose-500/80"
      )}>{change}</span>
    </div>
  );
}
