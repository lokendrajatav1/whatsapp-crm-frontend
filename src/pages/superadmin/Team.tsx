import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Mail, Shield, ShieldAlert, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';

import { useAuthStore } from '../../store/auth';

interface User {
  id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'TEAM_LEADER' | 'SALES_EXEC' | 'ACCOUNT_MANAGER';
  createdAt: string;
}

export default function Team() {
  const user = useAuthStore(state => state.user);
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  
  const [newAgent, setNewAgent] = useState({ email: '', password: '', role: 'AGENT' as const });

  const fetchAgents = async () => {
    try {
      const { data } = await api.get('/users/agents');
      setAgents(data);
    } catch (err) {
      toast.error('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.email || !newAgent.password) {
      return toast.error('Email and password are required');
    }

    try {
      await api.post('/users/agents', newAgent);
      toast.success('Team member added successfully');
      fetchAgents();
      setIsModalOpen(false);
      setNewAgent({ email: '', password: '', role: 'AGENT' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add agent');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    try {
      await api.delete(`/users/agents/${id}`);
      setAgents(agents.filter(a => a.id !== id));
      toast.success('Access revoked');
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const filteredAgents = agents.filter(a => 
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
           <h2 className="text-3xl font-heading font-black text-foreground mb-2 flex items-center">
             <Users className="w-9 h-9 text-primary mr-3" />
             My Team
          </h2>
           <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-[0.2em]">Manage Agent Access & Permissions</p>
        </div>
        <button 
           onClick={() => setIsModalOpen(true)}
           className="flex items-center space-x-2 bg-primary px-6 py-3 rounded-2xl text-primary-foreground font-bold hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all active:scale-95 shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span>Invite Member</span>
        </button>
      </div>

      <div className="glass rounded-[40px] border border-border overflow-hidden shadow-2xl">
         <div className="p-6 border-b border-border bg-white/[0.02] flex items-center justify-between">
            <div className="relative w-72">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
               <input 
                 type="text" 
                 placeholder="Find teammate..."
                 className="w-full bg-background border border-border rounded-2xl py-2.5 pl-12 pr-4 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700" 
                 value={search}
                 onChange={e => setSearch(e.target.value)}
               />
            </div>
            <div className="flex items-center space-x-2">
               <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{filteredAgents.length} Total</span>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-white/[0.01] border-b border-border">
                     <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Teammate</th>
                     <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Permission Level</th>
                     <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/[0.02]">
                  {loading ? (
                    <tr><td colSpan={3} className="p-12 text-center text-gray-600 font-bold">Syncing directory...</td></tr>
                  ) : filteredAgents.length === 0 ? (
                    <tr><td colSpan={3} className="p-12 text-center text-gray-700 font-bold">No teammates found</td></tr>
                  ) : filteredAgents.map((a) => (
                    <motion.tr 
                      key={a.id} 
                      className="group hover:bg-white/[0.02] transition-colors"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    >
                       <td className="px-8 py-6">
                          <div className="flex items-center space-x-4">
                             <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-whatsapp/20 to-whatsapp/5 flex items-center justify-center text-primary font-black border border-whatsapp/10">
                                {a.email[0].toUpperCase()}
                             </div>
                             <div>
                                <p className="text-sm font-bold text-foreground tracking-tight">{a.email}</p>
                                <p className="text-[9px] text-gray-600 font-bold uppercase tracking-tighter">Joined {new Date(a.createdAt).toLocaleDateString()}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${a.role === 'ADMIN' ? 'bg-amber-400/10 text-amber-500 border-amber-400/20' : 'bg-primary/10 text-primary border-whatsapp/20'}`}>
                             {a.role}
                          </span>
                       </td>
                       <td className="px-8 py-6 text-right">
                          {a.role !== 'ADMIN' && (
                            <button 
                               onClick={() => handleDelete(a.id)}
                               className="p-3 text-red-500 hover:bg-red-500/10 rounded-2xl transition-all opacity-0 group-hover:opacity-100"
                            >
                               <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                       </td>
                    </motion.tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-background/95 backdrop-blur-xl" 
               onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-lg glass rounded-[50px] border border-border shadow-2xl p-12 space-y-8"
            >
               <div className="flex items-center space-x-4">
                  <div className="p-5 bg-primary/10 rounded-3xl text-primary shadow-lg">
                    <Shield className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-foreground">Add Personnel</h3>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Provision Workspace Access</p>
                  </div>
               </div>

               <form onSubmit={handleAddAgent} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center">
                       <Mail className="w-3 h-3 mr-2" /> Access Identity
                    </label>
                    <input 
                       type="email" 
                       required
                       placeholder="agent@company.com"
                       className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                       value={newAgent.email}
                       onChange={e => setNewAgent({...newAgent, email: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center">
                       <ShieldAlert className="w-3 h-3 mr-2" /> Initial Key
                    </label>
                    <input 
                       type="password" 
                       required
                       placeholder="••••••••"
                       className="w-full bg-muted/50 border border-border rounded-3xl p-5 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                       value={newAgent.password}
                       onChange={e => setNewAgent({...newAgent, password: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Permission Profile</label>
                    <div className="flex space-x-3">
                       {user?.role === 'SUPER_ADMIN' ? (
                          ['AGENT', 'ADMIN'].map(r => (
                            <button 
                               key={r}
                               type="button"
                               onClick={() => setNewAgent({...newAgent, role: r as any})}
                               className={`flex-1 py-4 rounded-2xl text-[9px] font-black border transition-all ${newAgent.role === r ? 'bg-primary text-primary-foreground border-whatsapp' : 'bg-muted/50 border-border text-gray-600 hover:text-muted-foreground'}`}
                            >
                               {r}
                            </button>
                          ))
                       ) : (
                          <div className="w-full bg-primary/10 border border-whatsapp/20 p-4 rounded-2xl flex items-center justify-between">
                             <span className="text-[10px] font-black text-primary uppercase tracking-widest">AGENT ACCESS PROVISIONED</span>
                             <Shield className="w-4 h-4 text-primary" />
                          </div>
                       )}
                    </div>
                  </div>

                  <div className="flex space-x-6 pt-4">
                     <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 px-4 py-5 rounded-[25px] bg-muted/50 text-muted-foreground font-black hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest border border-border"
                     >
                       Discard
                     </button>
                     <button 
                        type="submit"
                        className="flex-1 px-4 py-5 rounded-[25px] bg-primary text-primary-foreground font-black hover:shadow-[0_0_30px_rgba(37,211,102,0.4)] transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 shadow-xl"
                     >
                       Revoke & Grant
                     </button>
                  </div>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
