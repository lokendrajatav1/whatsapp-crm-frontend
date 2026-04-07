import { useState, useEffect } from 'react';
import { Building2, ShieldCheck, Database, Users, MessageSquare, Briefcase, Calendar, Globe, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'react-hot-toast';

interface BusinessData {
  id: string;
  name: string;
  createdAt: string;
  subscription?: {
    plan: string;
    isActive: boolean;
    endDate: string;
  };
  _count: {
    users: number;
    leads: number;
    projects: number;
    services: number;
  };
}

export default function BusinessInfo() {
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const { data } = await api.get('/settings/business');
        setBusiness(data);
      } catch (err) {
        toast.error('Failed to load business identity');
      } finally {
        setLoading(false);
      }
    };
    fetchBusiness();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-accent"></div>
      </div>
    );
  }

  if (!business) return null;

  const stats = [
    { label: 'Active Agents', value: business._count.users, icon: Users, color: 'text-blue-400' },
    { label: 'Total Leads', value: business._count.leads, icon: MessageSquare, color: 'text-primary' },
    { label: 'Active Projects', value: business._count.projects, icon: Briefcase, color: 'text-purple-400' },
    { label: 'Services', value: business._count.services, icon: Database, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-10">
        <div className="flex items-center space-x-6">
          <div className="p-5 bg-primary/10 rounded-lg border border-border">
            <Building2 className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-foreground uppercase tracking-tighter">My <span className="text-cyan-accent">Business</span></h2>
            <p className="text-muted-foreground font-bold text-xs uppercase tracking-[0.2em] mt-1 opacity-60">Verified Agency Hub • Tenant ID: {business.id.split('-')[0]}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-muted/30 px-6 py-4 rounded-lg border border-border">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="text-[10px] font-black text-foreground uppercase tracking-widest">Encrypted Tenant Environment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="bg-card rounded-lg border border-border p-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Globe className="w-32 h-32 text-foreground" />
            </div>
            
            <h3 className="text-sm font-black text-muted-foreground uppercase tracking-[0.3em] mb-8">Identity Repository</h3>
            <div className="space-y-8">
              <div>
                <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest block mb-2">Legal Entity Name</label>
                <div className="text-3xl font-black text-foreground tracking-tight">{business.name}</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div>
                  <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest block mb-2">Workspace Created</label>
                  <div className="flex items-center space-x-2 text-foreground font-bold">
                    <Calendar className="w-4 h-4 text-cyan-accent" />
                    <span>{new Date(business.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest block mb-2">Public UUID</label>
                  <div className="text-xs font-mono text-muted-foreground bg-muted/50 p-2 rounded-lg border border-border">{business.id}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-lg border border-border p-6 text-center hover:bg-muted/30 transition-all group"
              >
                <stat.icon className={`w-6 h-6 mx-auto mb-3 ${stat.color} group-hover:scale-110 transition-transform`} />
                <div className="text-2xl font-black text-foreground mb-1">{stat.value}</div>
                <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="rounded-lg border border-cyan-accent/20 bg-cyan-accent/[0.02] p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <CreditCard className="w-16 h-16 text-cyan-accent" />
            </div>
            <h3 className="text-sm font-black text-cyan-accent uppercase tracking-[0.3em] mb-6">Service Tier</h3>
            
            <div className="space-y-6">
              <div className="inline-flex px-6 py-2 bg-primary/20 text-primary rounded-lg font-black text-xs uppercase tracking-widest border border-whatsapp/30">
                {business.subscription?.plan || 'Standard'} Plan
              </div>
              
              <div className="space-y-2">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Status</p>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${business.subscription?.isActive ? 'bg-primary' : 'bg-gray-500'}`} />
                  <span className="text-foreground font-bold text-sm">{business.subscription?.isActive ? 'Deployment Healthy' : 'Action Required'}</span>
                </div>
              </div>

              {business.subscription?.endDate && (
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Renewal Date</p>
                  <p className="text-foreground font-mono text-sm">{new Date(business.subscription.endDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            <button className="w-full mt-10 py-2.5 bg-muted/30 border border-border rounded-lg text-[10px] font-black text-foreground uppercase tracking-widest hover:bg-muted transition-all h-10">
              Upgrade Solution
            </button>
          </div>

          <div className="bg-card rounded-lg border border-border p-10">
             <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-4">Infrastructure</h3>
             <p className="text-xs text-gray-600 font-medium leading-relaxed">
               Your business instance is hosted on a high-availability server with local redundancy enabled. Automatic backups occur every 24 hours.
             </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
