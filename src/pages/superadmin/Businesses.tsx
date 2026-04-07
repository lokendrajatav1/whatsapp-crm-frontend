import { useState, useEffect } from 'react';
import { Building2, Settings, Trash2, Database, ShieldCheck, Mail, Key, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'react-hot-toast';

interface Business {
  id: string;
  name: string;
  _count: { users: number; leads: number };
  subscription?: { plan: string; isActive: boolean };
}

export default function Businesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isModaling, setIsModaling] = useState(false);
  const [isConfigModaling, setIsConfigModaling] = useState(false);
  const [selectedBiz, setSelectedBiz] = useState<Business | null>(null);
  
  const [newBusiness, setNewBusiness] = useState({ name: '', ownerEmail: '', ownerPassword: '', plan: 'FREE' });
  const [waConfig, setWaConfig] = useState({ phoneNumberId: '', accessToken: '', webhookToken: '' });

  const fetchBusinesses = async () => {
    try {
      const { data } = await api.get('/admin/businesses');
      setBusinesses(data);
    } catch (err) {
      toast.error('Failed to load businesses');
    } finally {
      // Completed fetch
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const handleCreate = async () => {
    if (!newBusiness.name || !newBusiness.ownerEmail || !newBusiness.ownerPassword) {
      return toast.error('All fields are required');
    }
    try {
      await api.post('/admin/businesses', newBusiness);
      fetchBusinesses();
      setIsModaling(false);
      setNewBusiness({ name: '', ownerEmail: '', ownerPassword: '', plan: 'FREE' });
      toast.success('Business Onboarded Successfully');
    } catch (err) {
       toast.error('Onboarding failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you absolutely sure? This will delete ALL data for this tenant.')) return;
    try {
      await api.delete(`/admin/businesses/${id}`);
      setBusinesses(businesses.filter(b => b.id !== id));
      toast.success('Business and tenant data purged');
    } catch (err) {
       toast.error('Failed to delete business');
    }
  };

  const openConfig = (biz: Business) => {
    setSelectedBiz(biz);
    // In a real app we'd fetch current config from /admin/businesses/:id/config
    // For now we start fresh or mock
    setWaConfig({ phoneNumberId: '', accessToken: '', webhookToken: '' });
    setIsConfigModaling(true);
  };

  const handleSaveConfig = async () => {
    if (!selectedBiz) return;
    try {
      await api.post(`/admin/businesses/${selectedBiz.id}/whatsapp`, waConfig);
      toast.success(`WhatsApp Configured for ${selectedBiz.name}`);
      setIsConfigModaling(false);
    } catch (err) {
      toast.error('Failed to update config');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-6xl mx-auto">
      <div className="flex items-center justify-between border-b border-border pb-10">
        <div>
           <div className="flex items-center space-x-3 mb-2">
             <h2 className="text-4xl font-heading font-black text-foreground flex items-center uppercase tracking-tighter">
               Agency <span className="text-cyan-accent ml-2">Directory</span>
             </h2>
             <div className="px-3 py-1 bg-cyan-accent/10 rounded-full border border-cyan-accent/20">
                <span className="text-[10px] font-black text-cyan-accent uppercase tracking-widest">{businesses.length} ACTIVE TENANTS</span>
             </div>
           </div>
           <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-[0.2em] opacity-60">Global Cloud Infrastructure • Tenant Isolation Monitoring</p>
        </div>
        <button 
           onClick={() => setIsModaling(true)}
           className="flex items-center space-x-3 bg-gradient-to-r from-cyan-accent to-blue-500 px-8 py-4 rounded-3xl text-primary-foreground font-black hover:shadow-[0_0_25px_rgba(40,255,255,0.4)] transition-all active:scale-95 shadow-xl uppercase text-xs tracking-widest shrink-0"
        >
          <Building2 className="w-5 h-5" />
          <span>New Agency</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {businesses.map((biz, i) => (
          <motion.div
            key={biz.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-[40px] border border-border p-8 relative group overflow-hidden bg-white/[0.01] hover:bg-white/[0.04] transition-all hover:border-cyan-accent/30 shadow-2xl"
          >
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Building2 className="w-24 h-24" />
             </div>

             <div className="flex items-center justify-between mb-8">
               <div className={`p-4 rounded-3xl bg-cyan-accent/10 border border-cyan-accent/10 text-cyan-accent shadow-inner`}>
                  <Database className="w-6 h-6" />
               </div>
               <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${biz.subscription?.plan === 'FREE' ? 'bg-muted/50 text-muted-foreground border-border' : 'bg-primary/10 text-primary border-whatsapp/20 animate-pulse'}`}>
                  {biz.subscription?.plan || 'N/A'} Plan
               </span>
             </div>

             <h3 className="text-2xl font-black text-foreground group-hover:text-cyan-accent transition-colors truncate pr-8">{biz.name}</h3>
             <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mt-1">Tenant ID: {biz.id.split('-')[0]}</p>

             <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="p-4 bg-muted/50 rounded-3xl border border-border text-center">
                   <p className="text-xl font-black text-foreground">{biz._count.users}</p>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">Agents</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-3xl border border-border text-center">
                   <p className="text-xl font-black text-foreground">{biz._count.leads}</p>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">Leads</p>
                </div>
             </div>

             <div className="flex items-center space-x-3 mt-8">
                <button 
                  onClick={() => openConfig(biz)}
                  className="flex-1 bg-muted/50 border border-border py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest text-foreground hover:bg-white/10 transition-all flex items-center justify-center space-x-2"
                >
                   <Settings className="w-4 h-4 text-cyan-accent" />
                   <span>Configure API</span>
                </button>
                <button 
                   onClick={() => handleDelete(biz.id)}
                   className="p-4 bg-red-500/10 text-red-400 border border-red-500/10 rounded-3xl hover:bg-red-500/20 transition-all"
                >
                   <Trash2 className="w-5 h-5" />
                </button>
             </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModaling && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-background/95 backdrop-blur-xl" 
               onClick={() => setIsModaling(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-xl glass rounded-[50px] border border-border shadow-2xl p-12 space-y-10"
            >
               <div className="flex items-center space-x-4">
                  <div className="p-5 bg-gradient-to-br from-cyan-accent to-blue-500 rounded-3xl text-primary-foreground shadow-lg">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-foreground">Onboard Business</h3>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Initialize Multi-Tenant Workspace</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 gap-6">
                 <div className="space-y-2 group">
                   <div className="flex items-center justify-between ml-1">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center">
                        <Building2 className="w-3 h-3 mr-2" /> Business Identity
                      </label>
                   </div>
                   <input 
                      type="text" 
                      placeholder="Company Name (e.g. Acme Corp)"
                      className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-bold placeholder-gray-700"
                      value={newBusiness.name}
                      onChange={e => setNewBusiness({ ...newBusiness, name: e.target.value })}
                   />
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center">
                        <Mail className="w-3 h-3 mr-2" /> Owner Email
                      </label>
                       <input 
                        type="email" 
                        placeholder="admin@business.com"
                        className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-bold placeholder-gray-700"
                        value={newBusiness.ownerEmail}
                        onChange={e => setNewBusiness({ ...newBusiness, ownerEmail: e.target.value })}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center">
                        <Key className="w-3 h-3 mr-2" /> Initial Key
                      </label>
                       <input 
                        type="password" 
                        placeholder="Secret123!"
                        className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-bold placeholder-gray-700"
                        value={newBusiness.ownerPassword}
                        onChange={e => setNewBusiness({ ...newBusiness, ownerPassword: e.target.value })}
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Subscription Provisioning</label>
                    <div className="flex space-x-3">
                       {['FREE', 'BASIC', 'PRO', 'ENTERPRISE'].map(p => (
                         <button 
                           key={p}
                           onClick={() => setNewBusiness({ ...newBusiness, plan: p })}
                           className={`flex-1 py-4 rounded-2xl text-[8px] font-black border transition-all ${newBusiness.plan === p ? 'bg-cyan-accent/20 border-cyan-accent text-cyan-accent' : 'bg-muted/50 border-border text-gray-600 hover:text-muted-foreground'}`}
                         >
                           {p}
                         </button>
                       ))}
                    </div>
                 </div>
               </div>

               <div className="flex space-x-6 pt-4">
                  <button 
                     onClick={() => setIsModaling(false)}
                     className="flex-1 px-4 py-5 rounded-[25px] bg-muted/50 text-muted-foreground font-black hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest border border-border"
                  >
                    Discard
                  </button>
                  <button 
                     onClick={handleCreate}
                     className="flex-1 px-4 py-5 rounded-[25px] bg-cyan-accent text-primary-foreground font-black hover:shadow-[0_0_30px_rgba(40,255,255,0.4)] transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 shadow-xl"
                  >
                    Deploy Tenant
                  </button>
               </div>
            </motion.div>
          </div>
        )}

        {isConfigModaling && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/95 backdrop-blur-xl" 
                onClick={() => setIsConfigModaling(false)}
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="relative w-full max-w-lg glass rounded-[40px] border border-border shadow-2xl p-10 space-y-8"
             >
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-black text-foreground">WhatsApp Engine: {selectedBiz?.name}</h3>
                   <button onClick={() => setIsConfigModaling(false)} className="text-muted-foreground hover:text-foreground"><X /></button>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Phone Number ID</label>
                      <input 
                        type="text" 
                        className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:ring-2 focus:ring-cyan-accent/20 outline-none transition-all font-mono text-sm"
                        value={waConfig.phoneNumberId}
                        onChange={e => setWaConfig({ ...waConfig, phoneNumberId: e.target.value })}
                        placeholder="10928374..."
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">System Access Token</label>
                      <textarea 
                        rows={4}
                        className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:ring-2 focus:ring-cyan-accent/20 outline-none transition-all font-mono text-xs"
                        value={waConfig.accessToken}
                        onChange={e => setWaConfig({ ...waConfig, accessToken: e.target.value })}
                        placeholder="EAAB..."
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Webhook Verify Token</label>
                      <input 
                        type="text" 
                        className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:ring-2 focus:ring-cyan-accent/20 outline-none transition-all font-mono text-sm"
                        value={waConfig.webhookToken}
                        onChange={e => setWaConfig({ ...waConfig, webhookToken: e.target.value })}
                        placeholder="my_secret_verify_token"
                      />
                   </div>
                </div>

                <button 
                   onClick={handleSaveConfig}
                   className="w-full py-5 rounded-[25px] bg-primary text-primary-foreground font-black hover:shadow-[0_0_30px_rgba(37,211,102,0.3)] transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 shadow-xl flex items-center justify-center space-x-2"
                >
                   <Save className="w-5 h-5" />
                   <span>Hard-link Credentials</span>
                </button>
             </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
}
