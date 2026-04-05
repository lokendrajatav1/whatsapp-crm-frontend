import { useState, useEffect } from 'react';
import { 
  Plus, 
  Loader2, 
  Package, 
  Trash2, 
  Pencil, 
  ArrowUpRight,
  TrendingUp,
  Tag,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';

interface Service {
  id: string;
  name: string;
  type: 'MONTHLY' | 'ONE_TIME' | 'ANNUAL';
  basePrice: number;
  description?: string;
}

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'MONTHLY',
    basePrice: 0,
    description: ''
  });

  const fetchServices = async () => {
    try {
      const { data } = await api.get('/services');
      setServices(data);
    } catch (err) {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData.basePrice <= 0) throw new Error('Price must be positive');
      
      if (editingId) {
        await api.patch(`/services/${editingId}`, formData);
        toast.success('Service updated');
      } else {
        await api.post('/services', formData);
        toast.success('Service added to catalog');
      }
      
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ name: '', type: 'MONTHLY', basePrice: 0, description: '' });
      fetchServices();
    } catch (err: any) {
      toast.error(err.message || 'Failed to process request');
    }
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setFormData({
      name: service.name,
      type: service.type,
      basePrice: service.basePrice,
      description: service.description || ''
    });
    setIsModalOpen(true);
  };

  const deleteService = async (id: string) => {
    if (!window.confirm('Remove this service from catalog?')) return;
    try {
      await api.delete(`/services/${id}`);
      setServices(services.filter(s => s.id !== id));
      toast.success('Service removed');
    } catch (err) {
      toast.error('Failed to remove service');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
             <div className="p-2 bg-whatsapp/10 rounded-xl">
                <Briefcase className="w-6 h-6 text-whatsapp" />
             </div>
             <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Service <span className="text-whatsapp">Catalog</span></h2>
          </div>
          <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest ml-12">Manage your offerings and pricing tiers</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-3 bg-whatsapp px-8 py-3.5 rounded-2xl text-cyber-900 font-black hover:shadow-[0_0_25px_rgba(37,211,102,0.4)] transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus className="w-5 h-5" />
          <span>New Offering</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Active Services', value: services.length, icon: Package, color: 'text-whatsapp' },
           { label: 'Avg Offering', value: `₹${(services.reduce((a, b) => a + b.basePrice, 0) / (services.length || 1)).toFixed(0)}`, icon: TrendingUp, color: 'text-cyan-accent' },
           { label: 'Recurring Models', value: services.filter(s => s.type === 'MONTHLY').length, icon: ArrowUpRight, color: 'text-blue-400' }
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
              <stat.icon className={`absolute -right-4 -bottom-4 w-24 h-24 ${stat.color} opacity-5 group-hover:scale-110 transition-transform`} />
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <h4 className="text-3xl font-black text-white italic tracking-tighter">{stat.value}</h4>
           </div>
         ))}
      </div>

      <div className="glass rounded-[2rem] border border-white/5 overflow-hidden bg-cyber-900/40">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
             <Loader2 className="w-10 h-10 text-whatsapp animate-spin" />
             <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Optimizing Catalog...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="py-20 text-center space-y-4">
             <Package className="w-16 h-16 text-slate-800 mx-auto" />
             <div>
                <p className="text-white font-black text-lg uppercase italic">No services found</p>
                <p className="text-slate-500 text-xs font-bold">Start by adding your first business offering.</p>
             </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Service Details</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Model</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Base Price</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {services.map((s) => (
                  <tr key={s.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-6">
                       <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-2xl bg-cyber-800 flex items-center justify-center border border-white/5 group-hover:border-whatsapp/30 transition-all">
                             <Tag className="w-5 h-5 text-whatsapp" />
                          </div>
                          <div>
                             <p className="text-white font-black uppercase italic tracking-tight">{s.name}</p>
                             <p className="text-slate-500 text-[10px] font-bold line-clamp-1 max-w-[200px]">{s.description || 'No description provided'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/10 ${
                         s.type === 'MONTHLY' ? 'bg-whatsapp/10 text-whatsapp' : 
                         s.type === 'ANNUAL' ? 'bg-cyan-accent/10 text-cyan-accent' : 
                         'bg-blue-400/10 text-blue-400'
                       }`}>
                         {s.type}
                       </span>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-baseline space-x-1">
                          <span className="text-slate-500 text-[10px] font-black">₹</span>
                          <span className="text-lg font-black text-white italic tracking-tighter">{s.basePrice.toLocaleString()}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => openEdit(s)}
                            className="p-2.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all border border-white/5"
                            title="Edit Service"
                          >
                             <Pencil className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteService(s.id)}
                            className="p-2.5 bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-xl transition-all border border-white/5"
                            title="Remove from Catalog"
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
                setFormData({ name: '', type: 'MONTHLY', basePrice: 0, description: '' });
              }} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl glass rounded-[2.5rem] border border-white/10 shadow-2xl p-10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                <div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">New <span className="text-whatsapp">Offering</span></h3>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Expansion • Catalog Management</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-500 hover:text-white transition-all shadow-xl border border-white/5"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Service Name</label>
                    <div className="relative group">
                       <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                       <input 
                         type="text" required 
                         placeholder="e.g. Premium Social Media Management"
                         className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                         value={formData.name}
                         onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                       />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Billing Model</label>
                       <select 
                         className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-black uppercase text-xs"
                         value={formData.type}
                         onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                       >
                          <option value="MONTHLY">Monthly Retainer</option>
                          <option value="ANNUAL">Annual Contract</option>
                          <option value="ONE_TIME">One-Time Project</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Base Price (₹)</label>
                       <div className="relative group">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                          <input 
                            type="number" required min="0"
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                            value={formData.basePrice}
                            onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
                          />
                       </div>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Scope / Description</label>
                    <textarea 
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-medium placeholder-gray-700 min-h-[100px] text-sm"
                      placeholder="Define the scope of this offering..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-whatsapp text-cyber-900 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:shadow-[0_0_30px_rgba(37,211,102,0.4)] transition-all active:scale-[0.98] mt-4"
                 >
                   Establish Offering
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function X(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" > <path d="M18 6 6 18" /> <path d="m6 6 12 12" /> </svg>
  );
}
