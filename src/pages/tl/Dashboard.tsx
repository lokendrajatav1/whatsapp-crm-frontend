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
      setAgents(teamRes.data);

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
        <Loader2 className="w-8 h-8 text-whatsapp animate-spin" />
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
    { title: 'Conversion Rate', value: `${(stats?.conversionRate || 0).toFixed(1)}%`, icon: BarChart3, color: 'text-whatsapp', bg: 'bg-whatsapp/10' },
    { title: 'Active Projects', value: stats?.totalProjects ?? '—', icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'In Progress', value: stats?.inProgressLeads ?? '—', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  return (
    <div className="space-y-8 p-4 bg-cyber-900 min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-white/5 pb-10">
        <div className="flex items-center gap-6">
           <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-whatsapp to-whatsapp-dark flex items-center justify-center font-black text-2xl text-slate-900 shadow-[0_0_30px_#25d36644]">
             TL
           </div>
           <div>
             <h1 className="text-4xl font-black text-white tracking-tighter mb-1 uppercase italic">Performance <span className="text-whatsapp">Core</span></h1>
             <p className="text-slate-500 font-bold tracking-widest text-xs uppercase">Team Leader Dashboard • {periods.find(p => p.value === period)?.label} Data</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right">
              <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Unassigned Leads</p>
              <p className={`text-3xl font-black tracking-tight ${unassignedLeads.length > 0 ? 'text-orange-500' : 'text-whatsapp'}`}>
                {unassignedLeads.length} <span className="text-sm font-bold text-slate-500 uppercase">{unassignedLeads.length > 0 ? 'Alert' : 'Clear'}</span>
              </p>
           </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((item, idx) => (
          <div key={idx} className="bg-cyber-800/50 border border-white/5 p-6 rounded-3xl hover:border-whatsapp/30 transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 opacity-5 rounded-full ${item.color.replace('text-', 'bg-')} group-hover:scale-125 transition-transform`} />
            <div className="relative z-10">
              <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center mb-4`}>
                <item.icon className="w-6 h-6" />
              </div>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{item.title}</p>
              <h3 className="text-3xl font-black text-white tracking-tight">{item.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Team Agents Leaderboard (real agents) */}
        <div className="lg:col-span-1 bg-cyber-800/80 rounded-3xl border border-white/5 p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
           <Trophy className="absolute top-4 right-4 w-12 h-12 rotate-12 opacity-10 text-whatsapp group-hover:scale-110 transition-transform" />
           <div className="flex flex-col gap-4 mb-8">
              <h2 className="text-xl font-bold text-white flex items-center gap-3">
                <Trophy className="w-5 h-5 text-whatsapp" /> 
                My Team ({agents.length})
              </h2>
              <div className="flex flex-wrap items-center gap-3 bg-slate-900/50 p-2 rounded-2xl border border-white/5">
                 {period === 'custom' && (
                   <div className="flex items-center gap-2 bg-slate-800/80 px-2 py-1 rounded-xl border border-white/10">
                      <input 
                        type="date" 
                        value={customRange.start}
                        onChange={(e) => setCustomRange(p => ({ ...p, start: e.target.value }))}
                        className="bg-transparent text-[8px] font-black text-white uppercase outline-none w-18"
                      />
                      <input 
                        type="date" 
                        value={customRange.end}
                        onChange={(e) => setCustomRange(p => ({ ...p, end: e.target.value }))}
                        className="bg-transparent text-[8px] font-black text-white uppercase outline-none w-18"
                      />
                      <button onClick={handleCustomApply} className="bg-whatsapp text-slate-900 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">Go</button>
                   </div>
                 )}
                 <select 
                   value={period}
                   onChange={(e) => setPeriod(e.target.value)}
                   className="bg-slate-800 border border-white/5 rounded-xl py-1.5 px-3 text-[9px] font-black uppercase text-slate-400 focus:outline-none transition-all cursor-pointer"
                 >
                    {periods.map(p => (
                      <option key={p.value} value={p.value} className="bg-cyber-900">{p.label}</option>
                    ))}
                 </select>
              </div>
           </div>
           <div className="space-y-4">
             {agents.length === 0 ? (
               <p className="text-slate-600 text-sm text-center py-8 font-black uppercase tracking-widest text-[9px]">No squad data found</p>
             ) : agents.map((agent, i) => (
               <div key={agent.id} className="flex flex-col gap-3 group/item p-4 rounded-2xl hover:bg-white/[0.03] transition-colors border border-white/5">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl font-black flex items-center justify-center text-sm ${i === 0 ? 'bg-whatsapp text-slate-900 shadow-[0_0_15px_#25d36644]' : 'bg-slate-800 text-slate-400'}`}>
                        {agent.name[0].toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm uppercase tracking-tight">{agent.name}</h4>
                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{agent.role.replace('_', ' ')}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-xs font-black text-white italic">₹{(agent.totalRevenue / 1000).toFixed(1)}k</p>
                      <p className="text-[8px] text-slate-500 uppercase font-black font-mono">REVENUE</p>
                   </div>
                 </div>
                 
                 <div className="space-y-1">
                    <div className="flex justify-between items-center text-[8px] font-black uppercase text-slate-600 tracking-widest">
                       <span>Conversion: {agent.conversionRate.toFixed(1)}%</span>
                       <span>{agent.totalLeads} Leads</span>
                    </div>
                    <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                       <div className={`h-full ${agent.conversionRate > 20 ? 'bg-whatsapp' : 'bg-orange-500'} transition-all duration-1000`} style={{ width: `${agent.conversionRate}%` }} />
                    </div>
                 </div>
               </div>
             ))}
           </div>
           {agents.length > 0 && (
             <div className="mt-6 p-4 bg-whatsapp/5 rounded-2xl border border-whatsapp/10">
               <div className="flex items-center gap-2">
                 <TrendingUp className="w-4 h-4 text-whatsapp" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-whatsapp">Team conversion: {(stats?.conversionRate || 0).toFixed(1)}%</span>
               </div>
             </div>
           )}
        </div>

        {/* Unassigned Lead Queue (real data) */}
        <div className="lg:col-span-2 bg-cyber-800/50 rounded-3xl border border-white/5 p-8 flex flex-col backdrop-blur-sm">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-white flex items-center gap-3">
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
                 <CheckCircle2 className="w-12 h-12 text-whatsapp mb-4" />
                 <p className="text-slate-400 font-bold">All leads are assigned!</p>
               </div>
             ) : unassignedLeads.map((lead) => (
               <div key={lead.id} className="group bg-cyber-900/40 hover:bg-cyber-900/80 p-5 rounded-2xl border border-white/5 transition-all flex items-center gap-6 cursor-pointer relative overflow-hidden">
                 <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500/40" />
                 <div className="bg-slate-800 w-12 h-12 rounded-xl flex items-center justify-center font-black text-slate-400 shrink-0 text-lg">
                   {lead.name[0].toUpperCase()}
                 </div>
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                       <h4 className="font-bold text-white">{lead.name}</h4>
                       {lead.businessName && <span className="text-[10px] text-slate-500">• {lead.businessName}</span>}
                    </div>
                    <div className="flex items-center gap-4 text-slate-500">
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
                        className="bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-300 focus:outline-none focus:border-whatsapp/40"
                        defaultValue=""
                        onChange={(e) => e.target.value && handleAssignLead(lead.id, e.target.value)}
                      >
                        <option value="" disabled>Assign to...</option>
                        {agents.filter(a => a.role === 'SALES_EXEC').map(a => (
                          <option key={a.id} value={a.id}>{a.email.split('@')[0]}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-[10px] text-slate-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> No sales agents
                      </span>
                    )}
                    <button className="bg-slate-800 hover:bg-slate-700 p-2 rounded-xl text-slate-500 hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                 </div>
               </div>
             ))}
           </div>

           <div className="mt-6 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-600 border-t border-white/5 pt-4">
             <span>Team Size: <span className="text-whatsapp">{agents.length} Members</span></span>
             <span>Closed Leads: <span className="text-whatsapp">{stats?.closedLeads || 0}</span></span>
           </div>
        </div>

      </div>
    </div>
  );
};

export default TLPanel;
