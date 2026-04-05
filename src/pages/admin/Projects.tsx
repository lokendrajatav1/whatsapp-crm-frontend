import { useState, useEffect } from 'react';
import { 
  Plus, 
  Loader2, 
  Layers, 
  Clock,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  User,
  Briefcase,
  Pencil,
  Trash2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';

interface Project {
  id: string;
  name: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED';
  startDate: string;
  endDate?: string;
  totalValue: number;
  paidAmount: number;
  progress: number;
  lead: { id: string, name: string };
  service: { id: string, name: string };
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    leadId: '',
    serviceId: '',
    totalValue: 0,
    paidAmount: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    progress: 0,
    status: 'PENDING'
  });
  const [leads, setLeads] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  const fetchLeads = async () => {
     try {
        const { data } = await api.get('/leads');
        setLeads(data.data || []);
     } catch (err) {}
  };

  const fetchServices = async () => {
     try {
        const { data } = await api.get('/services');
        setServices(data || []);
     } catch (err) {}
  };

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (err) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchLeads();
    fetchServices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.leadId || !formData.serviceId) throw new Error('Please select client and service');
      
      if (editingId) {
        await api.patch(`/projects/${editingId}`, formData);
        toast.success('Project updated');
      } else {
        await api.post('/projects', formData);
        toast.success('Project initialized');
      }
      
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ name: '', leadId: '', serviceId: '', totalValue: 0, paidAmount: 0, startDate: new Date().toISOString().split('T')[0], endDate: '', progress: 0, status: 'PENDING' });
      fetchProjects();
    } catch (err: any) {
      const errorData = err.response?.data?.error;
      if (typeof errorData === 'object' && errorData !== null) {
        const messages = Object.entries(errorData)
          .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
          .join(' | ');
        toast.error(messages || 'Validation failed');
      } else {
        toast.error(err.response?.data?.error || err.message || 'Failed to process request');
      }
    }
  };

  const openEdit = (project: Project) => {
    setEditingId(project.id);
    setFormData({
      name: project.name,
      leadId: project.lead?.id || '',
      serviceId: project.service?.id || '',
      totalValue: project.totalValue,
      paidAmount: project.paidAmount,
      startDate: new Date(project.startDate).toISOString().split('T')[0],
      endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '',
      progress: project.progress || 0,
      status: project.status
    });
    setIsModalOpen(true);
  };

  const deleteProject = async (id: string) => {
    if (!window.confirm('Terminate this project record? This cannot be undone.')) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter(p => p.id !== id));
      toast.success('Project terminated');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to terminate project');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
             <div className="p-2 bg-blue-400/10 rounded-xl">
                <Layers className="w-6 h-6 text-blue-400" />
             </div>
             <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Active <span className="text-blue-400">Deliverables</span></h2>
          </div>
          <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest ml-12">Performance tracking & project lifecycle management</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-3 bg-blue-500 px-8 py-3.5 rounded-2xl text-white font-black hover:shadow-[0_0_25px_rgba(59,130,246,0.4)] transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus className="w-5 h-5" />
          <span>Launch Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
         {[
           { label: 'Live Projects', value: projects.filter(p => p.status === 'IN_PROGRESS').length, icon: Layers, color: 'text-blue-400' },
           { label: 'Total Value', value: `₹${projects.reduce((a, b) => a + b.totalValue, 0).toLocaleString()}`, icon: TrendingUp, color: 'text-whatsapp' },
           { label: 'Realized Revenue', value: `₹${projects.reduce((a, b) => a + b.paidAmount, 0).toLocaleString()}`, icon: DollarSign, color: 'text-emerald-400' },
           { label: 'Completion Rate', value: `${((projects.filter(p => p.status === 'COMPLETED').length / (projects.length || 1)) * 100).toFixed(0)}%`, icon: CheckCircle2, color: 'text-purple-400' },
           { label: 'Deadline Alerts', value: projects.filter(p => p.endDate && new Date(p.endDate) < new Date() && p.status !== 'COMPLETED').length, icon: Clock, color: 'text-red-400' }
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all bg-cyber-900/40">
              <stat.icon className={`absolute -right-4 -bottom-4 w-20 h-20 ${stat.color} opacity-5 group-hover:scale-110 transition-transform`} />
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <h4 className="text-2xl font-black text-white italic tracking-tighter">{stat.value}</h4>
           </div>
         ))}
      </div>

      <div className="glass rounded-[2rem] border border-white/5 overflow-hidden bg-cyber-900/20">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
             <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
             <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Synchronizing Deliverables...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-20 text-center space-y-4">
             <Layers className="w-16 h-16 text-slate-800 mx-auto" />
             <div>
                <p className="text-white font-black text-lg uppercase italic">No active projects</p>
                <p className="text-slate-500 text-xs font-bold">Launch your first delivery workflow to track progress.</p>
             </div>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[400px]">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-white/5 border-b border-white/5">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">The Mission</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Context</th>
                      <th className="px-5 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Execution</th>
                      <th className="px-5 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Stage</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Financials</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                   {projects.map(p => (
                      <tr key={p.id} className="group hover:bg-white/[0.02] transition-colors">
                         <td className="px-8 py-6">
                            <div>
                               <p className="text-white font-black uppercase italic tracking-tight">{p.name}</p>
                               <div className="flex items-center space-x-2 mt-1">
                                  <Clock className={`w-3 h-3 ${p.endDate && new Date(p.endDate) < new Date() && p.status !== 'COMPLETED' ? 'text-red-500' : 'text-slate-600'}`} />
                                  <p className={`text-[10px] font-bold uppercase ${p.endDate && new Date(p.endDate) < new Date() && p.status !== 'COMPLETED' ? 'text-red-400' : 'text-slate-500'}`}>
                                     Deadline: {p.endDate ? new Date(p.endDate).toLocaleDateString() : 'No Limit'}
                                  </p>
                               </div>
                            </div>
                         </td>
                         <td className="px-8 py-6">
                            <div className="space-y-1">
                               <div className="flex items-center space-x-2">
                                  <User className="w-3 h-3 text-blue-400" />
                                  <p className="text-[11px] text-white font-black uppercase tracking-tight">{p.lead?.name || 'Unknown Client'}</p>
                               </div>
                               <div className="flex items-center space-x-2">
                                  <Briefcase className="w-3 h-3 text-whatsapp" />
                                  <p className="text-[10px] text-slate-500 font-bold">{p.service?.name || 'Custom Service'}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-5 py-4">
                            <div className="w-40">
                               <div className="flex justify-between items-center mb-1">
                                  <div className="flex items-center space-x-2">
                                     <button 
                                       onClick={async () => {
                                          try {
                                             const currentProg = p.progress ?? 0;
                                             const newProg = Math.max(0, currentProg - 5);
                                             await api.patch(`/projects/${p.id}`, { progress: newProg });
                                             fetchProjects();
                                          } catch (err: any) {
                                             const errorData = err.response?.data?.error;
                                             if (typeof errorData === 'object' && errorData !== null) {
                                               const messages = Object.entries(errorData).map(([f, m]) => `${f}: ${(m as any).join(', ')}`).join(' | ');
                                               toast.error(messages);
                                             } else {
                                               toast.error('Quick update failed');
                                             }
                                          }
                                       }}
                                       className="w-4 h-4 rounded bg-white/5 flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-white/10 transition-all font-black text-[10px]"
                                     >-</button>
                                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Progress</p>
                                     <button 
                                       onClick={async () => {
                                          try {
                                             const currentProg = p.progress ?? 0;
                                             const newProg = Math.min(100, currentProg + 5);
                                             await api.patch(`/projects/${p.id}`, { progress: newProg });
                                             fetchProjects();
                                          } catch (err: any) {
                                             const errorData = err.response?.data?.error;
                                             if (typeof errorData === 'object' && errorData !== null) {
                                               const messages = Object.entries(errorData).map(([f, m]) => `${f}: ${(m as any).join(', ')}`).join(' | ');
                                               toast.error(messages);
                                             } else {
                                               toast.error('Quick update failed');
                                             }
                                          }
                                       }}
                                       className="w-4 h-4 rounded bg-white/5 flex items-center justify-center text-slate-500 hover:text-whatsapp hover:bg-white/10 transition-all font-black text-[10px]"
                                     >+</button>
                                  </div>
                                  <p className="text-[10px] font-black text-blue-400 italic font-heading">{p.progress}%</p>
                               </div>
                               <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                  <motion.div 
                                     initial={{ width: 0 }}
                                     animate={{ width: `${p.progress}%` }}
                                     className={`h-full ${p.progress >= 100 ? 'bg-whatsapp' : p.progress > 50 ? 'bg-cyan-400' : 'bg-blue-500'}`}
                                  />
                               </div>
                            </div>
                         </td>
                          <td className="px-5 py-4 text-center">
                             <div className="relative inline-block group/status">
                               <div className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border flex items-center space-x-1.5 cursor-pointer hover:bg-white/5 transition-all ${
                                  p.status === 'IN_PROGRESS' ? 'bg-blue-400/10 text-blue-400 border-blue-400/20' :
                                  p.status === 'COMPLETED' ? 'bg-whatsapp/10 text-whatsapp border-whatsapp/20' :
                                  p.status === 'PAUSED' ? 'bg-amber-400/10 text-amber-400 border-amber-400/20' :
                                  'bg-slate-500/10 text-slate-400 border-slate-500/20'
                               }`}>
                                  <span>{p.status.replace('_', ' ')}</span>
                                  <Clock className="w-2.5 h-2.5 opacity-50" />
                               </div>
                               <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-32 glass border border-white/10 rounded-xl overflow-hidden opacity-0 group-hover/status:opacity-100 pointer-events-none group-hover/status:pointer-events-auto transition-all z-20 shadow-2xl p-1">
                                  {(['PENDING', 'IN_PROGRESS', 'PAUSED', 'COMPLETED'] as const).map(s => (
                                     <button 
                                        key={s}
                                        onClick={async () => {
                                           try {
                                              const updateData: any = { status: s };
                                              if (s === 'COMPLETED') updateData.progress = 100;
                                              if (s === 'IN_PROGRESS' && p.progress === 0) updateData.progress = 5;
                                              
                                              await api.patch(`/projects/${p.id}`, updateData);
                                              fetchProjects();
                                              toast.success(`Status: ${s}`);
                                           } catch (err: any) {
                                              const errorData = err.response?.data?.error;
                                              if (typeof errorData === 'object' && errorData !== null) {
                                                const messages = Object.entries(errorData)
                                                  .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
                                                  .join(' | ');
                                                toast.error(messages);
                                              } else {
                                                toast.error('Update failed');
                                              }
                                           }
                                        }}
                                        className="w-full text-left px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-tighter hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                                     >
                                        {s.replace('_', ' ')}
                                     </button>
                                  ))}
                               </div>
                             </div>
                          </td>
                         <td className="px-8 py-6">
                            <div className="space-y-1">
                               <p className="text-sm font-black text-white italic tracking-tighter">₹{p.totalValue.toLocaleString()}</p>
                               <div className="h-1 w-24 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-whatsapp transition-all duration-1000" style={{ width: `${(p.paidAmount / (p.totalValue || 1)) * 100}%` }} />
                                </div>
                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Recooped: {((p.paidAmount / (p.totalValue || 1)) * 100).toFixed(0)}%</p>
                            </div>
                         </td>
                         <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                               <button 
                                 onClick={() => openEdit(p)}
                                 className="p-2.5 bg-white/5 hover:bg-blue-500/10 text-slate-400 hover:text-blue-400 rounded-xl transition-all border border-white/5"
                                 title="Edit Project"
                               >
                                  <Pencil className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => deleteProject(p.id)}
                                 className="p-2.5 bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-xl transition-all border border-white/5"
                                 title="Terminate Project"
                               >
                                  <Trash2 className="w-4 h-4" />
                               </button>
                            </div>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-cyber-900/90 backdrop-blur-md" 
              onClick={() => {
                setIsModalOpen(false);
                setEditingId(null);
                setFormData({ name: '', leadId: '', serviceId: '', totalValue: 0, paidAmount: 0, startDate: new Date().toISOString().split('T')[0], endDate: '', progress: 0, status: 'PENDING' });
              }} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl glass rounded-[2.5rem] border border-white/10 shadow-2xl p-10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                <div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Launch <span className="text-blue-400">Mission</span></h3>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Project Initialization • AM Hub</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-500 hover:text-white transition-all shadow-xl border border-white/5"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Project Name / Objective</label>
                    <div className="relative group">
                       <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                       <input 
                         type="text" required 
                         placeholder="e.g. Q4 Growth Campaign - Acme Corp"
                         className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-bold placeholder-gray-700"
                         value={formData.name}
                         onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                       />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Client (Lead)</label>
                       <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                          <select 
                            required
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-black uppercase text-[10px] appearance-none"
                            value={formData.leadId}
                            onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                          >
                             <option value="">Select a Client</option>
                             {leads.map(l => <option key={l.id} value={l.id}>{l.name} ({l.phone})</option>)}
                          </select>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Service Offering</label>
                       <div className="relative group">
                          <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                          <select 
                            required
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-black uppercase text-[10px] appearance-none"
                            value={formData.serviceId}
                            onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                          >
                             <option value="">Select Offering</option>
                             {services.map(s => <option key={s.id} value={s.id}>{s.name} - ₹{s.basePrice}</option>)}
                          </select>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Launch date</label>
                       <input 
                         type="date"
                         className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-bold"
                         value={formData.startDate}
                         onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 text-red-400">Deadline (End Date)</label>
                       <input 
                         type="date"
                         className="w-full bg-white/5 border border-red-500/20 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-red-400/20 transition-all font-bold"
                         value={formData.endDate}
                         onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                       />
                    </div>
                 </div>

                 <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex justify-between items-center">
                       <label className="text-[10px] font-black text-whatsapp uppercase tracking-widest ml-1 text-blue-400">Execution Progress: {formData.progress}%</label>
                       {formData.progress === 100 && <CheckCircle2 className="w-4 h-4 text-whatsapp" />}
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      value={formData.progress}
                      onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Negotiated Value (₹)</label>
                       <div className="relative group">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                          <input 
                            type="number" required min="0"
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-bold placeholder-gray-700"
                            value={formData.totalValue}
                            onChange={(e) => setFormData({ ...formData, totalValue: parseFloat(e.target.value) })}
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Paid Amount (₹)</label>
                        <div className="relative group">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                           <input 
                             type="number" required min="0"
                             className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-bold placeholder-gray-700"
                             value={formData.paidAmount}
                             onChange={(e) => setFormData({ ...formData, paidAmount: parseFloat(e.target.value) })}
                           />
                        </div>
                     </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Current Status</label>
                    <div className="relative group">
                       <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-blue-400 transition-colors" />
                       <select 
                         className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-black uppercase text-[10px] appearance-none"
                         value={formData.status}
                         onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                       >
                          {['PENDING', 'IN_PROGRESS', 'PAUSED', 'COMPLETED'].map(s => (
                             <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                       </select>
                    </div>
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-blue-500 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all active:scale-[0.98] mt-4"
                 >
                   Establish Mission
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
