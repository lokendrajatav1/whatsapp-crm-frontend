import { useState, useEffect } from 'react';
import { generateInvoicePDF } from '../../lib/pdfGenerator';
import { 
  Plus, 
  Loader2, 
  Receipt, 
  Trash2, 
  DollarSign, 
  Calendar,
  Clock,
  TrendingUp,
  AlertCircle,
  CreditCard,
  Download,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';

interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: string;
  createdAt: string;
  project: { id: string, name: string, leadId: string, lead: { id: string, name: string } };
}

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [reminderData, setReminderData] = useState({ date: '', note: '' });
  const [formData, setFormData] = useState({
    projectId: '',
    amount: 0,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [period, setPeriod] = useState('all');

  const fetchInvoices = async () => {
    try {
      const { data } = await api.get(`/invoices?period=${period}`);
      setInvoices(data);
    } catch (err) {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data || []);
    } catch (err) {}
  };


  useEffect(() => {
    fetchInvoices();
    fetchProjects();
  }, [period]);

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderData.date || !reminderData.note || !selectedInvoice) return;
    try {
      const targetLeadId = selectedInvoice.project.lead?.id || selectedInvoice.project.leadId;
      console.log('Sending reminder for lead:', targetLeadId, 'via invoice:', selectedInvoice.id);
      if (!targetLeadId) throw new Error('Lead identification failed');
      
      await api.post(`/leads/${targetLeadId}/reminders`, reminderData);
      toast.success('Payment follow-up scheduled');
      setReminderData({ date: '', note: '' });
      setIsReminderModalOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to set reminder');
    }
  };

  const openReminderModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setReminderData({
      date: new Date().toISOString().split('T')[0],
      note: `Payment follow-up for INV-${invoice.id.split('-')[0].toUpperCase()} (₹${invoice.amount})`
    });
    setIsReminderModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.projectId || formData.amount <= 0) throw new Error('Invalid project or amount');
      await api.post('/invoices', formData);
      toast.success('Invoice generated');
      setIsModalOpen(false);
      setFormData({ projectId: '', amount: 0, dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] });
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate invoice');
    }
  };

  const markAsPaid = async (id: string) => {
     try {
        await api.patch(`/invoices/${id}`, { status: 'PAID' });
        setInvoices(invoices.map(i => i.id === id ? { ...i, status: 'PAID' } : i));
        toast.success("Payment recorded");
     } catch (err) {
        toast.error("Failed to update status");
     }
  };

  const deleteInvoice = async (id: string) => {
    if (!window.confirm('Delete this invoice? This cannot be undone.')) return;
    try {
      await api.delete(`/invoices/${id}`);
      setInvoices(invoices.filter(i => i.id !== id));
      toast.success('Invoice deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete invoice');
    }
  };

  const downloadInvoice = (invoice: Invoice) => {
    generateInvoicePDF({
      id: invoice.id,
      createdAt: invoice.createdAt,
      dueDate: invoice.dueDate,
      status: invoice.status,
      amount: invoice.amount,
      project: {
        name: invoice.project.name,
        lead: {
          name: invoice.project.lead.name
        }
      }
    });
    toast.success('Invoice PDF downloaded');
  };


  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
             <div className="p-2 bg-purple-500/10 rounded-xl">
                <Receipt className="w-6 h-6 text-purple-400" />
             </div>
             <h2 className="text-2xl font-black text-foreground uppercase tracking-tighter">Billing <span className="text-purple-400">Ledger</span></h2>
          </div>
          <p className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest ml-12">Financial reconciliation & receivable management</p>
        </div>
        <div className="flex bg-card/50 p-1.5 rounded-2xl border border-border">
             {(['today', 'week', 'month', 'all'] as const).map(p => (
               <button
                 key={p}
                 onClick={() => setPeriod(p)}
                 className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                   period === p 
                     ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                     : 'text-muted-foreground hover:text-foreground'
                 }`}
               >
                 {p}
               </button>
             ))}
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-3 bg-purple-500 px-8 py-3.5 rounded-2xl text-foreground font-black hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus className="w-5 h-5" />
          <span>New Bill</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Invoiced', value: `₹${invoices.reduce((a, b) => a + b.amount, 0).toLocaleString()}`, icon: TrendingUp, color: 'text-primary' },
            { label: 'Outstanding', value: `₹${invoices.filter(i => i.status !== 'PAID').reduce((a, b) => a + b.amount, 0).toLocaleString()}`, icon: Clock, color: 'text-amber-400' },
            { 
              label: 'Paid This Month', 
              value: `₹${invoices.filter(i => {
                const date = new Date(i.createdAt);
                const now = new Date();
                return i.status === 'PAID' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
              }).reduce((a, b) => a + b.amount, 0).toLocaleString()}`, 
              icon: CreditCard, color: 'text-purple-400' 
            },
            { label: 'Overdue items', value: invoices.filter(i => i.status === 'OVERDUE').length, icon: AlertCircle, color: 'text-red-400' }
          ].map((stat, i) => (
            <div key={i} className="glass p-6 rounded-3xl border border-border relative overflow-hidden group hover:border-border transition-all bg-background/10">
               <stat.icon className={`absolute -right-4 -bottom-4 w-20 h-20 ${stat.color} opacity-5 group-hover:scale-110 transition-transform`} />
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">{stat.label}</p>
               <h4 className="text-2xl font-black text-foreground tracking-tighter">{stat.value}</h4>
            </div>
          ))}
      </div>

      <div className="glass rounded-[2rem] border border-border overflow-hidden bg-background/20">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
             <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
             <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest">Reconciling Ledgers...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="py-20 text-center space-y-4">
             <Receipt className="w-16 h-16 text-slate-800 mx-auto" />
             <div>
                <p className="text-foreground font-black text-lg uppercase">No invoices found</p>
                <p className="text-muted-foreground text-xs font-bold">Generate bills against projects to start tracking revenue.</p>
             </div>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[400px]">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-muted/50 border-b border-border">
                      <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Reference</th>
                      <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Payer Hub</th>
                      <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-center">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Valuation</th>
                      <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                   {invoices.map(i => (
                      <tr key={i.id} className="group hover:bg-white/[0.02] transition-colors">
                         <td className="px-8 py-6">
                            <div>
                               <p className="text-[11px] text-foreground font-black uppercase tracking-widest">INV-{i.id.split('-')[0].toUpperCase()}</p>
                               <div className="flex items-center space-x-2 mt-1">
                                  <Calendar className="w-3 h-3 text-slate-600" />
                                  <p className="text-[10px] text-muted-foreground font-extrabold uppercase">Due {new Date(i.dueDate).toLocaleDateString()}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-8 py-6">
                            <div className="space-y-1">
                               <p className="text-[11px] text-foreground font-black uppercase tracking-tight line-clamp-1 max-w-[150px]">{i.project.lead.name}</p>
                               <div className="flex items-center space-x-2 opacity-60">
                                  <Briefcase className="w-3 h-3 text-purple-400" />
                                  <p className="text-[9px] text-muted-foreground font-bold">{i.project.name}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-8 py-6 text-center">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${
                               i.status === 'PAID' ? 'bg-primary/10 text-primary border-whatsapp/20' :
                               i.status === 'OVERDUE' ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_#ef444422]' :
                               'bg-amber-400/10 text-amber-500 border-amber-400/20'
                            }`}>
                               {i.status}
                            </span>
                         </td>
                         <td className="px-8 py-6">
                            <div className="flex items-baseline space-x-1">
                               <span className="text-muted-foreground text-[10px] font-bold">₹</span>
                               <p className="text-lg font-black text-foreground tracking-tighter">{i.amount.toLocaleString()}</p>
                            </div>
                         </td>
                         <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                               {i.status !== 'PAID' && (
                                  <>
                                    <button 
                                      onClick={() => markAsPaid(i.id)}
                                      className="p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary hover:text-primary-foreground transition-all border border-whatsapp/20 font-black text-[9px] uppercase tracking-tighter"
                                    >
                                       Capture Pay
                                    </button>
                                    <button 
                                      onClick={() => openReminderModal(i)}
                                      className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl hover:bg-purple-500 hover:text-foreground transition-all border border-purple-500/20 font-black text-[9px] uppercase tracking-tighter"
                                      title="Schedule Reminder"
                                    >
                                       Remind
                                    </button>
                                  </>
                               )}
                               <button 
                                 onClick={() => deleteInvoice(i.id)}
                                 className="p-2.5 bg-muted/50 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-xl transition-all border border-border shadow-xl"
                                 title="Delete Invoice"
                               >
                                  <Trash2 className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => downloadInvoice(i)}
                                 className="p-2.5 bg-muted/50 hover:bg-white/10 text-muted-foreground hover:text-foreground rounded-xl transition-all border border-border shadow-xl"
                                 title="Download Receipt"
                               >
                                  <Download className="w-4 h-4" />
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
              className="absolute inset-0 bg-background/90 backdrop-blur-md" 
              onClick={() => setIsModalOpen(false)} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl glass rounded-[2.5rem] border border-border shadow-2xl p-10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8 border-b border-border pb-6">
                <div>
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter">Fiscal <span className="text-purple-400">Emission</span></h3>
                  <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mt-1">Invoice Generation • Finance Hub</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-muted/50 hover:bg-white/10 rounded-2xl text-muted-foreground hover:text-foreground transition-all shadow-xl border border-border"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Select Active Mission</label>
                    <div className="relative group">
                       <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-purple-400 transition-colors" />
                       <select 
                         required
                         className="w-full bg-muted/50 border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400/20 transition-all font-black uppercase text-xs appearance-none"
                         value={formData.projectId}
                         onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                       >
                          <option value="">Select Project</option>
                          {projects.map(p => <option key={p.id} value={p.id}>{p.name} ({p.lead.name})</option>)}
                       </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Invoice Amount (₹)</label>
                       <div className="relative group">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-purple-400 transition-colors" />
                          <input 
                            type="number" required min="1"
                            className="w-full bg-muted/50 border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400/20 transition-all font-bold"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Due Date</label>
                       <div className="relative group">
                          <input 
                            type="date"
                            className="w-full bg-muted/50 border border-border rounded-2xl py-4 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400/20 transition-all font-bold"
                            value={formData.dueDate}
                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                          />
                       </div>
                    </div>
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-purple-500 text-foreground py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all active:scale-[0.98] mt-4"
                 >
                   Establish Bill
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isReminderModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/90 backdrop-blur-md" 
              onClick={() => setIsReminderModalOpen(false)} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md glass rounded-[2rem] border border-border p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-black text-foreground uppercase tracking-tighter mb-6">Schedule <span className="text-primary">Follow-up</span></h3>
              <form onSubmit={handleAddReminder} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Follow-up Date</label>
                  <input 
                    type="date" required
                    className="w-full bg-muted/50 border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-1 focus:ring-whatsapp/30 font-bold text-sm"
                    value={reminderData.date}
                    onChange={(e) => setReminderData({ ...reminderData, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Objective / Note</label>
                  <textarea 
                    required
                    className="w-full bg-muted/50 border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-1 focus:ring-whatsapp/30 font-medium text-xs h-24 resize-none"
                    value={reminderData.note}
                    onChange={(e) => setReminderData({ ...reminderData, note: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsReminderModalOpen(false)}
                    className="flex-1 py-3.5 rounded-xl text-muted-foreground font-bold uppercase tracking-widest text-[10px] border border-border hover:bg-muted/50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-primary text-primary-foreground py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all"
                  >
                    Set Reminder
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

function X(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" > <path d="M18 6 6 18" /> <path d="m6 6 12 12" /> </svg>
  );
}
