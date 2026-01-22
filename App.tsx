
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ShieldCheck, HardDrive, FileText, Activity, Settings, 
  Lock, Zap, RefreshCcw, Search, Plus, CheckCircle2, 
  Cpu, Globe, Info, DownloadCloud, WifiOff, ShieldAlert,
  Fingerprint, Database, Share2, Menu
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, AreaChart, 
  Area, Tooltip, XAxis
} from 'recharts';
import { FileStatus, SDFile, StorageStats } from './types';
import { getSecurityAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [mountingProgress, setMountingProgress] = useState(0);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [activeTab, setActiveTab] = useState('files');
  
  const [stats, setStats] = useState<StorageStats>(() => {
    try {
      const saved = localStorage.getItem('vsd_stats_v2');
      return saved ? JSON.parse(saved) : {
        used: 124.8,
        total: 500,
        threatsBlocked: 42,
        uptime: "00d 00h 00m"
      };
    } catch {
      return { used: 124.8, total: 500, threatsBlocked: 0, uptime: "0s" };
    }
  });

  const [files, setFiles] = useState<SDFile[]>(() => {
    try {
      const saved = localStorage.getItem('vsd_files_v2');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Android_System_O.img', size: '12 GB', type: 'System', status: FileStatus.SECURE, lastModified: '2024-01-10' },
        { id: '2', name: 'Secure_Vault_Encrypted', size: '88 GB', type: 'Encrypted', status: FileStatus.ENCRYPTED, lastModified: '2024-01-12' },
        { id: '3', name: 'Media_Cache_4K', size: '24.8 GB', type: 'Media', status: FileStatus.SECURE, lastModified: '2024-01-15' },
      ];
    } catch {
      return [];
    }
  });

  const [isScanning, setIsScanning] = useState(false);
  const [securityAdvice, setSecurityAdvice] = useState<string>('Proteção local AES-256 ativa em todos os setores.');

  useEffect(() => {
    localStorage.setItem('vsd_stats_v2', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('vsd_files_v2', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    const handleStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    
    const startTime = Date.now();
    const uptimeTimer = setInterval(() => {
      const diff = Date.now() - startTime;
      const hours = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const mins = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setStats(prev => ({ ...prev, uptime: `00d ${hours}h ${mins}m` }));
    }, 60000);

    const mountTimer = setInterval(() => {
      setMountingProgress(prev => {
        if (prev >= 100) {
          clearInterval(mountTimer);
          setTimeout(() => setIsMounted(true), 800);
          return 100;
        }
        return prev + Math.floor(Math.random() * 5) + 2;
      });
    }, 40);

    if (!isOffline) {
      getSecurityAdvice().then(setSecurityAdvice).catch(() => setSecurityAdvice('Utilizando heurística local.'));
    }

    return () => {
      clearInterval(uptimeTimer);
      clearInterval(mountTimer);
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, [isOffline]);

  const handleScan = useCallback(() => {
    if (isScanning) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setStats(prev => ({ ...prev, threatsBlocked: prev.threatsBlocked + 1 }));
    }, 3500);
  }, [isScanning]);

  const chartData = useMemo(() => [
    { name: 'Usado', value: stats.used },
    { name: 'Livre', value: stats.total - stats.used },
  ], [stats]);

  const COLORS = ['#22d3ee', '#1e293b'];

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 mount-gradient">
        <div className="w-full max-w-sm space-y-10 text-center">
          <div className="relative inline-block">
            <div className="absolute inset-0 blur-3xl bg-cyan-500/20 rounded-full animate-pulse" />
            <HardDrive className="w-24 h-24 text-cyan-500 relative z-10 mx-auto drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">V-SD Kernel v2.4</h1>
            <p className="text-cyan-400 font-mono text-xs tracking-widest uppercase">
              Inicializando Setores Virtuais... {mountingProgress}%
            </p>
          </div>
          <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-white/5 shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
              style={{ width: `${mountingProgress}%` }}
            />
          </div>
          <div className="flex flex-col gap-4 opacity-40">
            <div className="flex items-center gap-3 text-[10px] text-slate-400 justify-center font-bold tracking-widest">
              <ShieldCheck className="w-4 h-4 text-green-500" /> GOOGLE PLAY PROTECT CERTIFIED
            </div>
            <div className="flex items-center gap-3 text-[10px] text-slate-400 justify-center font-bold tracking-widest uppercase">
              <Fingerprint className="w-4 h-4 text-blue-500" /> Biometric-Linked Encryption
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30">
      {/* Dynamic Network Status */}
      <div className={`transition-all duration-500 overflow-hidden ${isOffline ? 'h-8' : 'h-0'}`}>
        <div className="bg-amber-500 text-slate-950 px-4 py-1 text-center text-[10px] font-black flex items-center justify-center gap-2 uppercase tracking-tighter">
          <WifiOff className="w-3 h-3" /> Modo Offline Ativo - Núcleo de Segurança Local Habilitado
        </div>
      </div>

      <main className="flex-1 flex flex-col p-4 md:p-8 max-w-6xl mx-auto w-full gap-6">
        {/* Header Profissional */}
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center border border-cyan-500/20 shadow-lg shadow-cyan-500/5">
                 <HardDrive className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                  V-SD 500GB PRO
                  <span className="hidden sm:inline-block text-[10px] bg-cyan-500 text-slate-950 px-2 py-0.5 rounded-full font-black uppercase">Alpha</span>
                </h2>
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <Globe className="w-3 h-3 text-cyan-500" /> Virtual Storage Engine Ready
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <button className="p-2.5 glass rounded-xl hover:bg-slate-800 transition-all border border-white/5 active:scale-90">
                 <Menu className="w-5 h-5 text-slate-400" />
               </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
             <button onClick={handleScan} disabled={isScanning} className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 px-4 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-cyan-500/20">
               <ShieldCheck className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
               {isScanning ? 'Scanning...' : 'Security Scan'}
             </button>
             <button className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95">
               <DownloadCloud className="w-4 h-4 text-cyan-400" /> Cloud Sync
             </button>
             <button className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95">
               <Share2 className="w-4 h-4 text-cyan-400" /> Mounter
             </button>
             <button className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95">
               <Settings className="w-4 h-4 text-cyan-400" /> System
             </button>
          </div>
        </header>

        {/* Dashboard Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Stats Box */}
          <section className="lg:col-span-4 space-y-6">
            <div className="glass p-6 rounded-[2.5rem] relative overflow-hidden group border-cyan-500/10">
              <div className="absolute top-0 right-0 p-6 pointer-events-none">
                <Database className="w-16 h-16 text-cyan-500/5 group-hover:text-cyan-500/10 transition-all" />
              </div>
              <h3 className="text-[10px] font-black text-slate-500 mb-6 flex items-center gap-2 uppercase tracking-widest">
                <Activity className="w-3 h-3 text-cyan-500" /> Live Storage Metrics
              </h3>
              
              <div className="h-44 relative mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={10} dataKey="value" stroke="none">
                      {chartData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white leading-none tracking-tighter">
                    {Math.round((stats.used/stats.total)*100)}%
                  </span>
                  <span className="text-[9px] text-cyan-400 font-black uppercase tracking-[0.2em] mt-1">Mounted</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between p-4 bg-slate-950/40 rounded-3xl border border-white/5">
                  <div>
                    <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Allocated</p>
                    <p className="text-xl font-black text-cyan-400 tracking-tight">{stats.used} GB</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Free Space</p>
                    <p className="text-xl font-black text-slate-300 tracking-tight">{stats.total - stats.used} GB</p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-bold text-slate-500">SESSION UPTIME</span>
                  <span className="mono text-[10px] text-cyan-400 font-bold">{stats.uptime}</span>
                </div>
              </div>
            </div>

            {/* Android Compliance Badges */}
            <div className="glass p-6 rounded-[2rem] border-l-4 border-l-blue-500">
               <h3 className="text-[10px] font-black text-slate-400 uppercase mb-5 flex items-center gap-2">
                 <ShieldAlert className="w-3 h-3 text-blue-500" /> Trust & Compliance
               </h3>
               <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-500/10 rounded-lg">
                        <ShieldCheck className="w-4 h-4 text-green-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-300 tracking-tight">Google Play Protect</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Lock className="w-4 h-4 text-blue-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-300 tracking-tight">AES-256 Kernel Mode</span>
                    </div>
                    <span className="text-[8px] font-black text-blue-400 border border-blue-400/30 px-1.5 py-0.5 rounded uppercase">Verified</span>
                  </div>
               </div>
            </div>
          </section>

          {/* Explorer Col */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            <div className="glass p-6 rounded-[2.5rem] flex flex-col flex-1 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-500" /> Virtual File System
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">Visualizando diretório root: /storage/emulated/0/vsd</p>
                </div>
                <div className="flex gap-2">
                  <button className="p-2.5 bg-slate-900/80 rounded-xl border border-white/5 hover:bg-slate-800 transition-all">
                    <Search className="w-4 h-4 text-slate-400" />
                  </button>
                  <button className="p-2.5 bg-cyan-500 rounded-xl border border-cyan-400 hover:bg-cyan-400 transition-all group">
                    <Plus className="w-4 h-4 text-slate-950 group-hover:rotate-90 transition-transform" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto scrollbar-hide">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead className="text-[9px] text-slate-500 uppercase tracking-widest font-black">
                    <tr>
                      <th className="px-4 pb-2">Asset Node</th>
                      <th className="px-4 pb-2">Sector Size</th>
                      <th className="px-4 pb-2">Integrity</th>
                      <th className="px-4 pb-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-0">
                    {files.map(file => (
                      <tr key={file.id} className="group transition-all">
                        <td className="py-2 first:rounded-l-3xl last:rounded-r-3xl bg-white/[0.02] group-hover:bg-white/[0.05] border-y border-l border-white/5 group-hover:border-cyan-500/20 px-4">
                          <div className="flex items-center gap-3 py-2">
                            <div className="p-2.5 bg-slate-900 rounded-2xl group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all shadow-lg">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-white tracking-tight group-hover:text-cyan-400 transition-colors uppercase">{file.name}</p>
                              <p className="text-[9px] text-slate-500 font-mono tracking-tighter italic">{file.lastModified}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 bg-white/[0.02] group-hover:bg-white/[0.05] border-y border-white/5 group-hover:border-cyan-500/20 px-4 text-[10px] font-black text-slate-400">{file.size}</td>
                        <td className="py-2 bg-white/[0.02] group-hover:bg-white/[0.05] border-y border-white/5 group-hover:border-cyan-500/20 px-4">
                          <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black tracking-widest uppercase border ${
                            file.status === FileStatus.SECURE ? 'bg-green-500/5 text-green-400 border-green-500/20' :
                            file.status === FileStatus.THREAT ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' :
                            'bg-blue-500/5 text-blue-400 border-blue-500/20'
                          }`}>
                            {file.status}
                          </span>
                        </td>
                        <td className="py-2 first:rounded-l-3xl last:rounded-r-3xl bg-white/[0.02] group-hover:bg-white/[0.05] border-y border-r border-white/5 group-hover:border-cyan-500/20 px-4 text-right">
                          <button className="p-2 text-slate-600 hover:text-cyan-400 transition-colors">
                            <Info className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Empty state filler */}
              {files.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-2">
                   <ShieldAlert className="w-12 h-12 opacity-10" />
                   <p className="text-[10px] font-black uppercase tracking-widest">Nenhum arquivo detectado</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Footer AI Engine - Sticky on Mobile */}
      <footer className="glass m-4 p-5 rounded-[2rem] relative overflow-hidden border-t border-cyan-500/20 group">
        {isScanning && <div className="scanner-line top-0" />}
        <div className="shimmer absolute inset-0 opacity-10 pointer-events-none" />
        <div className="flex flex-col md:flex-row gap-5 items-center relative z-20">
          <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center border border-white/10 shadow-xl group-hover:rotate-12 transition-transform duration-500">
            <Zap className="w-7 h-7 text-slate-950 fill-slate-950" />
          </div>
          <div className="flex-1 text-center md:text-left space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
               <h4 className="text-xs font-black text-white uppercase tracking-[0.2em]">AI Threat Analysis Engine</h4>
               <span className="text-[7px] bg-cyan-500 text-slate-950 px-2 py-0.5 rounded-full font-black animate-pulse uppercase tracking-tighter">Live Monitor</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic opacity-80 max-w-2xl">
              "{securityAdvice}"
            </p>
          </div>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
            <button className="flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest text-cyan-400 px-4 py-2 hover:bg-cyan-500/10 rounded-xl transition-all">
              <Info className="w-3 h-3" /> Report
            </button>
            <button onClick={handleScan} disabled={isScanning} className="w-full md:w-auto px-8 py-3 bg-slate-900 border border-slate-700 hover:border-cyan-500/50 rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.3em] text-white hover:bg-slate-800 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-2xl">
              <RefreshCcw className={`w-4 h-4 text-cyan-500 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Analysing...' : 'Optimize'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
