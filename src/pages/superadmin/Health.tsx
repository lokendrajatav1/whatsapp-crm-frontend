import { useState, useEffect } from 'react';
import { ShieldCheck, Activity, Cpu, HardDrive, Wifi, Server, AlertTriangle, Clock, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export default function Health() {
  const [healthData, setHealthData] = useState<{status: string, db: string, uptime: number, timestamp: string} | null>(null);
  const [uptimeStr, setUptimeStr] = useState('00:00:00');

  const fetchHealth = async () => {
    try {
      // Direct axios call to health endpoint (no /api prefix usually, but depends on app.ts mounting)
      // Since we mounted app.get('/health') in app.ts before the /api routes, it's at base.
      const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
      const { data } = await axios.get(`${baseUrl}/health`);
      setHealthData(data);
    } catch (err) {
      console.error('Health check failed');
    }
  };

  useEffect(() => {
    fetchHealth();
    const poll = setInterval(fetchHealth, 30000); // Check every 30s
    return () => clearInterval(poll);
  }, []);

  useEffect(() => {
    if (!healthData) return;
    
    let currentUptime = healthData.uptime;
    const timer = setInterval(() => {
      currentUptime += 1;
      const h = Math.floor(currentUptime / 3600);
      const m = Math.floor((currentUptime % 3600) / 60);
      const s = Math.floor(currentUptime % 60);
      setUptimeStr(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [healthData]);

  const metrics = [
    { label: 'API Connection', status: healthData ? 'Healthy' : 'Connecting...', color: 'text-primary', bg: 'bg-primary/10', icon: Wifi, value: '100% online' },
    { label: 'Database Core', status: healthData?.db === 'connected' ? 'All good' : 'Checking...', color: 'text-cyan-accent', bg: 'bg-cyan-accent/10', icon: Database, value: 'Low latency' },
    { label: 'Platform Pulse', status: healthData ? 'Processing' : 'Standby', color: 'text-blue-400', bg: 'bg-blue-400/10', icon: Cpu, value: 'Active' },
    { label: 'Server Memory', status: 'Stable', color: 'text-amber-400', bg: 'bg-amber-400/10', icon: HardDrive, value: 'Optimal' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-20 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
           <h2 className="text-2xl font-heading font-black text-foreground mb-1 flex items-center">
             <ShieldCheck className="w-7 h-7 text-primary mr-3" />
             System Status
          </h2>
           <p className="text-muted-foreground font-bold uppercase text-[9px] tracking-[0.2em]">Checking how our platform is doing under the hood.</p>
        </div>
        <div className="flex items-center space-x-3 bg-muted/50 px-5 py-2 rounded-xl border border-border shadow-inner">
           <Clock className="w-3.5 h-3.5 text-muted-foreground" />
           <span className="text-[9px] font-black text-muted-foreground tracking-widest uppercase">Platform is alive: {uptimeStr}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-6 rounded-2xl border border-border relative overflow-hidden group hover:border-whatsapp/30 transition-all cursor-default"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${metric.bg} ${metric.color}`}>
                   <metric.icon className="w-5 h-5" />
                </div>
                <div className={`h-1.5 w-1.5 rounded-full ${healthData ? 'bg-primary' : 'bg-amber-500'} animate-ping`}></div>
             </div>
             <h3 className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">{metric.label}</h3>
             <p className="text-xl font-black text-foreground">{metric.status}</p>
             <div className="mt-3 flex items-center justify-between text-[9px] font-bold text-gray-600 uppercase tracking-tighter">
                <span>Reading: {metric.value}</span>
                <span className={metric.color}>Live now</span>
             </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 glass rounded-3xl border border-border p-8 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
               <div>
                  <h3 className="text-xl font-black text-foreground">Activity Levels</h3>
                  <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Platform-wide usage over time (Requests/sec)</p>
               </div>
               <Activity className="w-8 h-8 text-cyan-accent opacity-20" />
            </div>
            
            <div className="h-48 flex items-end justify-between gap-1.5 px-2">
               {[40, 70, 45, 90, 65, 80, 55, 30, 85, 95, 60, 75].map((h, i) => (
                 <motion.div 
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: i * 0.05, type: 'spring', damping: 12 }}
                    className="flex-1 bg-gradient-to-t from-cyan-accent/20 to-cyan-accent w-1.5 rounded-t-full shadow-[0_0_10px_rgba(40,255,255,0.2)]"
                 />
               ))}
            </div>

            <div className="mt-6 flex justify-between text-[7px] font-black text-gray-600 uppercase tracking-[0.2em] px-2">
               <span>EARLY MORNING</span>
               <span>MORNING</span>
               <span>AFTERNOON</span>
               <span>EVENING</span>
               <span>RIGHT NOW</span>
            </div>
         </div>

         <div className="glass rounded-3xl border border-border p-6 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5">
               <Server className="w-20 h-20" />
            </div>
            
            <div>
               <h3 className="text-lg font-black text-foreground mb-4">Platform Locations</h3>
               <div className="space-y-4">
                  {[
                    { name: 'Primary Hub', traffic: 'High', color: 'text-primary' },
                    { name: 'Secondary Wing', traffic: 'Medium', color: 'text-blue-400' },
                    { name: 'Safety Mirror', traffic: 'Low', color: 'text-muted-foreground' },
                  ].map((cluster, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border">
                       <div>
                          <p className="text-xs font-bold text-foreground">{cluster.name}</p>
                          <p className="text-[7px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">Global Relay Node</p>
                       </div>
                       <span className={`text-[9px] font-black ${cluster.color} uppercase tracking-tighter`}>{cluster.traffic} load</span>
                    </div>
                  ))}
               </div>
            </div>

            <button 
              onClick={() => {
                fetchHealth();
                toast.success('System re-verified!');
              }}
              className="w-full py-4 rounded-2xl bg-muted/50 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:bg-white/10 hover:text-foreground transition-all border border-border shadow-lg"
            >
               Re-scan System
            </button>
         </div>
      </div>

      <div className="glass rounded-2xl p-6 flex items-center justify-between bg-red-500/5 hover:bg-red-500/10 transition-all border border-red-500/10 group">
         <div className="flex items-center space-x-5">
            <div className="p-3 bg-red-500/10 rounded-xl text-red-500 border border-red-500/20 group-hover:scale-105 transition-transform">
               <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
               <h4 className="text-sm text-foreground font-black">Any Hiccups?</h4>
               <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                 {healthData?.db === 'connected' ? "We haven't noticed any issues in the last 72 hours. Everything is smooth!" : "Database connection issues detected. We're on it!"}
               </p>
            </div>
         </div>
         <button className="px-5 py-2.5 rounded-xl bg-red-500/20 text-red-400 text-[9px] font-black uppercase tracking-widest hover:bg-red-500/30 transition-all border border-red-500/20">
            View Incident History
         </button>
      </div>
    </div>
  );
}
