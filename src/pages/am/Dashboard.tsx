import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  CheckSquare, 
  Activity, 
  MessageSquare, 
  FileCheck, 
  AlertTriangle, 
  TrendingUp, 
  PlusSquare, 
  ChevronRight, 
  Calendar, 
  Layers,
  Loader2
} from 'lucide-react';
import api from '../../lib/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const AMPanel: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [{ data: statsData }, { data: projectsData }] = await Promise.all([
        api.get('/stats'),
        api.get('/projects')
      ]);
      setStats(statsData);
      setProjects(projectsData.slice(0, 5)); // Only show top 5 active
    } catch (err) {
      toast.error('Failed to sync AM data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 bg-cyber-900 min-h-screen">
      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-white/5 pb-10">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-black text-2xl text-white shadow-[0_0_30px_#8b5cf644]">
             AM
           </div>
           <div>
             <h1 className="text-4xl font-black text-white tracking-tighter mb-1 uppercase italic">Service <span className="text-purple-500 uppercase">Core</span></h1>
             <p className="text-slate-500 font-bold tracking-widest text-[10px] uppercase">Account Management • Delivery Hub • Live Data</p>
           </div>
        </div>
        <div className="flex gap-4">
           <div className="text-right flex items-center gap-4 bg-cyber-800/50 p-4 rounded-2xl border border-white/5">
             <div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Health Score</p>
                <div className="flex gap-1">
                   {[1, 2, 3, 4, 5].map((i) => (
                     <div key={i} className={`w-3 h-3 rounded-sm ${i <= 4 ? 'bg-whatsapp shadow-[0_0_10px_#25d366]' : 'bg-slate-800'}`} />
                   ))}
                </div>
             </div>
             <div className="w-px h-10 bg-white/5 mx-2" />
             <div className="text-right">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Active Projects</p>
                <p className="text-2xl font-black text-white leading-none">{stats?.totalProjects || '0'}</p>
             </div>
           </div>
           <button 
             onClick={() => navigate('/am/projects')}
             className="bg-purple-600 hover:bg-purple-500 text-white font-black py-4 px-8 rounded-2xl transition-all shadow-2xl flex items-center gap-2 group active:scale-95 leading-none shadow-purple-500/20 uppercase text-xs"
           >
             <PlusSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
             Launch Project
           </button>
        </div>
      </div>

      {/* AM Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {[
          { title: 'In Onboarding', value: projects.filter((p:any) => p.status === 'PENDING').length, icon: PlusSquare, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { title: 'Conversion Rate', value: `${(stats?.conversionRate || 0).toFixed(1)}%`, icon: Activity, color: 'text-whatsapp', bg: 'bg-whatsapp/10' },
          { title: 'Pending Reviews', value: stats?.pendingInvoices || '0', icon: FileCheck, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { title: 'At Risk', value: '0', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
          { title: 'Projects Due', value: projects.filter((p:any) => p.status === 'IN_PROGRESS').length, icon: CheckSquare, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        ].map((item, idx) => (
          <div key={idx} className="bg-cyber-800/50 border border-white/5 p-6 rounded-3xl group relative hover:border-purple-500/30 transition-all cursor-default">
             <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <item.icon className="w-5 h-5" />
             </div>
             <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{item.title}</p>
             <h3 className="text-2xl font-black text-white tracking-tight">{item.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Active Project Tracking */}
        <div className="lg:col-span-2 bg-cyber-800/80 rounded-3xl border border-white/5 p-8 flex flex-col gap-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
           <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-purple-500" />
                Mission Timeline
              </h2>
              <div className="flex gap-2">
                 <button onClick={() => navigate('/am/projects')} className="text-[10px] uppercase font-black tracking-widest text-slate-500 hover:text-white transition-colors border-b-2 border-purple-500 pb-1">View All</button>
              </div>
           </div>

           <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar max-h-[500px]">
             {projects.length === 0 ? (
               <div className="py-20 text-center opacity-50">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                  <p className="text-xs font-black uppercase tracking-widest">No active missions found</p>
               </div>
             ) : projects.map((p: any) => (
               <div key={p.id} className="group bg-cyber-900/60 hover:bg-cyber-900/90 p-6 rounded-3xl border border-white/5 transition-all flex flex-col md:flex-row gap-6 relative">
                 <div className="shrink-0 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-slate-400 group-hover:text-purple-500 group-hover:border-purple-500/30 transition-all uppercase text-xs">
                       {p.service?.name?.substring(0, 3) || 'SRV'}
                    </div>
                    <div>
                       <h4 className="font-bold text-white text-lg truncate max-w-[200px]">{p.name}</h4>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{p.lead?.name || 'Private Client'}</p>
                    </div>
                 </div>

                 <div className="flex-1 flex flex-col gap-3 justify-center">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                       <span>Progress Engine</span>
                       <span className="text-purple-400">{p.status}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-purple-500 rounded-full shadow-[0_0_10px_#8b5cf6] transition-all duration-1000" 
                         style={{ width: `${(p.paidAmount / (p.totalValue || 1)) * 100}%` }} 
                       />
                    </div>
                    <div className="flex items-center gap-6 mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
                       <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Kickoff: {new Date(p.startDate).toLocaleDateString()}</span>
                       <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" /> Revenue: ₹{p.paidAmount.toLocaleString()} / ₹{p.totalValue.toLocaleString()}</span>
                    </div>
                 </div>

                 <button onClick={() => navigate('/am/projects')} className="self-center p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:text-purple-500 transition-all opacity-0 group-hover:opacity-100 shadow-xl">
                    <ChevronRight className="w-5 h-5" />
                 </button>
               </div>
             ))}
           </div>
        </div> 

        <div className="lg:col-span-1 space-y-6">
           {/* Recent Interactions */}
           <div className="bg-cyber-800/80 rounded-3xl border border-white/5 p-8 backdrop-blur-xl shadow-2xl">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-whatsapp" />
                Client Hotlist
              </h3>
              <div className="space-y-4">
                 {projects.slice(0, 3).map((p: any) => (
                   <div 
                    key={p.id} 
                    onClick={() => navigate(`/am/messages`)}
                    className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-2xl border border-white/5 hover:border-whatsapp/30 cursor-pointer transition-all active:scale-95 shadow-lg group"
                   >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 shrink-0 border border-white/10 flex items-center justify-center font-bold text-slate-400 group-hover:text-whatsapp transition-colors">
                        {p.lead?.name?.[0] || 'C'}
                      </div>
                      <div>
                         <p className="text-xs font-black text-white uppercase tracking-tight">{p.lead?.name || 'Direct Business'}</p>
                         <p className="text-[10px] text-slate-500 font-bold mb-1 truncate max-w-[150px]">{p.name}</p>
                         <span className="text-[9px] bg-whatsapp/10 border border-whatsapp/20 text-whatsapp px-2 py-0.5 rounded-md font-black uppercase tracking-widest">Active Chat</span>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           {/* Upsell / Risk Alert */}
           <div className="bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-3xl border border-purple-500/30 p-8 shadow-2xl relative overflow-hidden group">
              <TrendingUp className="absolute bottom-0 right-0 w-32 h-32 -mr-8 -mb-8 rotate-12 opacity-5 text-whatsapp group-hover:scale-125 transition-transform" />
              <div className="flex items-start justify-between mb-4">
                 <div className="p-3 bg-whatsapp/10 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-whatsapp" />
                 </div>
                 <span className="text-[10px] font-black text-whatsapp uppercase tracking-widest bg-whatsapp/10 px-2 py-1 rounded">Growth Radar</span>
              </div>
              <h4 className="text-lg font-black text-white italic mb-2 tracking-tight uppercase leading-none">Expansion <br/><span className="text-purple-400">Opportunity</span></h4>
              <p className="text-xs text-slate-400 mb-6 font-bold uppercase tracking-tight">Focus on low-health scoring projects to prevent churn.</p>
              <button 
                onClick={() => navigate('/am/projects')}
                className="w-full py-4 bg-white text-slate-900 font-black rounded-xl text-xs uppercase shadow-xl hover:scale-[1.02] transition-all active:scale-95 leading-none"
              >
                Audit Accounts
              </button>
           </div>
        </div>

      </div>
    </div>
  );
};

export default AMPanel;

