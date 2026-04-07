import { useState, useEffect } from 'react';
import { Users, CheckCircle, MessageSquare, Plus, Eye, TrendingUp, User, Building2, ShieldCheck, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';
import { useModalStore } from '../store/modal';
import { toast } from 'react-hot-toast';

interface BusinessStats {
  totalLeads: number;
  newLeads: number;
  interestedLeads: number;
  closedLeads: number;
  activeChats: number;
  conversionRate: number;
  isSuperAdmin: false;
}

interface SuperAdminStats {
  totalBusinesses: number;
  totalUsers: number;
  totalLeads: number;
  activeSubs: number;
  isSuperAdmin: true;
}

type Stats = BusinessStats | SuperAdminStats;

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const openLeadModal = useModalStore(state => state.openLeadModal);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const businessStatsList = stats && !stats.isSuperAdmin ? [
    { label: 'New People', value: stats.totalLeads, icon: Users, color: 'text-cyan-accent', bg: 'bg-cyan-accent/10' },
    { label: 'Ongoing Chats', value: stats.activeChats, icon: MessageSquare, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'High Interest', value: stats.interestedLeads, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Success Stories', value: stats.closedLeads, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  ] : [];

  const superAdminStatsList = stats && stats.isSuperAdmin ? [
    { label: 'Partner Businesses', value: stats.totalBusinesses, icon: Building2, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Active Personnel', value: stats.totalUsers, icon: User, color: 'text-cyan-accent', bg: 'bg-cyan-accent/10' },
    { label: 'Global Community', value: stats.totalLeads, icon: Users, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Premium Members', value: stats.activeSubs, icon: CreditCard, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  ] : [];

  const displayList = stats?.isSuperAdmin ? superAdminStatsList : businessStatsList;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="flex flex-row items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-heading font-black text-foreground mb-1 tracking-tight">
            {stats?.isSuperAdmin ? 'How we are growing' : 'The daily pulse'}
          </h2>
          <p className="text-muted-foreground font-bold uppercase text-[9px] tracking-[0.2em]">
            {stats?.isSuperAdmin ? 'Global Network Community' : 'Real-time performance at a glance'}
          </p>
        </div>
        {!stats?.isSuperAdmin && (
          <button 
            onClick={openLeadModal}
            className="flex items-center space-x-2 bg-primary px-5 py-2.5 rounded-xl text-primary-foreground font-bold hover:shadow-[0_0_15px_rgba(37,211,102,0.3)] transition-all active:scale-95 shadow-lg text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Someone New</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {displayList.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-5 rounded-2xl border border-border group hover:border-whatsapp/30 hover:bg-white/[0.04] transition-all cursor-default shadow-xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
               <stat.icon className="w-16 h-16" />
            </div>
            <div className="flex items-center space-x-3 mb-3">
              <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} transition-colors border border-border`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
            </div>
            <p className="text-3xl font-black text-foreground tracking-tighter leading-none mb-0.5">
              {loading ? '...' : stat.value}
            </p>
            {stat.label === 'Success Stories' && stats && !stats.isSuperAdmin && (
               <p className="text-[9px] text-emerald-400 font-bold mt-1.5 flex items-center">
                 <TrendingUp className="w-2.5 h-2.5 mr-1" />
                 {stats.conversionRate.toFixed(1)}% outcome rate
               </p>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-heading font-black text-foreground px-1">
              {stats?.isSuperAdmin ? 'Platform Growth' : 'Getting things done'}
            </h3>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-2.5 py-1 bg-muted/50 rounded-full">Recent Updates</span>
          </div>
          <div className="glass rounded-3xl p-8 border border-border flex flex-col items-center justify-center space-y-4 text-center min-h-[260px] shadow-2xl bg-background/60 transition-all hover:bg-background/40">
            <div className="p-5 bg-muted/50 rounded-2xl border border-border shadow-inner">
               {stats?.isSuperAdmin ? <ShieldCheck className="w-10 h-10 text-primary" /> : <TrendingUp className="w-10 h-10 text-primary" />}
            </div>
            <div className="max-w-xs">
              <p className="text-foreground font-black text-lg mb-0.5">
                {stats?.isSuperAdmin ? 'Everything is running smoothly' : 'Your community is thriving'}
              </p>
              <p className="text-muted-foreground font-medium text-xs leading-relaxed">
                {stats?.isSuperAdmin 
                  ? 'All services are active and helping our partners connect with their audience.' 
                  : 'You are connecting with people and building relationships effectively.'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-heading font-black text-foreground px-1">
            {stats?.isSuperAdmin ? 'Governance' : 'Team effort'}
          </h3>
          <div className="glass p-6 rounded-3xl border border-border text-center space-y-5 shadow-2xl bg-background/60 pb-8">
             <div className="flex -space-x-2.5 justify-center">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-10 h-10 rounded-xl border-4 border-cyber-900 bg-cyber-700 flex items-center justify-center text-[10px] font-black text-foreground shadow-lg overflow-hidden group hover:scale-110 transition-transform">
                    <User className="w-5 h-5 opacity-30" />
                  </div>
                 ))}
             </div>
             <p className="text-xs text-muted-foreground font-bold px-2 leading-relaxed">
               {stats?.isSuperAdmin 
                 ? 'Administrators are helping maintain the platform and supporting partners.' 
                 : 'Your team is active and responding to people in real-time.'}
             </p>
             <div className="pt-3 px-1">
               <button 
                onClick={() => toast(stats?.isSuperAdmin ? "Managed business directory" : "Collaborative tools coming soon")}
                className="w-full bg-muted/50 py-3.5 rounded-2xl text-[9px] font-black text-foreground hover:bg-white/10 transition-all uppercase tracking-[0.2em] flex items-center justify-center space-x-2 border border-border shadow-lg"
               >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{stats?.isSuperAdmin ? 'See Our Partners' : 'See The Team'}</span>
               </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
