import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Mail, Shield, ShieldAlert, Search, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';

import { useAuthStore } from '../../store/auth';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  totalLeads: number;
  conversionRate: number;
  totalRevenue: number;
  createdAt?: string;
}

export default function Team() {
  const user = useAuthStore(state => state.user);
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'performance' | 'permissions'>('performance');
  
  const [newAgent, setNewAgent] = useState({ email: '', password: '', role: 'SALES_EXEC' });
  const [resettingUser, setResettingUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const fetchAgents = async () => {
    try {
      const { data } = await api.get('/stats/team');
      setAgents(data || []);
    } catch (err) {
      toast.error('Failed to load team performance');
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
      setNewAgent({ email: '', password: '', role: 'SALES_EXEC' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add agent');
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await api.patch(`/users/agents/${userId}`, { role });
      toast.success('Role updated successfully');
      setAgents(agents.map(a => a.id === userId ? { ...a, role } : a));
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update role');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser || !newPassword) return;
    if (newPassword.length < 8) return toast.error('Password must be at least 8 characters');

    try {
      await api.patch(`/users/agents/${resettingUser.id}`, { password: newPassword });
      toast.success('Password updated successfully');
      setResettingUser(null);
      setNewPassword('');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update password');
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
    a.email.toLowerCase().includes(search.toLowerCase()) ||
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-6xl mx-auto p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h2 className="text-3xl font-heading font-black text-white mb-2 flex items-center">
             <Users className="w-9 h-9 text-whatsapp mr-3" />
             Team Performance
          </h2>
           <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.2em]">Audit Personnel Conversion & Revenue Contribution</p>
        </div>
        <button 
           onClick={() => setIsModalOpen(true)}
           className="flex items-center space-x-2 bg-whatsapp px-6 py-4 rounded-2xl text-cyber-900 font-black hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all active:scale-95 shadow-xl uppercase text-xs tracking-widest"
        >
          <Plus className="w-5 h-5 font-black" />
          <span>Provision Access</span>
        </button>
      </div>

      <div className="glass rounded-[40px] border border-white/5 overflow-hidden shadow-2xl">
         <div className="p-8 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
               <input 
                 type="text" 
                 placeholder="Search by name or email..."
                 className="w-full bg-cyber-900 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-xs text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700 h-12" 
                 value={search}
                 onChange={e => setSearch(e.target.value)}
               />
            </div>
            <div className="flex items-center space-x-4">
               <div className="flex bg-cyber-900 p-1 rounded-xl border border-white/5">
                  <button 
                    onClick={() => setActiveTab('performance')}
                    className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${activeTab === 'performance' ? 'text-whatsapp bg-whatsapp/10' : 'text-gray-500 hover:text-white'}`}
                  >
                    Performance
                  </button>
                  <button 
                    onClick={() => setActiveTab('permissions')}
                    className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all ${activeTab === 'permissions' ? 'text-whatsapp bg-whatsapp/10' : 'text-gray-500 hover:text-white'}`}
                  >
                    Permissions
                  </button>
               </div>
            </div>
         </div>

         <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead>
                  <tr className="bg-white/[0.01] border-b border-white/5">
                     <th className="px-8 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Personnel</th>
                     <th className="px-8 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{activeTab === 'performance' ? 'Role' : 'Access Level Control'}</th>
                     {activeTab === 'performance' && (
                       <>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-center">Conversion</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Net Revenue</th>
                       </>
                     )}
                     <th className="px-8 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/[0.02]">
                  {loading ? (
                    <tr><td colSpan={5} className="p-20 text-center text-gray-600 font-bold italic">Gathering team data...</td></tr>
                  ) : filteredAgents.length === 0 ? (
                    <tr><td colSpan={5} className="p-20 text-center text-gray-700 font-bold italic">No active personnel found</td></tr>
                  ) : filteredAgents.map((a) => (
                    <motion.tr 
                      key={a.id} 
                      className="group hover:bg-white/[0.02] transition-colors"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    >
                       <td className="px-8 py-6">
                          <div className="flex items-center space-x-5">
                             <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyber-700 to-cyber-800 flex items-center justify-center text-white font-black border border-white/5 shadow-xl relative overflow-hidden group-hover:border-whatsapp/30 transition-all">
                                {a.name ? a.name[0]?.toUpperCase() : '?'}
                                <div className="absolute inset-x-0 bottom-0 h-1 bg-whatsapp/20" />
                             </div>
                             <div>
                                <p className="text-sm font-black text-white tracking-tight leading-none mb-1 group-hover:text-whatsapp transition-colors uppercase">{a.name}</p>
                                <p className="text-[10px] text-gray-500 font-bold tracking-tight">{a.email}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          {activeTab === 'performance' ? (
                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/5 ${a.role === 'ADMIN' ? 'bg-amber-400/10 text-amber-500' : 'bg-whatsapp/10 text-whatsapp'}`}>
                               {a.role.replace('_', ' ')}
                            </span>
                          ) : (
                            <div className="flex space-x-2">
                              {['SALES_EXEC', 'TEAM_LEADER', 'ACCOUNT_MANAGER', 'FINANCE', ...(user?.role === 'SUPER_ADMIN' ? ['ADMIN'] : [])].map(r => (
                                <button 
                                  key={r}
                                  onClick={() => handleUpdateRole(a.id, r)}
                                  disabled={a.role === 'ADMIN' && user?.role !== 'SUPER_ADMIN'}
                                  className={`px-3 py-1.5 rounded-lg text-[8px] font-black border transition-all ${a.role === r ? 'bg-whatsapp text-cyber-900 border-whatsapp' : 'bg-white/5 border-white/5 text-gray-600 hover:text-gray-400'}`}
                                >
                                  {r.replace('_', ' ')}
                                </button>
                              ))}
                            </div>
                          )}
                       </td>
                       {activeTab === 'performance' && (
                         <>
                           <td className="px-8 py-6">
                              <div className="flex flex-col items-center space-y-2">
                                 <div className="flex items-center space-x-3 w-40">
                                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                       <div 
                                          className={`h-full rounded-full transition-all duration-1000 ${a.conversionRate > 20 ? 'bg-whatsapp shadow-[0_0_10px_#25d366]' : 'bg-blue-400'}`} 
                                          style={{ width: `${Math.min(100, Math.max(5, a.conversionRate))}%` }} 
                                       />
                                    </div>
                                    <span className="text-[11px] font-black text-white italic">{a.conversionRate.toFixed(1)}%</span>
                                 </div>
                                 <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">{a.totalLeads} Total Leads</p>
                              </div>
                           </td>
                           <td className="px-8 py-6 text-right">
                              <div className="flex flex-col items-end">
                                 <p className="text-lg font-black text-white tracking-tight italic">₹{a.totalRevenue.toLocaleString()}</p>
                                 <p className="text-[9px] text-whatsapp font-black uppercase tracking-tighter">Contribution</p>
                              </div>
                           </td>
                         </>
                       )}
                       <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end space-x-2">
                             <button 
                                onClick={() => setResettingUser(a)}
                                className="p-3 text-gray-500 hover:text-whatsapp bg-white/5 hover:bg-whatsapp/10 rounded-2xl transition-all border border-transparent hover:border-whatsapp/20 shadow-sm"
                                title="Reset Password"
                             >
                                <Key className="w-4 h-4" />
                             </button>
                             {a.role !== 'ADMIN' && (
                               <button 
                                  onClick={() => handleDelete(a.id)}
                                  className="p-3 text-gray-500 hover:text-red-500 bg-white/5 hover:bg-red-500/10 rounded-2xl transition-all border border-transparent hover:border-red-500/20 shadow-sm"
                                  title="Revoke Access"
                               >
                                  <Trash2 className="w-4 h-4" />
                               </button>
                             )}
                          </div>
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
               className="absolute inset-0 bg-cyber-900/95 backdrop-blur-xl" 
               onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-lg glass rounded-[50px] border border-white/10 shadow-2xl p-12 space-y-8"
            >
               <div className="flex items-center space-x-4">
                  <div className="p-5 bg-whatsapp/10 rounded-3xl text-whatsapp shadow-lg">
                    <Shield className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white italic">Add Personnel</h3>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">Provision Workspace Access</p>
                  </div>
               </div>

               <form onSubmit={handleAddAgent} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center">
                       <Mail className="w-3 h-3 mr-2" /> Access Identity
                    </label>
                    <input 
                       type="email" 
                       required
                       placeholder="agent@company.com"
                       className="w-full bg-white/5 border border-white/5 rounded-3xl p-5 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                       value={newAgent.email}
                       onChange={e => setNewAgent({...newAgent, email: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center">
                       <ShieldAlert className="w-3 h-3 mr-2" /> Initial Key
                    </label>
                    <input 
                       type="password" 
                       required
                       placeholder="••••••••"
                       className="w-full bg-white/5 border border-white/5 rounded-3xl p-5 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                       value={newAgent.password}
                       onChange={e => setNewAgent({...newAgent, password: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Permission Profile</label>
                    <div className="flex space-x-3">
                       {['SUPER_ADMIN', 'ADMIN'].includes(user?.role || '') ? (
                          ['SALES_EXEC', 'TEAM_LEADER', 'ACCOUNT_MANAGER', 'FINANCE', ...(user?.role === 'SUPER_ADMIN' ? ['ADMIN'] : [])].map(r => (
                            <button 
                               key={r}
                               type="button"
                               onClick={() => setNewAgent({...newAgent, role: r as any})}
                               className={`flex-1 py-4 rounded-2xl text-[9px] font-black border transition-all ${newAgent.role === r ? 'bg-whatsapp text-cyber-900 border-whatsapp' : 'bg-white/5 border-white/5 text-gray-600 hover:text-gray-400'}`}
                            >
                               {r.replace('_', ' ')}
                            </button>
                          ))
                       ) : (
                          <div className="w-full bg-whatsapp/10 border border-whatsapp/20 p-4 rounded-2xl flex items-center justify-between">
                             <span className="text-[10px] font-black text-whatsapp uppercase tracking-widest">LIMITED ACCESS PROVISIONED</span>
                             <Shield className="w-4 h-4 text-whatsapp" />
                          </div>
                       )}
                    </div>
                  </div>

                  <div className="flex space-x-6 pt-4">
                     <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 px-4 py-5 rounded-[25px] bg-white/5 text-gray-500 font-black hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest border border-white/5"
                     >
                       Discard
                     </button>
                     <button 
                        type="submit"
                        className="flex-1 px-4 py-5 rounded-[25px] bg-whatsapp text-cyber-900 font-black hover:shadow-[0_0_30px_rgba(37,211,102,0.4)] transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 shadow-xl"
                     >
                       Revoke & Grant
                     </button>
                  </div>
               </form>
            </motion.div>
          </div>
        )}

        {resettingUser && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-cyber-900/95 backdrop-blur-xl" 
               onClick={() => setResettingUser(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="relative w-full max-w-md glass rounded-[50px] border border-white/10 shadow-2xl p-12 space-y-8"
            >
               <div className="flex items-center space-x-4">
                  <div className="p-5 bg-whatsapp/10 rounded-3xl text-whatsapp shadow-lg">
                    <Key className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white italic">Reset Password</h3>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">{resettingUser.email}</p>
                  </div>
               </div>

               <form onSubmit={handleResetPassword} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center">
                       <ShieldAlert className="w-3 h-3 mr-2" /> New Security Key
                    </label>
                    <input 
                       type="password" 
                       required
                       minLength={8}
                       placeholder="••••••••"
                       className="w-full bg-white/5 border border-white/5 rounded-3xl p-5 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                       value={newPassword}
                       onChange={e => setNewPassword(e.target.value)}
                    />
                  </div>

                  <div className="flex space-x-6 pt-4">
                     <button 
                        type="button"
                        onClick={() => setResettingUser(null)}
                        className="flex-1 px-4 py-5 rounded-[25px] bg-white/5 text-gray-500 font-black hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest border border-white/5"
                     >
                       Cancel
                     </button>
                     <button 
                        type="submit"
                        className="flex-1 px-4 py-5 rounded-[25px] bg-whatsapp text-cyber-900 font-black hover:shadow-[0_0_30px_rgba(37,211,102,0.4)] transition-all uppercase text-[10px] tracking-[0.2em] active:scale-95 shadow-xl"
                     >
                       Update Key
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
