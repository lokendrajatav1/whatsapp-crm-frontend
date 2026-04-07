import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  Loader2,
  Calendar,
  Phone,
  Filter
} from 'lucide-react';
import api from '../../lib/api';

const KPICard = ({ title, value, icon: Icon, color, subValue }: any) => (
  <div className="bg-card border border-border p-6 rounded-lg shadow-none group transition-all relative overflow-hidden">
    <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-lg opacity-5 transition-transform ${color}`} />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-opacity-20 ${color}`}>
          <Icon className={`w-6 h-6 text-opacity-100 ${color.replace('bg-', 'text-')}`} />
        </div>
        <span className="text-xs font-semibold text-muted-foreground bg-muted/50 px-2 py-1 rounded-lg uppercase tracking-wider">{subValue}</span>
      </div>
      <h3 className="text-muted-foreground font-medium text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
    </div>
  </div>
);

const SalesPanel: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [todayReminders, setTodayReminders] = useState<any[]>([]);
  const [period, setPeriod] = useState('all');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const fetchStats = async () => {
    try {
      setLoading(true);
      const params: any = { period };
      if (period === 'custom') {
        params.start = customRange.start;
        params.end = customRange.end;
      }

      const [statsRes, remindersRes] = await Promise.all([
        api.get('/stats', { params }),
        api.get('/leads/reminders/all')
      ]);
      setStats(statsRes.data);
      
      // Filter to today's reminders (static today filter for priority list)
      const today = new Date().toDateString();
      const todayItems = (remindersRes.data || []).filter((r: any) => 
        new Date(r.date).toDateString() === today && !r.isDone
      );
      setTodayReminders(todayItems.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch sales stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [period, customRange]);

  return (
    <div className="space-y-8 p-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8">
        <div>
          <h1 className="text-4xl font-black text-foreground tracking-tight mb-2 uppercase">
            Sales <span className="text-primary">Execution</span>
          </h1>
          <p className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest">Performance Engine — Assigned Territory</p>
        </div>
        
        {/* Time-based Filter */}
        <div className="flex flex-wrap items-center gap-2 bg-muted/30 p-2 rounded-lg border border-border">
           <Filter className="w-3.5 h-3.5 text-muted-foreground mx-2" />
           {(['today', 'week', 'month', 'all', 'custom'] as const).map((p) => (
             <button
               key={p}
               onClick={() => setPeriod(p)}
               className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                 period === p 
                   ? 'bg-primary text-slate-900 shadow-none' 
                   : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
               }`}
             >
               {p}
             </button>
           ))}
           
           {period === 'custom' && (
             <div className="flex items-center gap-2 ml-2 animate-in slide-in-from-right-2 duration-300">
               <input 
                 type="date" 
                 value={customRange.start}
                 onChange={(e) => setCustomRange(prev => ({ ...prev, start: e.target.value }))}
                 className="bg-background border border-border rounded-lg px-2 py-1 text-[10px] text-foreground focus:outline-none focus:border-whatsapp"
               />
               <span className="text-slate-600 text-[10px] font-bold">TO</span>
               <input 
                 type="date" 
                 value={customRange.end}
                 onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                 className="bg-background border border-border rounded-lg px-2 py-1 text-[10px] text-foreground focus:outline-none focus:border-whatsapp"
               />
             </div>
           )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex items-center justify-center">
           <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard 
              title="Leads Managed" 
              value={stats?.totalLeads || 0} 
              icon={Users} 
              color="bg-blue-500" 
              subValue={period.toUpperCase()} 
            />
            <KPICard 
              title="Conversion Rate" 
              value={`${(stats?.conversionRate || 0).toFixed(1)}%`} 
              icon={Target} 
              color="bg-purple-500" 
              subValue="Pipeline Efficiency" 
            />
            <KPICard 
              title="Work In Progress" 
              value={stats?.inProgressLeads || 0} 
              icon={Clock} 
              color="bg-orange-500" 
              subValue="Active Flow" 
            />
            <KPICard 
              title="Sales Revenue" 
              value={`₹${(stats?.revenueToDate || 0).toLocaleString()}`} 
              icon={TrendingUp} 
              color="bg-primary" 
              subValue="Total Value" 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Today's Follow-ups List */}
            <div className="lg:col-span-2 bg-card rounded-lg border border-border p-8 shadow-none relative overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-black text-foreground flex items-center gap-3">
                  <Clock className="w-6 h-6 text-primary" /> 
                  Action Required <span className="text-muted-foreground text-xs not-font-bold ml-2">TODAY</span>
                </h2>
              </div>
              
              <div className="space-y-4">
                {todayReminders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 opacity-30">
                    <CheckCircle className="w-12 h-12 text-primary mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Pipeline is clear</p>
                  </div>
                ) : todayReminders.map((r) => (
                  <div key={r.id} className="group bg-muted/20 hover:bg-muted/40 p-5 rounded-lg border border-border transition-all flex items-center justify-between cursor-pointer active:scale-[0.99]">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-lg bg-card flex items-center justify-center font-black text-primary border border-primary/20 shadow-none">
                        {r.lead?.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <h4 className="font-black text-foreground uppercase tracking-tight">{r.lead?.name || 'Unknown Lead'}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                           <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest flex items-center gap-1.5">
                             <Phone className="w-3 h-3" /> {r.lead?.phone}
                           </p>
                           <span className="w-1 h-1 bg-muted rounded-full" />
                           <p className="text-[10px] text-primary font-black uppercase tracking-widest">{new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    </div>
                    <div className="max-w-[200px] hidden md:block">
                       <p className="text-[10px] text-muted-foreground font-bold bg-muted/50 px-3 py-1.5 rounded-lg border border-border">"{r.note}"</p>
                    </div>
                    <button className="bg-muted/50 hover:bg-primary/10 p-3 rounded-lg transition-all border border-border text-muted-foreground hover:text-primary">
                      <Calendar className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sales Targets */}
            <div className="bg-card rounded-lg border border-border p-8 shadow-none relative overflow-hidden group">
              <TrendingUp className="absolute -bottom-6 -right-6 w-32 h-32 opacity-5 text-primary group-hover:scale-110 transition-transform" />
              <h2 className="text-xl font-black text-foreground flex items-center gap-3 mb-8">
                <Target className="w-6 h-6 text-primary" /> 
                Milestones
              </h2>
              
              <div className="space-y-10">
                 <div>
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                     <span className="text-muted-foreground">Lead Conversion</span>
                     <span className="text-foreground">{(stats?.conversionRate || 0).toFixed(0)}% / 25%</span>
                   </div>
                   <div className="h-2 w-full bg-muted rounded-lg overflow-hidden border border-border">
                     <div 
                      className="h-full bg-primary rounded-lg shadow-none transition-all duration-1000" 
                      style={{ width: `${Math.min(100, ((stats?.conversionRate || 0) / 25) * 100)}%` }} 
                     />
                   </div>
                 </div>

                 <div>
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                     <span className="text-muted-foreground">Revenue Goal (₹)</span>
                     <span className="text-foreground">₹{(stats?.revenueToDate || 0).toLocaleString()} / ₹100k</span>
                   </div>
                   <div className="h-2 w-full bg-muted rounded-lg overflow-hidden border border-border">
                     <div 
                      className="h-full bg-blue-500 rounded-lg shadow-none transition-all duration-1000" 
                      style={{ width: `${Math.min(100, ((stats?.revenueToDate || 0) / 100000) * 100)}%` }} 
                     />
                   </div>
                 </div>

                 <div className="pt-6 border-t border-border flex items-center gap-5">
                    <div className="w-14 h-14 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                       <CheckCircle className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                       <h4 className="font-black text-foreground uppercase tracking-tight">Active Streak</h4>
                       <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Maintaining 70%+ Response Rate</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SalesPanel;

