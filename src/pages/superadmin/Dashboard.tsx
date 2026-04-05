import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  ShieldCheck, 
  Layers, 
  AlertCircle, 
  BarChart3, 
  CreditCard, 
  Activity, 
  Users,
  ArrowUpRight, 
  ExternalLink,
  Loader2,
  Building2
} from 'lucide-react';
import api from '../../lib/api';

const SuperAdminPanel: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch super admin stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-whatsapp animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 bg-cyber-900 min-h-screen">
      {/* Platform Health Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-white/5 pb-10">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-slate-100 to-slate-400 flex items-center justify-center font-black text-2xl text-slate-900 shadow-[0_0_50px_rgba(255,255,255,0.2)]">
             <Layers className="w-10 h-10" />
           </div>
           <div>
             <h1 className="text-4xl font-black text-white tracking-tighter mb-1 uppercase italic">Infrastructure <span className="text-slate-400">Hub</span></h1>
             <p className="text-slate-500 font-bold tracking-widest text-[10px] uppercase">SAAS MASTER COMMAND • MULTI-TENANT CORE</p>
           </div>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-4 bg-slate-900 border border-white/5 p-4 rounded-2xl">
              <div className="p-2 bg-whatsapp/20 rounded-lg">
                <Activity className="w-5 h-5 text-whatsapp animate-pulse" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">System Health</p>
                <p className="text-lg font-black text-whatsapp tracking-tight leading-none mt-1">OPTIMAL</p>
              </div>
           </div>
           <button className="bg-white hover:bg-slate-200 text-slate-900 font-black py-4 px-8 rounded-2xl transition-all shadow-xl flex items-center gap-2 group active:scale-95 leading-none uppercase text-xs">
             <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
             Security Logs
           </button>
        </div>
      </div>

      {/* Global SaaS KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Active Tenants', value: stats?.totalBusinesses || 0, icon: Building2, color: 'text-blue-500', sub: 'Global Scale' },
          { title: 'Global Platform Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-purple-500', sub: 'Active Accounts' },
          { title: 'Registered Leads', value: stats?.totalLeads || 0, icon: BarChart3, color: 'text-whatsapp', sub: 'Cross-Tenant' },
          { title: 'Premium Active Plans', value: stats?.activeSubs || 0, icon: CreditCard, color: 'text-orange-500', sub: 'Active Revenue' },
        ].map((kpi, idx) => (
          <div key={idx} className="bg-cyber-800/50 border border-white/5 p-6 rounded-3xl group relative hover:bg-cyber-800 transition-all cursor-default overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 opacity-5">
                <kpi.icon className={`w-full h-full ${kpi.color}`} />
             </div>
             <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1 leading-none">{kpi.title}</p>
             <h3 className="text-3xl font-black text-white tracking-tight leading-none mb-2">{kpi.value}</h3>
             <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest border border-white/5 px-2 py-0.5 rounded-md inline-block">{kpi.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Tenant Performance Overview */}
        <div className="lg:col-span-2 bg-cyber-800/50 rounded-3xl border border-white/5 p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
           <div className="flex items-center justify-between mb-10 relative z-10">
              <h2 className="text-xl font-black text-white flex items-center gap-3 italic">
                <Globe className="w-6 h-6 text-blue-400" />
                Active Premium Tenants
              </h2>
              <button className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white flex items-center gap-2 transition-colors">
                Manage Subscriptions <ArrowUpRight className="w-3 h-3" />
              </button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
             {[1, 2, 3, 4].map((i) => (
               <div key={i} className="group/item bg-cyber-900 border border-white/5 p-6 rounded-3xl hover:border-whatsapp/30 transition-all cursor-pointer relative overflow-hidden">
                 <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-slate-500 uppercase group-hover/item:text-whatsapp transition-colors">
                          A
                       </div>
                       <div>
                          <h4 className="font-bold text-white text-md tracking-tighter">Acme Marketing Group</h4>
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Plan: Enterprise • Region: APAC</span>
                       </div>
                    </div>
                    <span className="text-[9px] bg-whatsapp/10 text-whatsapp px-2 py-0.5 rounded font-black uppercase tracking-widest">Active</span>
                 </div>
                 <div className="flex items-end justify-between">
                    <div>
                       <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 leading-none">Last Billing: 12 Oct</p>
                       <p className="text-lg font-black text-white">₹1.4L</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="text-right">
                          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 leading-none">Users</p>
                          <p className="text-sm font-black text-white">42</p>
                       </div>
                       <ExternalLink className="w-4 h-4 text-slate-600 group-hover/item:text-white transition-colors" />
                    </div>
                 </div>
               </div>
             ))}
           </div>
        </div>

        {/* Global Infrastructure & Alerts */}
        <div className="lg:col-span-1 space-y-6">
           {/* Critical Alerts */}
           <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden group">
              <AlertCircle className="absolute -top-4 -right-4 w-24 h-24 text-red-500/10 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-black text-red-500 mb-6 flex items-center gap-2 italic uppercase">
                <AlertCircle className="w-5 h-5" />
                Critical Events
              </h3>
              <div className="space-y-4">
                 <div className="p-4 bg-red-500/10 rounded-2xl border border-red-500/10">
                    <p className="text-xs font-black text-red-400 uppercase tracking-tight italic">Subdomain Conflict</p>
                    <p className="text-[10px] text-slate-500 font-bold mt-1 leading-tight">Tenant #482 attempting duplicate subdomain 'agency1'. Resolve manually.</p>
                 </div>
                 <div className="p-4 bg-slate-900/50 rounded-2xl border border-white/5 opacity-50 grayscale">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-tight italic">Backup Overdue</p>
                    <p className="text-[10px] text-slate-500 font-bold mt-1 leading-tight">PostgreSQL automated backup last completed 32h ago.</p>
                 </div>
              </div>
           </div>

           {/* Global Billing Overview */}
           <div className="bg-cyber-800/50 rounded-3xl border border-white/5 p-8 backdrop-blur-sm shadow-xl">
              <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2 italic uppercase">
                <CreditCard className="w-5 h-5 text-whatsapp" />
                Global Billing
              </h3>
              <div className="space-y-6">
                 <div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                       <span>Revenue Target</span>
                       <span className="text-whatsapp">72% Reached</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                       <div className="h-full bg-whatsapp shadow-[0_0_10px_#25d366] w-[72%] rounded-full transition-all" />
                    </div>
                 </div>
                 <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <div>
                       <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest leading-none">Net Growth (Q3)</p>
                       <p className="text-xl font-black text-white tracking-tight">+₹12.4L</p>
                    </div>
                    <button className="bg-slate-800 hover:bg-slate-700 p-3 rounded-xl transition-all border border-white/5">
                       <Activity className="w-5 h-5 text-slate-400" />
                    </button>
                 </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default SuperAdminPanel;
