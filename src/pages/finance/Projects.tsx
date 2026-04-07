import { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  Loader2, 
  X, 
  Save,
  CreditCard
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
  lead: { id: string, name: string, businessName?: string };
  service: { id: string, name: string };
  _count: { invoices: number };
}

export default function FinanceProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'UNPAID' | 'PARTIAL' | 'PAID'>('ALL');
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || paymentAmount <= 0) return;
    
    setIsSubmitting(true);
    try {
      const newPaidAmount = selectedProject.paidAmount + paymentAmount;
      await api.patch(`/projects/${selectedProject.id}`, { paidAmount: newPaidAmount });
      toast.success(`Payment of ₹${paymentAmount.toLocaleString()} recorded for ${selectedProject.name}`);
      setSelectedProject(null);
      setPaymentAmount(0);
      fetchProjects();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to record payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                         p.lead.name.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'UNPAID') return matchesSearch && p.paidAmount === 0;
    if (filter === 'PARTIAL') return matchesSearch && p.paidAmount > 0 && p.paidAmount < p.totalValue;
    if (filter === 'PAID') return matchesSearch && p.paidAmount >= p.totalValue;
    return matchesSearch;
  });

  const totalReceivable = projects.reduce((a, b) => a + b.totalValue, 0);
  const totalCollected = projects.reduce((a, b) => a + b.paidAmount, 0);
  const pendingCollection = totalReceivable - totalCollected;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground uppercase tracking-tighter">Project <span className="text-primary">Billing</span></h2>
          <p className="text-muted-foreground font-medium mt-0.5 text-xs">Cross-reference project execution with payment status.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Total Volume', value: `₹${totalReceivable.toLocaleString()}`, icon: TrendingUp, color: 'text-blue-400' },
           { label: 'Total Collected', value: `₹${totalCollected.toLocaleString()}`, icon: CheckCircle2, color: 'text-primary' },
           { label: 'Remaining Balance', value: `₹${pendingCollection.toLocaleString()}`, icon: DollarSign, color: 'text-red-400' },
           { label: 'Collection Rate', value: `${((totalCollected / (totalReceivable || 1)) * 100).toFixed(1)}%`, icon: CreditCard, color: 'text-purple-400' }
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-3xl border border-border relative overflow-hidden group hover:border-border transition-all bg-background/40">
              <stat.icon className={`absolute -right-4 -bottom-4 w-20 h-20 ${stat.color} opacity-5 group-hover:scale-110 transition-transform`} />
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <div className="flex items-baseline space-x-2">
                 <p className="text-2xl font-black text-foreground tracking-tighter">{stat.value}</p>
              </div>
           </div>
         ))}
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search projects or clients..."
            className="w-full bg-muted/50 border border-border rounded-xl py-3 pl-11 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-medium placeholder-gray-600 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex bg-muted/50 p-1 rounded-xl border border-border">
           {(['ALL', 'UNPAID', 'PARTIAL', 'PAID'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${filter === f ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:text-foreground'}`}
              >
                 {f}
              </button>
           ))}
        </div>
      </div>

      <div className="glass rounded-2xl border border-border overflow-hidden bg-background/40 min-h-[400px]">
        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="h-[400px] flex flex-col items-center justify-center text-center p-6">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
               <Briefcase className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-foreground font-bold">No projects found</p>
            <p className="text-muted-foreground text-xs mt-1">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/20 border-b border-border">
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Ref</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Client & Mission</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Execution</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Payment Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProjects.map((p) => {
                  const payPercent = Math.min(((p.paidAmount / (p.totalValue || 1)) * 100), 100);
                  
                  return (
                    <tr key={p.id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-5 text-center">
                         <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-muted/50 border border-border text-[10px] font-black text-muted-foreground group-hover:text-primary transition-colors">
                            {p.name.substring(0, 2).toUpperCase()}
                         </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors">{p.name}</p>
                          <div className="flex items-center space-x-2 mt-0.5">
                             <p className="text-[10px] text-muted-foreground font-bold uppercase">{p.lead.name}</p>
                             <span className="text-[8px] text-slate-700">•</span>
                             <p className="text-[10px] text-muted-foreground font-bold uppercase">{p.service.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                         <div className="w-32 mx-auto">
                            <div className="flex justify-between items-center mb-1">
                               <span className="text-[8px] font-black text-slate-600 uppercase">Progress</span>
                               <span className="text-[8px] font-black text-blue-400">{p.progress || 0}%</span>
                            </div>
                            <div className="w-full h-1 bg-muted/50 rounded-full overflow-hidden">
                               <div className={`h-full ${p.progress >= 100 ? 'bg-primary' : 'bg-blue-500'}`} style={{ width: `${p.progress || 0}%` }} />
                            </div>
                         </div>
                      </td>
                      <td className="px-6 py-5">
                         <div className="text-right">
                            <p className="text-xs font-black text-foreground">₹{p.paidAmount.toLocaleString()} / <span className="text-muted-foreground">₹{p.totalValue.toLocaleString()}</span></p>
                            <div className="w-32 h-1 bg-muted/50 rounded-full mt-1.5 ml-auto overflow-hidden">
                               <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${payPercent}%` }}
                                 className={`h-full ${payPercent >= 100 ? 'bg-primary' : payPercent > 0 ? 'bg-blue-400' : 'bg-red-500'}`}
                               />
                            </div>
                         </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <button 
                          onClick={() => {
                            setSelectedProject(p);
                            setPaymentAmount(0);
                          }}
                          disabled={p.paidAmount >= p.totalValue}
                          className={`p-2 rounded-lg transition-all ${
                            p.paidAmount >= p.totalValue 
                              ? 'bg-muted/50 text-slate-700 cursor-not-allowed' 
                              : 'bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-whatsapp/20'
                          }`}
                          title="Record Payment"
                        >
                          <DollarSign className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/90 backdrop-blur-md" 
              onClick={() => setSelectedProject(null)} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md glass rounded-[2rem] border border-border shadow-2xl p-8"
            >
               <div className="flex justify-between items-center mb-6">
                  <div>
                     <h3 className="text-lg font-black text-foreground uppercase tracking-tighter">Record Payment</h3>
                     <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{selectedProject.name}</p>
                  </div>
                  <button onClick={() => setSelectedProject(null)} className="p-2 hover:bg-muted/50 rounded-full text-muted-foreground"><X className="w-5 h-5" /></button>
               </div>

               <div className="space-y-6">
                  <div className="bg-primary/5 rounded-2xl p-4 border border-whatsapp/10">
                     <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-muted-foreground uppercase">Remaining Balance</span>
                        <span className="text-sm font-black text-primary">₹{(selectedProject.totalValue - selectedProject.paidAmount).toLocaleString()}</span>
                     </div>
                     <div className="w-full h-1.5 bg-black/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${(selectedProject.paidAmount / selectedProject.totalValue) * 100}%` }} 
                        />
                     </div>
                  </div>

                  <form onSubmit={handleRecordPayment} className="space-y-4">
                     <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Payment Amount (₹)</label>
                        <div className="relative group">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-primary transition-colors" />
                           <input 
                              type="number"
                              required
                              min="1"
                              max={selectedProject.totalValue - selectedProject.paidAmount}
                              className="w-full bg-muted/50 border border-border rounded-xl py-4 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/30 transition-all font-bold placeholder-gray-700"
                              placeholder="0.00"
                              value={paymentAmount || ''}
                              onChange={(e) => setPaymentAmount(parseFloat(e.target.value))}
                           />
                        </div>
                     </div>

                     <button 
                        type="submit"
                        disabled={isSubmitting || paymentAmount <= 0}
                        className="w-full bg-primary text-primary-foreground font-black py-4 rounded-xl flex items-center justify-center space-x-2.5 hover:shadow-[0_0_20px_rgba(37,211,102,0.4)] transition-all disabled:opacity-50 text-sm uppercase tracking-tighter"
                     >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                           <>
                              <Save className="w-5 h-5" />
                              <span>Confirm Payment</span>
                           </>
                        )}
                     </button>
                  </form>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
