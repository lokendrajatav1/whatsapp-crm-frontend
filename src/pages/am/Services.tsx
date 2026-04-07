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
  Briefcase,
  X,
  ChevronDown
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
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setIsSubmitting(true);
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
    } finally {
      setIsSubmitting(false);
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
             <div className="p-2 bg-primary/10 rounded-lg">
                <Briefcase className="w-6 h-6 text-primary" />
             </div>
             <h2 className="text-2xl font-black text-foreground uppercase tracking-tighter">Service <span className="text-primary">Catalog</span></h2>
          </div>
          <p className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest ml-12">Manage your offerings and pricing tiers</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-3 bg-primary px-8 py-3.5 rounded-lg text-primary-foreground font-black transition-all active:scale-95 text-xs uppercase tracking-widest h-12"
        >
          <Plus className="w-5 h-5" />
          <span>New Offering</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Active Services', value: services.length, icon: Package, color: 'text-primary' },
           { label: 'Avg Offering', value: `₹${(services.reduce((a, b) => a + b.basePrice, 0) / (services.length || 1)).toFixed(0)}`, icon: TrendingUp, color: 'text-cyan-accent' },
           { label: 'Recurring Models', value: services.filter(s => s.type === 'MONTHLY').length, icon: ArrowUpRight, color: 'text-blue-400' }
         ].map((stat, i) => (
           <div key={i} className="bg-card p-6 rounded-lg border border-border relative overflow-hidden group hover:border-gray-500 transition-all shadow-none">
              <stat.icon className={`absolute -right-4 -bottom-4 w-24 h-24 ${stat.color} opacity-5 group-hover:scale-110 transition-transform`} />
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <h4 className="text-3xl font-black text-foreground tracking-tighter">{stat.value}</h4>
           </div>
         ))}
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
             <Loader2 className="w-10 h-10 text-primary animate-spin" />
             <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest">Optimizing Catalog...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="py-20 text-center space-y-4">
             <Package className="w-16 h-16 text-slate-800 mx-auto" />
             <div>
                <p className="text-foreground font-black text-lg uppercase">No services found</p>
                <p className="text-muted-foreground text-xs font-bold">Start by adding your first business offering.</p>
             </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Service Details</th>
                  <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Model</th>
                  <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Base Price</th>
                  <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {services.map((s) => (
                  <tr key={s.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-6">
                       <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-lg bg-muted/30 flex items-center justify-center border border-border group-hover:border-primary/30 transition-all shadow-none">
                             <Tag className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                             <p className="text-foreground font-black uppercase tracking-tight">{s.name}</p>
                             <p className="text-muted-foreground text-[10px] font-bold line-clamp-1 max-w-[200px]">{s.description || 'No description provided'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border border-border ${
                         s.type === 'MONTHLY' ? 'bg-primary/10 text-primary' : 
                         s.type === 'ANNUAL' ? 'bg-cyan-accent/10 text-cyan-accent' : 
                         'bg-blue-400/10 text-blue-400'
                       }`}>
                         {s.type}
                       </span>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-baseline space-x-1">
                          <span className="text-muted-foreground text-[10px] font-black">₹</span>
                          <span className="text-lg font-black text-foreground tracking-tighter">{s.basePrice.toLocaleString()}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => openEdit(s)}
                            className="p-2.5 bg-muted/30 hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg transition-all border border-border"
                            title="Edit Service"
                          >
                             <Pencil className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteService(s.id)}
                            className="p-2.5 bg-muted/30 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-lg transition-all border border-border"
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
              className="absolute inset-0 bg-background/80" 
              onClick={() => {
                setIsModalOpen(false);
                setEditingId(null);
                setFormData({ name: '', type: 'MONTHLY', basePrice: 0, description: '' });
              }} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card rounded-lg border border-border shadow-none p-6 md:p-10 space-y-6 scrollbar-hide"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8 border-b border-border pb-6">
                <div>
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter">New <span className="text-primary">Offering</span></h3>
                  <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">Expansion • Catalog Management</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-muted/30 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-all border border-border"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Service Name</label>
                    <div className="relative group">
                       <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-primary transition-colors" />
                       <input 
                         type="text" required 
                         placeholder="e.g. Premium Social Media Management"
                         className="w-full bg-background border border-border rounded-lg py-4 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700 h-14"
                         value={formData.name}
                         onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                       />
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Billing Model</label>
                     <div className="relative group">
                        <select 
                          className="w-full bg-background border border-border rounded-lg px-4 pr-10 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold text-xs h-14 appearance-none"
                          value={formData.type}
                          onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        >
                           <option value="MONTHLY" className="bg-background">Monthly Retainer</option>
                           <option value="ANNUAL" className="bg-background">Annual Contract</option>
                           <option value="ONE_TIME" className="bg-background">One-Time Project</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                          <ChevronDown className="w-4 h-4" />
                        </div>
                     </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Base Price (₹)</label>
                       <div className="relative group">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-primary transition-colors" />
                          <input 
                            type="number" required min="0"
                            className="w-full bg-background border border-border rounded-lg py-4 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700 h-14"
                            value={formData.basePrice}
                            onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
                          />
                       </div>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Scope / Description</label>
                    <textarea 
                      className="w-full bg-background border border-border rounded-lg py-4 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-medium placeholder-gray-700 min-h-[100px] text-sm"
                      placeholder="Define the scope of this offering..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                 </div>

                 <button 
                   type="submit"
                   disabled={isSubmitting}
                   className="w-full bg-primary text-primary-foreground py-5 rounded-lg font-black uppercase tracking-[0.2em] text-xs transition-all active:scale-[0.98] mt-4 h-14 shadow-none flex items-center justify-center space-x-3 disabled:opacity-50"
                 >
                   {isSubmitting ? (
                      <>
                         <Loader2 className="w-5 h-5 animate-spin" />
                         <span>Synchronizing Catalog...</span>
                      </>
                   ) : (
                      <span>Establish Offering</span>
                   )}
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
