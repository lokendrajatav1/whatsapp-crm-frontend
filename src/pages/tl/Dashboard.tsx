import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ArrowRightLeft, 
  BarChart3, 
  Trophy, 
  CheckCircle2, 
  Clock, 
  UserPlus, 
  ChevronRight, 
  MessageSquare,
  Loader2,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import api from '../../lib/api';
import { toast } from 'sonner';

const TLPanel: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [unassignedLeads, setUnassignedLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const fetchAll = async () => {
    try {
      setLoading(true);
      let query = `?period=${period}`;
      if (period === 'custom' && customRange.start && customRange.end) {
        query += `&start=${customRange.start}&end=${customRange.end}`;
      }

      const [statsRes, teamRes, leadsRes] = await Promise.all([
        api.get(`/stats${query}`),
        api.get(`/stats/team${query}`),
        api.get('/leads', { params: { unassigned: true } })
      ]);

      setStats(statsRes.data);
      // Ensure only SALES_EXEC are shown in the team list
      setAgents((teamRes.data || []).filter((u: any) => u.role === 'SALES_EXEC'));
      const allLeads = leadsRes.data?.data || [];
      setUnassignedLeads(allLeads.filter((l: any) => !l.assignedToId).slice(0, 8));
    } catch (err) {
      console.error('Failed to fetch TL data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (period !== 'custom') {
      fetchAll();
    }
  }, [period]);

  const handleCustomApply = () => {
    if (customRange.start && customRange.end) {
      fetchAll();
    }
  };

  const handleAssignLead = async (leadId: string, agentId: string) => {
    try {
      await api.patch(`/leads/${leadId}`, { assignedToId: agentId });
      setUnassignedLeads(prev => prev.filter(l => l.id !== leadId));
      toast.success('Lead assigned successfully');
    } catch (err) {
      toast.error('Failed to assign lead');
    }
  };

  if (loading && !stats) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const periods = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
    { value: 'all', label: 'All' },
    { value: 'custom', label: 'More' },
  ];

  const kpis = [
    { title: 'Total Team Leads', value: stats?.totalLeads ?? '—', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Conversion Rate', value: `${(stats?.conversionRate || 0).toFixed(1)}%`, icon: BarChart3, color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Active Projects', value: stats?.totalProjects ?? '—', icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'In Progress', value: stats?.inProgressLeads ?? '—', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  return (
    <div className="space-y-8 p-4 bg-background min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-border pb-10">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 rounded-lg bg-primary flex items-center justify-center font-black text-2xl text-slate-900 border border-border shadow-none">
             TL
           </div>
           <div>
             <h1 className="text-4xl font-black text-foreground tracking-tighter mb-1 uppercase">Performance <span className="text-primary">Core</span></h1>
             <p className="text-muted-foreground font-bold tracking-widest text-xs uppercase">Team Leader Dashboard • {periods.find(p => p.value === period)?.label} Data</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right">
              <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mb-1">Unassigned Leads</p>
              <p className={`text-3xl font-black tracking-tight ${unassignedLeads.length > 0 ? 'text-orange-500' : 'text-primary'}`}>
                {unassignedLeads.length} <span className="text-sm font-bold text-muted-foreground uppercase">{unassignedLeads.length > 0 ? 'Alert' : 'Clear'}</span>
              </p>
           </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((item, idx) => (
          <div key={idx} className="bg-card border border-border p-6 rounded-lg hover:border-primary/30 transition-all group overflow-hidden relative shadow-none">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 opacity-5 rounded-lg ${item.color.replace('text-', 'bg-')} transition-transform`} />
            <div className="relative z-10">
              <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-lg border border-border flex items-center justify-center mb-4`}>
                <item.icon className="w-6 h-6" />
              </div>
              <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-1">{item.title}</p>
              <h3 className="text-3xl font-black text-foreground tracking-tight">{item.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Team Agents Leaderboard (real agents) */}
         <div className="lg:col-span-1 bg-card rounded-lg border border-border p-8 relative overflow-hidden group shadow-none">
            <Trophy className="absolute top-4 right-4 w-12 h-12 rotate-12 opacity-10 text-primary transition-transform" />
           <div className="flex flex-col gap-4 mb-8">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                <Trophy className="w-5 h-5 text-primary" /> 
                My Team ({agents.length})
              </h2>
               <div className="flex flex-wrap items-center gap-3 bg-muted/30 p-2 rounded-lg border border-border">
                 {period === 'custom' && (
                   <div className="flex items-center gap-2 bg-muted/80 px-2 py-1 rounded-xl border border-border">
                      <input 
                        type="date" 
                        value={customRange.start}
                        onChange={(e) => setCustomRange(p => ({ ...p, start: e.target.value }))}
                        className="bg-transparent text-[8px] font-black text-foreground uppercase outline-none w-18"
                      />
                      <input 
                        type="date" 
                        value={customRange.end}
                        onChange={(e) => setCustomRange(p => ({ ...p, end: e.target.value }))}
                        className="bg-transparent text-[8px] font-black text-foreground uppercase outline-none w-18"
                      />
                      <button onClick={handleCustomApply} className="bg-primary text-slate-900 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Go</button>
                   </div>
                 )}
                 <select 
                   value={period}
                   onChange={(e) => setPeriod(e.target.value)}
                    className="bg-muted border border-border rounded-lg py-1.5 px-3 text-[9px] font-black uppercase text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer"
                 >
                    {periods.map(p => (
                      <option key={p.value} value={p.value} className="bg-background">{p.label}</option>
                    ))}
                 </select>
              </div>
           </div>
           <div className="space-y-4">
             {agents.length === 0 ? (
               <p className="text-slate-600 text-sm text-center py-8 font-black uppercase tracking-widest text-[9px]">No squad data found</p>
             ) : agents.map((agent, i) => (
                <div key={agent.id} className="flex flex-col gap-3 p-4 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors border border-border">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                       <div className={`w-10 h-10 rounded-lg font-black flex items-center justify-center text-sm ${i === 0 ? 'bg-primary text-slate-900 border border-primary/20 shadow-none' : 'bg-card text-muted-foreground border border-border'}`}>
                        {agent.name[0].toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground text-sm uppercase tracking-tight">{agent.name}</h4>
                        <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">{agent.role.replace('_', ' ')}</p>
                      </div>
                   </div>
                    <div className="text-right">
                       <p className="text-xs font-black text-primary">{agent.totalLeads}</p>
                       <p className="text-[8px] text-muted-foreground uppercase font-black font-mono">LEADS</p>
                    </div>
                 </div>
                 
                 <div className="space-y-1">
                    <div className="flex justify-between items-center text-[8px] font-black uppercase text-slate-600 tracking-widest">
                       <span>Conversion: {agent.conversionRate.toFixed(1)}%</span>
                       <span>{agent.totalLeads} Leads</span>
                    </div>
                     <div className="h-1 w-full bg-muted rounded-lg overflow-hidden border border-border/10">
                        <div className={`h-full ${agent.conversionRate > 20 ? 'bg-primary' : 'bg-blue-400'} transition-all duration-1000`} style={{ width: `${agent.conversionRate}%` }} />
                     </div>
                 </div>
               </div>
             ))}
           </div>
           {agents.length > 0 && (
             <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
               <div className="flex items-center gap-2">
                 <TrendingUp className="w-4 h-4 text-primary" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-primary">Team conversion: {(stats?.conversionRate || 0).toFixed(1)}%</span>
               </div>
             </div>
           )}
        </div>

        {/* Unassigned Lead Queue (real data) */}
         <div className="lg:col-span-2 bg-card rounded-lg border border-border p-8 flex flex-col shadow-none">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                <ArrowRightLeft className="w-5 h-5 text-orange-500" />
                Unassigned Lead Queue
                {unassignedLeads.length > 0 && (
                  <span className="ml-2 bg-orange-500/20 text-orange-500 text-xs font-black px-2 py-0.5 rounded-lg">
                    {unassignedLeads.length} pending
                  </span>
                )}
              </h2>
           </div>

           <div className="space-y-4 flex-1 overflow-y-auto pr-2">
             {unassignedLeads.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-16 opacity-40">
                 <CheckCircle2 className="w-12 h-12 text-primary mb-4" />
                 <p className="text-muted-foreground font-bold">All leads are assigned!</p>
               </div>
             ) : unassignedLeads.map((lead) => (
                <div key={lead.id} className="group bg-muted/10 hover:bg-muted/30 p-5 rounded-lg border border-border transition-all flex items-center gap-6 cursor-pointer relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/40" />
                  <div className="bg-card border border-border w-12 h-12 rounded-lg flex items-center justify-center font-black text-muted-foreground shrink-0 text-lg">
                    {lead.name[0].toUpperCase()}
                  </div>
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                       <h4 className="font-bold text-foreground">{lead.name}</h4>
                       {lead.businessName && <span className="text-[10px] text-muted-foreground">• {lead.businessName}</span>}
                    </div>
                    <div className="flex items-center gap-4 text-muted-foreground">
                       <span className="text-[10px] flex items-center gap-1 font-bold uppercase tracking-widest">
                         <MessageSquare className="w-3 h-3" /> {lead.source || 'Direct'}
                       </span>
                       <span className="text-[10px] flex items-center gap-1 font-bold uppercase tracking-widest">
                         <UserPlus className="w-3 h-3" /> #{lead.leadSerial}
                       </span>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    {/* Quick assign to first available agent */}
                    {agents.filter(a => a.role === 'SALES_EXEC').length > 0 ? (
                       <select 
                        className="bg-card border border-border rounded-lg px-3 py-2 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 h-10"
                        defaultValue=""
                        onChange={(e) => e.target.value && handleAssignLead(lead.id, e.target.value)}
                      >
                        <option value="" disabled>Assign Agent</option>
                        {agents.filter(a => a.role === 'SALES_EXEC').map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-[10px] text-slate-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> No sales agents
                      </span>
                    )}
                     <button className="bg-muted/50 hover:bg-primary/20 p-2 rounded-lg text-muted-foreground hover:text-primary transition-colors border border-border h-10 w-10 flex items-center justify-center">
                       <ChevronRight className="w-4 h-4" />
                     </button>
                 </div>
               </div>
             ))}
           </div>

           <div className="mt-6 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-600 border-t border-border pt-4">
             <span>Team Size: <span className="text-primary">{agents.length} Members</span></span>
             <span>Closed Leads: <span className="text-primary">{stats?.closedLeads || 0}</span></span>
           </div>
        </div>

      </div>
    </div>
  );
};

export default TLPanel;
