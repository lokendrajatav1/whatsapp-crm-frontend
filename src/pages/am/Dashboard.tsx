import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  CheckSquare, 
  Activity, 
  MessageSquare, 
  AlertTriangle, 
  TrendingUp, 
  PlusSquare, 
  ChevronRight, 
  Calendar, 
  Layers,
  Loader2,
  Clock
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
    <div className="space-y-8 p-4 bg-background min-h-screen">
      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-border pb-10">
        <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-lg bg-blue-600 flex items-center justify-center font-black text-2xl text-foreground border border-border">
              AM
            </div>
           <div>
             <h1 className="text-4xl font-black text-foreground tracking-tighter mb-1 uppercase">Service <span className="text-blue-400">Core</span></h1>
             <p className="text-muted-foreground font-bold tracking-widest text-[10px] uppercase">Account Management • Delivery Hub • Live Data</p>
           </div>
        </div>
        <div className="flex gap-4">
            <div className="text-right flex items-center gap-4 bg-muted/20 p-4 rounded-lg border border-border">
              <div>
                 <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1">Health Score</p>
                 <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className={`w-3 h-3 rounded-sm ${i <= 4 ? 'bg-primary' : 'bg-muted'}`} />
                    ))}
                 </div>
              </div>
              <div className="w-px h-10 bg-muted/50 mx-2" />
              <div className="text-right">
                 <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1">Active Projects</p>
                 <p className="text-2xl font-black text-foreground leading-none">{stats?.totalProjects || '0'}</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/am/projects')}
              className="bg-blue-600 hover:bg-blue-500 text-foreground font-black py-4 px-8 rounded-lg transition-all flex items-center gap-2 group active:scale-95 leading-none uppercase text-xs"
            >
              <PlusSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Launch Project
            </button>
        </div>
      </div>

      {/* AM Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[
          { title: 'In Onboarding', value: projects.filter((p:any) => p.status === 'PENDING').length, icon: PlusSquare, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { title: 'Conversion Rate', value: `${(stats?.conversionRate || 0).toFixed(1)}%`, icon: Activity, color: 'text-primary', bg: 'bg-primary/10' },
          { title: 'At Risk', value: '0', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
          { title: 'In Execution', value: projects.filter((p:any) => p.status === 'IN_PROGRESS').length, icon: CheckSquare, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        ].map((item, idx) => (
          <div key={idx} className="bg-card border border-border p-6 rounded-lg group relative hover:border-blue-500/30 transition-all cursor-default">
             <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-lg border border-border flex items-center justify-center mb-4 transition-transform`}>
                <item.icon className="w-5 h-5" />
             </div>
             <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1">{item.title}</p>
             <h3 className="text-2xl font-black text-foreground tracking-tight">{item.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Active Project Tracking */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-8 flex flex-col gap-6 relative overflow-hidden">
           <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-black text-foreground flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-blue-500" />
                Mission Timeline
              </h2>
              <div className="flex gap-2">
                 <button onClick={() => navigate('/am/projects')} className="text-[10px] uppercase font-black tracking-widest text-muted-foreground hover:text-foreground transition-colors border-b-2 border-blue-500 pb-1">View All</button>
              </div>
           </div>

           <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar max-h-[500px]">
             {projects.length === 0 ? (
               <div className="py-20 text-center opacity-50">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-slate-700" />
                  <p className="text-xs font-black uppercase tracking-widest">No active missions found</p>
               </div>
             ) : projects.map((p: any) => (
                <div key={p.id} className="group bg-muted/10 hover:bg-muted/30 p-6 rounded-lg border border-border transition-all flex flex-col md:flex-row gap-6 relative">
                 <div className="shrink-0 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-lg bg-card border border-border flex items-center justify-center font-black text-muted-foreground group-hover:text-blue-500 group-hover:border-blue-500/30 transition-all uppercase text-xs">
                       {p.service?.name?.substring(0, 3) || 'SRV'}
                    </div>
                    <div>
                       <h4 className="font-bold text-foreground text-lg truncate max-w-[200px]">{p.name}</h4>
                       <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{p.lead?.name || 'Private Client'}</p>
                    </div>
                 </div>

                 <div className="flex-1 flex flex-col gap-3 justify-center">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                       <span>Progress Engine</span>
                       <span className="text-blue-400">{p.status.replace('_', ' ')}</span>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-lg overflow-hidden border border-border/10">
                       <div 
                         className="h-full bg-blue-500 rounded-lg shadow-none transition-all duration-1000" 
                         style={{ width: `${p.progress || 0}%` }} 
                       />
                    </div>
                    <div className="flex items-center gap-6 mt-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
                       <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Kickoff: {new Date(p.startDate).toLocaleDateString()}</span>
                       <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> Deadline: {p.endDate ? new Date(p.endDate).toLocaleDateString() : 'Active'}</span>
                    </div>
                 </div>

                  <button onClick={() => navigate('/am/projects')} className="self-center p-3 bg-muted/50 border border-border rounded-lg hover:bg-white/10 hover:text-blue-500 transition-all opacity-0 group-hover:opacity-100 shadow-none">
                     <ChevronRight className="w-5 h-5" />
                  </button>
               </div>
             ))}
           </div>
        </div> 

        <div className="lg:col-span-1 space-y-6">
           {/* Recent Interactions */}
            <div className="bg-card rounded-lg border border-border p-8 shadow-none">
              <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Client Hotlist
              </h3>
              <div className="space-y-4">
                 {projects.slice(0, 3).map((p: any) => (
                    <div 
                     key={p.id} 
                     onClick={() => navigate(`/am/messages`)}
                     className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg border border-border hover:border-whatsapp/30 cursor-pointer transition-all active:scale-95 shadow-none group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 shrink-0 border border-border flex items-center justify-center font-bold text-muted-foreground group-hover:text-primary transition-colors">
                        {p.lead?.name?.[0] || 'C'}
                      </div>
                      <div>
                         <p className="text-xs font-black text-foreground uppercase tracking-tight">{p.lead?.name || 'Direct Business'}</p>
                         <p className="text-[10px] text-muted-foreground font-bold mb-1 truncate max-w-[150px]">{p.name}</p>
                         <span className="text-[9px] bg-primary/10 border border-whatsapp/20 text-primary px-2 py-0.5 rounded-md font-black uppercase tracking-widest">Active Chat</span>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           {/* Upsell / Risk Alert */}
            <div className="bg-muted/10 rounded-lg border border-blue-500/30 p-8 shadow-none relative overflow-hidden group">
              <TrendingUp className="absolute bottom-0 right-0 w-32 h-32 -mr-8 -mb-8 rotate-12 opacity-5 text-primary group-hover:scale-125 transition-transform" />
              <div className="flex items-start justify-between mb-4">
                 <div className="p-3 bg-primary/10 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-primary" />
                 </div>
                 <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-1 rounded">Growth Radar</span>
              </div>
              <h4 className="text-lg font-black text-foreground mb-2 tracking-tight uppercase leading-none">Expansion <br/><span className="text-blue-400">Opportunity</span></h4>
              <p className="text-xs text-muted-foreground mb-6 font-bold uppercase tracking-tight">Focus on low-health scoring projects to prevent churn.</p>
               <button 
                 onClick={() => navigate('/am/projects')}
                 className="w-full py-4 bg-blue-600 text-foreground font-black rounded-lg text-xs uppercase shadow-none hover:bg-blue-500 transition-all active:scale-95 leading-none"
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
