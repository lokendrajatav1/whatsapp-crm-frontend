import { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Bell, Loader2, Phone, Search, Filter, MessageSquare, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Reminder {
  id: string;
  date: string;
  note: string;
  isDone: boolean;
  leadId: string;
  lead: {
    name: string;
    phone: string;
  };
}

export default function Reminders() {
  const navigate = useNavigate();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('PENDING');

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const { data } = await api.get('/leads/reminders/all'); 
        setReminders(data);
      } catch (err) {
        console.error('Failed to fetch reminders');
      } finally {
        setLoading(false);
      }
    };
    fetchReminders();
  }, []);

  const toggleDone = async (id: string, leadId: string, current: boolean) => {
    try {
      await api.patch(`/leads/${leadId}/reminders/${id}`, { isDone: !current });
      setReminders(reminders.map(r => r.id === id ? { ...r, isDone: !current } : r));
      toast.success(current ? 'Re-opened follow-up' : 'Completed follow-up');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const isPaymentReminder = (note: string) => {
    const keywords = ['payment', 'invoice', 'bill', 'overdue', 'receipt', 'pay', 'valuation', 'captur'];
    return keywords.some(k => note.toLowerCase().includes(k));
  };

  const filteredReminders = reminders.filter(r => {
    const matchesSearch = search === '' || 
      r.lead.name.toLowerCase().includes(search.toLowerCase()) || 
      r.lead.phone.includes(search) || 
      r.note.toLowerCase().includes(search.toLowerCase());
    
    if (statusFilter === 'PENDING') return !r.isDone && matchesSearch;
    if (statusFilter === 'COMPLETED') return r.isDone && matchesSearch;
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-8">
        <div>
          <h2 className="text-4xl font-black text-foreground tracking-tighter mb-2 uppercase">
            Active <span className="text-primary">Follow-Ups</span>
          </h2>
          <p className="text-muted-foreground font-bold tracking-widest text-[10px] uppercase">
            Never miss a closing. Track all scheduled tasks and reminders.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-card/50 p-2 rounded-2xl border border-border shadow-xl">
           {(['PENDING', 'COMPLETED', 'ALL'] as const).map(s => (
             <button
               key={s}
               onClick={() => setStatusFilter(s)}
               className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                 statusFilter === s 
                   ? 'bg-primary/20 text-primary border border-whatsapp/30 shadow-[0_0_15px_rgba(37,211,102,0.2)]' 
                   : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
               }`}
             >
               {s}
             </button>
           ))}
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-border shadow-2xl bg-background/40 p-1">
        {/* Controls */}
        <div className="p-6 border-b border-border flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="relative flex-1 max-w-md w-full">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <input 
               type="text" 
               placeholder="Search by client, phone, or notes..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="w-full bg-background border border-border rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all placeholder-slate-600"
             />
           </div>
           
           <div className="flex bg-muted/50 rounded-xl p-1 border border-border">
              <button className="px-4 py-2 text-[10px] font-black text-muted-foreground uppercase flex items-center hover:text-foreground transition-colors">
                 <Filter className="w-3 h-3 mr-2" /> Filter
              </button>
           </div>
        </div>

        {/* Table representation */}
        <div className="overflow-auto relative min-h-[400px]">
          <table className="w-full text-left border-collapse min-w-[800px]">
             <thead className="sticky top-0 z-10 bg-background/90 backdrop-blur-md">
               <tr className="border-b border-border">
                 <th className="px-6 py-5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest w-16 text-center">Status</th>
                 <th className="px-6 py-5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Date & Time</th>
                 <th className="px-6 py-5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest w-[30%]">Client Profile</th>
                 <th className="px-6 py-5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest w-[35%]">Objective / Note</th>
                 <th className="px-6 py-5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-white/5">
                <AnimatePresence>
                  {filteredReminders.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <motion.div 
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="py-24 flex flex-col items-center justify-center text-center opacity-60"
                        >
                          <div className="bg-muted/50 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                            <Bell className="w-8 h-8 text-muted-foreground" />
                          </div>
                          <p className="text-foreground font-bold text-lg mb-1">Peaceful Quiet</p>
                          <p className="text-muted-foreground text-xs font-medium">No schedule matched your criteria.</p>
                        </motion.div>
                      </td>
                    </tr>
                  ) : (
                    filteredReminders.map((reminder) => (
                      <tr 
                        key={reminder.id} 
                        className={`group hover:bg-white/[0.02] transition-colors ${reminder.isDone ? 'opacity-40 hover:opacity-100' : ''}`}
                      >
                        {/* Status Toggle */}
                        <td className="px-6 py-5 text-center">
                          <button 
                            onClick={() => toggleDone(reminder.id, reminder.leadId, reminder.isDone)}
                            className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all mx-auto ${
                              reminder.isDone 
                                ? 'bg-primary border-whatsapp shadow-[0_0_15px_#25d36633]' 
                                : 'border-slate-600 hover:border-whatsapp group-hover:bg-primary/10'
                            }`}
                          >
                            {reminder.isDone && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
                          </button>
                        </td>
                        
                        {/* Date/Time */}
                        <td className="px-6 py-5">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center border border-border text-primary group-hover:bg-primary/10 transition-colors">
                               <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                               <p className="text-sm font-bold text-foreground mb-0.5">{new Date(reminder.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                               <p className="text-[10px] text-primary font-black uppercase tracking-widest">{new Date(reminder.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                          </div>
                        </td>

                        {/* Client Info */}
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                             <p className="font-bold text-foreground text-sm mb-1">{reminder.lead.name}</p>
                             <div className="flex items-center text-[10px] font-bold text-muted-foreground tracking-wider font-mono">
                                <Phone className="w-3 h-3 mr-1.5 text-primary" />
                                {reminder.lead.phone}
                             </div>
                          </div>
                        </td>

                        {/* Note */}
                        <td className="px-6 py-5">
                           <div className="flex flex-col space-y-2">
                             <div className="bg-background/50 p-3 rounded-xl border border-border text-xs text-muted-foreground max-w-sm font-medium leading-relaxed relative">
                                "{reminder.note}"
                             </div>
                             {isPaymentReminder(reminder.note) && (
                               <div className="flex items-center space-x-1">
                                 <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 text-[8px] font-black uppercase tracking-widest border border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]">
                                   Critical Payment Follow-up
                                 </span>
                               </div>
                             )}
                           </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end space-x-2">
                             <button
                               onClick={() => navigate(`/finance/dashboard`)}
                               className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all border border-transparent hover:border-border"
                               title="View Lead Details"
                             >
                                <ExternalLink className="w-4 h-4" />
                             </button>
                             <button
                               onClick={() => navigate(`/finance/dashboard`)}
                               className="p-2 rounded-xl text-primary hover:text-primary-foreground hover:bg-primary transition-all border border-transparent hover:shadow-[0_0_15px_rgba(37,211,102,0.4)]"
                               title="Start Chat"
                             >
                                <MessageSquare className="w-4 h-4" />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))
                  )}
                </AnimatePresence>
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
