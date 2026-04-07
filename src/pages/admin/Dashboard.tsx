import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight, 
  PieChart, 
  ShieldCheck, 
  ExternalLink,
  Loader2
} from 'lucide-react';
import api from '../../lib/api';

const AdminPanel: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [teamStats, setTeamStats] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      let query = `?period=${period}`;
      if (period === 'custom' && customRange.start && customRange.end) {
        query += `&start=${customRange.start}&end=${customRange.end}`;
      }

      const [statsRes, teamRes, servicesRes] = await Promise.all([
        api.get(`/stats${query}`),
        api.get(`/stats/team${query}`),
        api.get('/services')
      ]);
      setStats(statsRes.data);
      setTeamStats(teamRes.data);
      setServices(servicesRes.data);
    } catch (err) {
      console.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (period !== 'custom') {
      fetchData();
    }
  }, [period]);

  const handleCustomApply = () => {
    if (customRange.start && customRange.end) {
      fetchData();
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
    { title: 'Total Revenue', value: stats?.revenueToDate ? `₹${stats.revenueToDate.toLocaleString()}` : '₹0', icon: TrendingUp, color: 'text-primary', growth: 'Paid' },
    { title: 'Active Projects', value: stats?.totalProjects || 0, icon: BarChart3, color: 'text-blue-400', growth: 'Ongoing' },
    { title: 'Closing Rate', value: `${(stats?.conversionRate || 0).toFixed(1)}%`, icon: Users, color: 'text-purple-400', growth: 'Performance' },
    { title: 'Pending Invoices', value: stats?.pendingInvoices || 0, icon: Clock, color: 'text-amber-400', growth: 'Awaiting' },
  ];

  const serviceStats = services.map((s, i) => {
    const colors = ['bg-primary', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
    return {
      name: s.name,
      amount: `₹${(s.basePrice / 1000).toFixed(1)}k`,
      percentage: Math.max(10, Math.floor(100 / services.length)),
      color: colors[i % colors.length]
    };
  }).slice(0, 4);

  return (
    <div className="space-y-6 p-4 bg-background min-h-screen">
      {/* Header & Global Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-6">
           
           <div>
             <h1 className="text-2xl font-black text-foreground tracking-tighter mb-0.5 uppercase">Business <span className="text-primary">Master</span></h1>
             <p className="text-muted-foreground font-bold tracking-widest text-[9px] uppercase">Admin Command Center • Tenant-Level Analytics</p>
           </div>
        </div>
        <div className="flex gap-3">
           <button className="bg-muted hover:bg-slate-700 text-foreground font-black py-2 px-6 rounded-lg transition-all border border-border flex items-center gap-2 group active:scale-95 leading-none uppercase text-[10px] h-10 shadow-none">
             <ShieldCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
             User Management
           </button>
           <button className="bg-primary hover:bg-primary-dark text-slate-900 font-black py-2 px-6 rounded-lg transition-all flex items-center gap-2 group active:scale-95 leading-none uppercase text-[10px] h-10 shadow-none">
             <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
             Export Reports
           </button>
        </div>
      </div>

      {/* Admin KPI Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-card border border-border p-5 rounded-lg group relative hover:border-primary/30 transition-all cursor-default overflow-hidden shadow-none">
             <div className="absolute bottom-0 right-0 w-24 h-24 -mr-8 -mb-8 opacity-5">
                <kpi.icon className={`w-full h-full ${kpi.color}`} />
             </div>
             <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-2 leading-none">{kpi.title}</p>
             <div className="flex items-baseline justify-between">
                <h3 className="text-3xl font-black text-foreground tracking-tight">{kpi.value}</h3>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded ${kpi.color.replace('text-', 'bg-').replace('400', '500') + '/10'} uppercase tracking-tight`}>{kpi.growth}</span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Service-wise Revenue Breakdown */}
        <div className="lg:col-span-1 bg-card rounded-lg border border-border p-6">
           <h2 className="text-xl font-black text-foreground flex items-center gap-3 mb-6">
             <PieChart className="w-5 h-5 text-primary" /> 
             Service Composition
           </h2>
           <div className="space-y-6">
             {serviceStats.length === 0 ? (
               <p className="text-muted-foreground text-xs text-center py-10 uppercase font-black">No services found</p>
             ) : serviceStats.map((service, i) => (
               <div key={i} className="space-y-3">
                 <div className="flex justify-between items-center text-sm">
                   <div className="flex items-center gap-2">
                       <div className={`w-2 h-2 rounded-full ${service.color}`} />
                       <span className="text-muted-foreground font-bold tracking-tight">{service.name}</span>
                   </div>
                   <span className="text-foreground font-black">{service.percentage}%</span>
                 </div>
                 <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${service.color} transition-all duration-1000`} style={{ width: `${service.percentage}%` }} />
                 </div>
                 <p className="text-right text-[10px] font-black text-muted-foreground uppercase tracking-widest">{service.amount}</p>
               </div>
             ))}
           </div>
        </div>

        {/* Executive Growth Charts */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6 flex flex-col gap-5 relative overflow-hidden shadow-none">
           <div className="flex items-center justify-between mb-4 relative z-10 flex-wrap gap-4">
              <h2 className="text-xl font-black text-foreground flex items-center gap-3 ">
                <Users className="w-6 h-6 text-blue-400" />
                Team Efficiency Audit
              </h2>
              <div className="flex items-center gap-3 bg-muted/50 p-2 rounded-lg border border-border">
                 {period === 'custom' && (
                   <div className="flex items-center gap-2 bg-muted/80 px-3 py-1.5 rounded-lg border border-border animate-in fade-in zoom-in-95">
                      <input 
                        type="date" 
                        value={customRange.start}
                        onChange={(e) => setCustomRange(p => ({ ...p, start: e.target.value }))}
                        className="bg-transparent text-[9px] font-black text-foreground uppercase outline-none"
                      />
                      <span className="text-[8px] text-foreground font-black">TO</span>
                      <input 
                        type="date" 
                        value={customRange.end}
                        onChange={(e) => setCustomRange(p => ({ ...p, end: e.target.value }))}
                        className="bg-transparent text-[9px] font-black text-foreground uppercase outline-none"
                      />
                      <button 
                        onClick={handleCustomApply}
                        className="bg-primary text-slate-900 px-2 py-1 rounded-lg text-[8px] font-black uppercase hover:scale-105 transition-transform"
                      >Apply</button>
                   </div>
                 )}
                 <select 
                   value={period}
                   onChange={(e) => setPeriod(e.target.value)}
                   className="bg-muted border border-border rounded-lg py-2 px-4 text-[10px] font-black uppercase text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all cursor-pointer h-10"
                 >
                    {periods.map(p => (
                      <option key={p.value} value={p.value} className="bg-background">{p.label}</option>
                    ))}
                 </select>
              </div>
           </div>

           <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar relative z-10">
             {teamStats.length === 0 ? (
               <div className="py-20 text-center uppercase font-black text-xs text-muted-foreground tracking-widest">No team performance data available</div>
             ) : teamStats.map((member, i) => (
               <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/20 border border-border hover:border-primary/30 transition-all">
                 <div className="w-12 h-12 rounded-lg bg-card border border-border flex items-center justify-center font-black text-muted-foreground group-hover:border-primary/30 transition-all uppercase shadow-none">
                    {member.name[0]}
                 </div>
                 <div>
                    <h4 className="font-bold text-foreground text-md tracking-tight leading-tight">{member.name}</h4>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{member.role.replace('_', ' ')}</p>
                 </div>

                 <div className="flex-1 space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                       <span>Conversion: {member.conversionRate.toFixed(1)}% ({member.totalLeads} Leads)</span>
                       <span className={member.conversionRate > 20 ? 'text-primary' : 'text-orange-400'}>{member.conversionRate > 20 ? 'OVERPERFORMING' : 'HEALTHY'}</span>
                    </div>
                    <div className="h-1 w-full bg-muted rounded-lg overflow-hidden">
                       <div className={`h-full ${member.conversionRate > 20 ? 'bg-primary' : 'bg-blue-400'} rounded-lg transition-all duration-1000`} style={{ width: `${member.conversionRate}%` }} />
                    </div>
                 </div>

                 <div className="text-right shrink-0">
                    <p className="text-lg font-black text-foreground tracking-tight">₹{member.totalRevenue.toLocaleString()}</p>
                    <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest leading-none">Net Contribution</p>
                 </div>
               </div>
             ))}
           </div>
           
           <div className="mt-8 flex justify-center relative z-10">
              <button className="text-xs font-black uppercase tracking-widest text-foreground hover:text-primary flex items-center gap-2 transition-colors">
                Load Advanced Performance Metrics <ArrowUpRight className="w-3 h-3" />
              </button>
           </div>
        </div>

      </div>
    </div>
  );
};

export default AdminPanel;
