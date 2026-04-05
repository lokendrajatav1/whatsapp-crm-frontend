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
  <div className="bg-cyber-800/50 border border-slate-700/50 p-6 rounded-2xl shadow-xl hover:shadow-whatsapp/5 transition-all group overflow-hidden relative">
    <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full opacity-10 group-hover:scale-110 transition-transform ${color}`} />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-opacity-20 ${color}`}>
          <Icon className={`w-6 h-6 text-opacity-100 ${color.replace('bg-', 'text-')}`} />
        </div>
        <span className="text-xs font-semibold text-slate-400 bg-slate-800/50 px-2 py-1 rounded-md uppercase tracking-wider">{subValue}</span>
      </div>
      <h3 className="text-slate-400 font-medium text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-2 uppercase italic">
            Sales <span className="text-whatsapp">Execution</span>
          </h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Performance Engine — Assigned Territory</p>
        </div>
        
        {/* Time-based Filter */}
        <div className="flex flex-wrap items-center gap-2 bg-cyber-800/50 p-2 rounded-2xl border border-white/5">
           <Filter className="w-3.5 h-3.5 text-slate-500 mx-2" />
           {(['today', 'week', 'month', 'all', 'custom'] as const).map((p) => (
             <button
               key={p}
               onClick={() => setPeriod(p)}
               className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                 period === p 
                   ? 'bg-whatsapp text-slate-900 shadow-[0_0_15px_-3px_#25d366]' 
                   : 'text-slate-500 hover:text-white hover:bg-white/5'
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
                 className="bg-cyber-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-whatsapp"
               />
               <span className="text-slate-600 text-[10px] font-bold">TO</span>
               <input 
                 type="date" 
                 value={customRange.end}
                 onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                 className="bg-cyber-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-whatsapp"
               />
             </div>
           )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex items-center justify-center">
           <Loader2 className="w-8 h-8 text-whatsapp animate-spin" />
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
              color="bg-whatsapp" 
              subValue="Total Value" 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Today's Follow-ups List */}
            <div className="lg:col-span-2 bg-cyber-800/80 rounded-[2rem] border border-white/5 p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-black text-white italic flex items-center gap-3">
                  <Clock className="w-6 h-6 text-whatsapp" /> 
                  Action Required <span className="text-slate-500 text-xs not-italic font-bold ml-2">TODAY</span>
                </h2>
              </div>
              
              <div className="space-y-4">
                {todayReminders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 opacity-30">
                    <CheckCircle className="w-12 h-12 text-whatsapp mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest text-slate-500">Pipeline is clear</p>
                  </div>
                ) : todayReminders.map((r) => (
                  <div key={r.id} className="group bg-cyber-900/60 hover:bg-cyber-900/90 p-5 rounded-3xl border border-white/5 transition-all flex items-center justify-between cursor-pointer active:scale-[0.99]">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-whatsapp/20 to-whatsapp/5 flex items-center justify-center font-black text-whatsapp border border-whatsapp/20 shadow-lg shadow-whatsapp/5">
                        {r.lead?.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <h4 className="font-black text-white uppercase tracking-tight">{r.lead?.name || 'Unknown Lead'}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                           <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1.5">
                             <Phone className="w-3 h-3" /> {r.lead?.phone}
                           </p>
                           <span className="w-1 h-1 bg-slate-800 rounded-full" />
                           <p className="text-[10px] text-whatsapp font-black uppercase tracking-widest">{new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    </div>
                    <div className="max-w-[200px] hidden md:block">
                       <p className="text-[10px] text-slate-500 font-bold bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 italic">"{r.note}"</p>
                    </div>
                    <button className="bg-white/5 hover:bg-whatsapp/10 p-3 rounded-2xl transition-all border border-white/10 text-slate-400 hover:text-whatsapp group-hover:scale-110">
                      <Calendar className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sales Targets */}
            <div className="bg-cyber-800/80 rounded-[2rem] border border-white/5 p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
              <TrendingUp className="absolute -bottom-6 -right-6 w-32 h-32 opacity-5 text-whatsapp group-hover:scale-110 transition-transform rotate-12" />
              <h2 className="text-xl font-black text-white italic flex items-center gap-3 mb-8">
                <Target className="w-6 h-6 text-whatsapp" /> 
                Milestones
              </h2>
              
              <div className="space-y-10">
                 <div>
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                     <span className="text-slate-500">Lead Conversion</span>
                     <span className="text-white">{(stats?.conversionRate || 0).toFixed(0)}% / 25%</span>
                   </div>
                   <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                     <div 
                      className="h-full bg-whatsapp rounded-full shadow-[0_0_15px_#25d36644] transition-all duration-1000" 
                      style={{ width: `${Math.min(100, ((stats?.conversionRate || 0) / 25) * 100)}%` }} 
                     />
                   </div>
                 </div>

                 <div>
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                     <span className="text-slate-500">Revenue Goal (₹)</span>
                     <span className="text-white">₹{(stats?.revenueToDate || 0).toLocaleString()} / ₹100k</span>
                   </div>
                   <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                     <div 
                      className="h-full bg-blue-500 rounded-full shadow-[0_0_15px_#3b82f644] transition-all duration-1000" 
                      style={{ width: `${Math.min(100, ((stats?.revenueToDate || 0) / 100000) * 100)}%` }} 
                     />
                   </div>
                 </div>

                 <div className="pt-6 border-t border-white/5 flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-whatsapp/10 border border-whatsapp/20 flex items-center justify-center">
                       <CheckCircle className="w-8 h-8 text-whatsapp" />
                    </div>
                    <div>
                       <h4 className="font-black text-white uppercase tracking-tight">Active Streak</h4>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Maintaining 70%+ Response Rate</p>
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

