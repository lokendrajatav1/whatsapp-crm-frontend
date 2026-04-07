import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  MessageSquare, 
  Phone, 
  Loader2,
  Eye,
  CheckCircle2,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  Save,
  Globe,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { useModalStore } from '../../store/modal';
import { useAuthStore } from '../../store/auth';
import { toast } from 'sonner';

interface Lead {
  id: string;
  leadSerial: number;
  name: string;
  phone: string;
  businessName?: string;
  callerName?: string;
  status: 'NEW' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CLOSED' | 'DEAD';
  source?: string;
  createdAt: string;
  assignedToId?: string;
  assignedTo?: { email: string };
  remarks?: Array<{ id: string, content: string, createdAt: string, author?: { email: string } }>;
}

interface Agent {
  id: string;
  email: string;
  name?: string;
  role: string;
}

type StatusFilter = 'ALL' | Lead['status'];

export default function Leads() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [assigningLeadId, setAssigningLeadId] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isBulkAction, setIsBulkAction] = useState(false);
  
  const [remarkText, setRemarkText] = useState('');
  const [remarks, setRemarks] = useState<any[]>([]);
  const [isAddingRemark, setIsAddingRemark] = useState(false);
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [reminderData, setReminderData] = useState({ date: '', note: '' });

  const refreshTrigger = useModalStore(state => state.refreshTrigger);
  const openLeadModal = useModalStore(state => state.openLeadModal);

  const fetchAgents = async () => {
    if (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN' && user?.role !== 'TEAM_LEADER') return;
    try {
      const { data } = await api.get('/users/agents');
      setAgents(data.filter((a: any) => a.role === 'SALES_EXEC'));
    } catch (err) {
      console.error('Failed to fetch agents');
    }
  };

  const fetchLeads = async () => {
    try {
      const { data } = await api.get('/leads', {
        params: { search }
      });
      const leadsArray = Array.isArray(data.data) ? data.data : [];
      setLeads(leadsArray);
      setTotalLeads(data.total || leadsArray.length);
    } catch (err) {
      console.error('Failed to fetch leads');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeadRemarks = async (leadId: string) => {
    try {
      const { data } = await api.get(`/leads/${leadId}/remarks`);
      setRemarks(data);
    } catch (err) {
      console.error('Failed to fetch remarks');
    }
  };

  const handleAddRemark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkText.trim() || !viewingLead) return;
    setIsAddingRemark(true);
    try {
      const { data } = await api.post(`/leads/${viewingLead.id}/remarks`, { content: remarkText });
      setRemarks([data, ...remarks]);
      setRemarkText('');
      toast.success('Remark added');
    } catch (err) {
      toast.error('Failed to add remark');
    } finally {
      setIsAddingRemark(false);
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderData.date || !reminderData.note || !viewingLead) return;
    try {
      await api.post(`/leads/${viewingLead.id}/reminders`, reminderData);
      toast.success('Follow-up reminder set successfully');
      setReminderData({ date: '', note: '' });
      setIsAddingReminder(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to set reminder');
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchAgents();
  }, [refreshTrigger, search]);

  useEffect(() => {
    if (viewingLead) {
      fetchLeadRemarks(viewingLead.id);
    }
  }, [viewingLead]);

  const handleAssign = async (leadId: string, agentId: string | null) => {
    setAssigningLeadId(leadId);
    try {
      await api.patch(`/leads/${leadId}`, { assignedToId: agentId });
      setLeads(leads.map(l => l.id === leadId ? { ...l, assignedToId: agentId || undefined } : l));
      toast.success(agentId ? 'Lead assigned successfully' : 'Lead unassigned');
    } catch (err) {
      toast.error('Failed to assign lead');
    } finally {
      setAssigningLeadId(null);
    }
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.phone.includes(search);
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toggleSelectAll = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map(l => l.id));
    }
  };

  const toggleSelectLead = (id: string) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter(i => i !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const updateLeadStatus = async (id: string, newStatus: Lead['status']) => {
    setUpdatingStatusId(id);
    try {
       await api.patch(`/leads/${id}`, { status: newStatus });
       setLeads(leads.map(l => l.id === id ? { ...l, status: newStatus } : l));
       toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
       toast.error("Failed to update status");
    } finally {
       setUpdatingStatusId(null);
    }
  };

  const deleteLead = async (id: string) => {
     if (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
        return toast.error("Only administrators can delete leads");
     }
     if (!window.confirm("Are you sure you want to delete this lead?")) return;
     setIsDeletingId(id);
     try {
        await api.delete(`/leads/${id}`);
        setLeads(leads.filter(l => l.id !== id));
        toast.success("Lead deleted");
     } catch (err) {
        toast.error("Failed to delete lead");
     } finally {
        setIsDeletingId(null);
     }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-heading font-bold text-foreground uppercase tracking-tighter">Client <span className="text-primary">Database</span></h2>
            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-black">{totalLeads} TOTAL ENQUIRIES</span>
          </div>
          <p className="text-muted-foreground font-medium mt-0.5 text-xs">Manage your business's multi-channel lead acquisition and interaction history.</p>
        </div>
        <div className="flex items-center space-x-3">
          {selectedLeads.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' || user?.role === 'TEAM_LEADER') && (
                <div className="relative group/bulk-assign">
                  <button 
                    disabled={isBulkAction}
                    className="flex items-center space-x-2 bg-blue-500/10 text-blue-500 px-3 py-1.5 rounded-lg border border-blue-500/20 hover:bg-blue-500/20 transition-all font-bold text-[11px] uppercase tracking-wider disabled:opacity-50"
                  >
                    {isBulkAction ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Users className="w-3.5 h-3.5" />}
                    <span>Assign ({selectedLeads.length})</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <div className="absolute top-full right-0 mt-1 w-48 bg-card border border-border rounded-lg overflow-y-auto max-h-60 opacity-0 group-hover/bulk-assign:opacity-100 pointer-events-none group-hover/bulk-assign:pointer-events-auto transition-all z-[100] shadow-none p-1.5 translate-y-1 group-hover/bulk-assign:translate-y-0">
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest px-3 py-1.5 border-b border-border mb-1.5">Select Personnel</p>
                    <button 
                       onClick={async () => {
                         try {
                           setIsBulkAction(true);
                           await api.patch('/leads/bulk-assign', { ids: selectedLeads, agentId: null });
                           setSelectedLeads([]);
                           fetchLeads();
                           toast.success('Leads unassigned');
                         } catch (err) {
                           toast.error('Bulk assignment failed');
                         } finally {
                           setIsBulkAction(false);
                         }
                       }}
                       className="w-full text-left px-3.5 py-2.5 rounded-lg text-[10px] font-bold text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-all flex items-center mb-1"
                    >
                       <X className="w-3 h-3 mr-2.5" />
                       Unassign All
                    </button>
                     {agents.map(a => (
                       <button 
                          key={a.id}
                          onClick={async () => {
                             try {
                               setIsBulkAction(true);
                               await api.patch('/leads/bulk-assign', { ids: selectedLeads, agentId: a.id });
                               setSelectedLeads([]);
                               fetchLeads();
                               toast.success('Bulk assignment successful');
                             } catch (err) {
                               toast.error('Bulk assignment failed');
                             } finally {
                               setIsBulkAction(false);
                             }
                          }}
                          className="w-full text-left px-3.5 py-2.5 rounded-lg text-[10px] font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all flex items-center"
                       >
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2.5" />
                          {a.name || a.email.split('@')[0]}
                       </button>
                    ))}
                  </div>
                </div>
              )}
              {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                <button 
                  className="flex items-center space-x-2 bg-red-500/10 text-red-500 px-3 py-1.5 rounded-lg border border-red-500/20 hover:bg-red-500/20 transition-all font-bold text-[11px] uppercase tracking-wider disabled:opacity-50"
                  disabled={isBulkAction}
                  onClick={async () => {
                    if (!window.confirm(`Are you sure you want to delete ${selectedLeads.length} leads?`)) return;
                    try {
                      setIsBulkAction(true);
                      await api.delete('/leads/bulk', { data: { ids: selectedLeads } });
                      setSelectedLeads([]);
                      fetchLeads();
                      toast.success('Leads removed successfully');
                    } catch (err) {
                      toast.error('Failed to remove leads');
                    } finally {
                      setIsBulkAction(false);
                    }
                  }}
                >
                  {isBulkAction ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  <span>Remove ({selectedLeads.length})</span>
                </button>
              )}
            </motion.div>
          )}
          <button 
            onClick={openLeadModal}
            className="flex items-center justify-center space-x-2 bg-primary px-5 py-2.5 rounded-lg text-primary-foreground font-bold hover:brightness-110 transition-all active:scale-95 shrink-0 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Someone</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Find someone by name or phone..."
            className="w-full bg-muted/50 border border-border rounded-lg py-3 pl-11 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder-gray-600 shadow-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`bg-card px-5 py-3 rounded-lg flex items-center space-x-2 transition-all border text-sm ${isFilterOpen ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
          >
            <Filter className="w-4 h-4" />
            <span className="font-bold uppercase tracking-tight text-[11px]">{statusFilter === 'ALL' ? 'Filter' : statusFilter.replace('_', ' ')}</span>
            {isFilterOpen ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
          </button>
          
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-2 w-44 bg-card border border-border rounded-lg overflow-hidden z-[50] shadow-none p-1.5"
              >
                {(['ALL', 'NEW', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CLOSED', 'DEAD'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStatusFilter(s);
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-[10px] font-bold transition-all flex items-center space-x-3.5 ${statusFilter === s ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      s === 'ALL' ? 'bg-gray-500' :
                      s === 'NEW' ? 'bg-cyan-accent' :
                      s === 'IN_PROGRESS' ? 'bg-blue-400' :
                      s === 'ON_HOLD' ? 'bg-amber-400' :
                      s === 'COMPLETED' ? 'bg-emerald-400' :
                      s === 'CLOSED' ? 'bg-slate-400' :
                      'bg-red-500'
                    }`} />
                    <span>{s === 'ALL' ? 'Everyone' : s.replace('_', ' ')}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden shadow-none min-h-[400px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-muted-foreground font-medium text-xs">Getting the latest list...</p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <div className="p-3 bg-muted/50 rounded-full">
               <Users className="w-10 h-10 text-gray-600" />
            </div>
            <div className="text-center px-6">
              <p className="text-foreground font-bold text-lg">We couldn't find anyone here</p>
              <p className="text-muted-foreground text-xs mt-0.5">Try adjusting your filters or search.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-auto flex-1 relative">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-background border-b border-border">
                  <th className="px-5 py-4 w-10 text-center pl-6">
                    <input 
                      type="checkbox" 
                      className="w-3.5 h-3.5 rounded border-border bg-muted/50 text-primary focus:ring-whatsapp/20 transition-all cursor-pointer"
                      checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-5 py-4 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">The Person</th>
                  <th className="px-5 py-4 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Personnel</th>
                  <th className="px-5 py-4 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Source</th>
                  <th className="px-5 py-4 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest text-center">Stage</th>
                  <th className="px-5 py-4 text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest text-right pr-10">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className={`group transition-colors ${selectedLeads.includes(lead.id) ? 'bg-primary/5' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="px-5 py-4 text-center pl-6">
                       <input 
                        type="checkbox" 
                        className="w-3.5 h-3.5 rounded border-border bg-muted/50 text-primary focus:ring-whatsapp/20 transition-all cursor-pointer"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => toggleSelectLead(lead.id)}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-3.5">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border font-bold shadow-none text-sm relative group/avatar">
                          {lead.name[0]?.toUpperCase()}
                          <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[8px] font-black px-1 rounded-sm shadow-none opacity-0 group-hover/avatar:opacity-100 transition-opacity uppercase">
                             M-{lead.leadSerial}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                             <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{lead.name}</p>
                             <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter bg-muted/50 px-1 rounded">M-{lead.leadSerial}</span>
                          </div>
                          <div className="flex items-center space-x-2.5 mt-0.5">
                             <span className="flex items-center text-[11px] text-muted-foreground font-medium"><Phone className="w-2.5 h-2.5 mr-1 text-primary" /> {lead.phone}</span>
                             {lead.businessName && <span className="text-[10px] text-muted-foreground">• {lead.businessName}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                       {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' || user?.role === 'TEAM_LEADER') ? (
                          <div className="relative inline-block group/assign">
                             <div className="flex items-center space-x-2 bg-muted/50 px-2.5 py-1.5 rounded-lg border border-border cursor-pointer hover:bg-white/10 transition-all whitespace-nowrap">
                                {assigningLeadId === lead.id ? (
                                   <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                                ) : (
                                   <Users className="w-3 h-3 text-muted-foreground" />
                                )}
                                <span className="text-[10px] font-black text-foreground uppercase tracking-tighter">
                                   {agents.find(a => a.id === lead.assignedToId)?.name || agents.find(a => a.id === lead.assignedToId)?.email.split('@')[0] || 'Unassigned'}
                                </span>
                                <ChevronDown className="w-2.5 h-2.5 text-muted-foreground" />
                             </div>
                             <div className="absolute top-full left-0 mt-1 w-40 bg-card border border-border rounded-lg overflow-y-auto max-h-40 opacity-0 group-hover/assign:opacity-100 pointer-events-none group-hover/assign:pointer-events-auto transition-all z-[60] shadow-none p-1 translate-y-1 group-hover/assign:translate-y-0">
                                <button 
                                   onClick={() => handleAssign(lead.id, null)}
                                   className="w-full text-left px-3 py-2 rounded-lg text-[9px] font-bold text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-all"
                                >
                                   Unassign
                                </button>
                                {agents.map(a => (
                                   <button 
                                      key={a.id}
                                      onClick={() => handleAssign(lead.id, a.id)}
                                      className={`w-full text-left px-3 py-2 rounded-lg text-[9px] font-bold transition-all ${lead.assignedToId === a.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                                   >
                                      {a.name || a.email.split('@')[0]}
                                   </button>
                                ))}
                             </div>
                          </div>
                       ) : (
                          <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Protected</span>
                       )}
                    </td>
                    <td className="px-5 py-4">
                       <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-muted/50 border border-border text-[9px] font-black uppercase text-muted-foreground tracking-wider">
                          <Globe className="w-2.5 h-2.5 text-muted-foreground" />
                          <span>{lead.source || 'Direct'}</span>
                       </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="relative inline-block group/status">
                        <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter shadow-sm border cursor-pointer hover:bg-muted/50 transition-all ${
                          lead.status === 'NEW' ? 'bg-cyan-accent/10 text-cyan-accent border-cyan-accent/20' :
                          lead.status === 'IN_PROGRESS' ? 'bg-blue-400/10 text-blue-400 border-blue-400/20' :
                          lead.status === 'ON_HOLD' ? 'bg-amber-400/10 text-amber-400 border-amber-400/20' :
                          lead.status === 'COMPLETED' ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' :
                          lead.status === 'CLOSED' ? 'bg-slate-400/10 text-muted-foreground border-slate-400/20' :
                          'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}>
                            <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                            lead.status === 'NEW' ? 'bg-cyan-accent' :
                            lead.status === 'IN_PROGRESS' ? 'bg-blue-400' :
                            lead.status === 'ON_HOLD' ? 'bg-amber-400' :
                            lead.status === 'COMPLETED' ? 'bg-emerald-400' :
                            lead.status === 'CLOSED' ? 'bg-slate-400' :
                            'bg-red-500'
                          }`}></div>
                          {lead.status.replace('_', ' ')}
                          {updatingStatusId === lead.id ? (
                             <Loader2 className="w-2.5 h-2.5 ml-1.5 animate-spin text-primary" />
                          ) : (
                             <ChevronDown className="w-2.5 h-2.5 ml-1.5 opacity-50" />
                          )}
                        </div>
                        
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 w-44 bg-card border border-border rounded-lg overflow-hidden opacity-0 group-hover/status:opacity-100 pointer-events-none group-hover/status:pointer-events-auto transition-all z-[60] shadow-none p-1 translate-y-1 group-hover/status:translate-y-0">
                          {(['NEW', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CLOSED', 'DEAD'] as const).map((s) => (
                            <button
                              key={s}
                              onClick={() => updateLeadStatus(lead.id, s)}
                              className={`w-full text-left px-3.5 py-2 rounded-lg text-[9px] font-black uppercase tracking-tighter flex items-center transition-all ${lead.status === s ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full mr-2.5 ${
                                s === 'NEW' ? 'bg-cyan-accent' :
                                s === 'IN_PROGRESS' ? 'bg-blue-400' :
                                s === 'ON_HOLD' ? 'bg-amber-400' :
                                s === 'COMPLETED' ? 'bg-emerald-400' :
                                s === 'CLOSED' ? 'bg-slate-400' :
                                'bg-red-500'
                              }`}></div>
                              {s.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right pr-10">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button 
                          onClick={() => navigate(`/tl/messages/${lead.id}`)}
                          className="p-2 bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-all border border-border shadow-none active:scale-95"
                          title="Open Chat"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setViewingLead(lead)}
                          className="p-2 bg-muted/50 hover:bg-cyan-accent/10 text-muted-foreground hover:text-cyan-accent rounded-lg transition-all border border-border shadow-none active:scale-95"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                          <button 
                            onClick={() => deleteLead(lead.id)}
                            disabled={isDeletingId === lead.id}
                            className="p-2 bg-muted/50 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-lg transition-all border border-border shadow-none active:scale-95 disabled:opacity-50"
                            title="Delete Lead"
                          >
                            {isDeletingId === lead.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        )}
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
        {viewingLead && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80" 
              onClick={() => setViewingLead(null)} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-card rounded-lg border border-border shadow-none p-8 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <button 
                onClick={() => setViewingLead(null)}
                className="absolute top-6 right-6 p-2 hover:bg-muted/50 rounded-full text-muted-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center space-x-6 mb-8 border-b border-border pb-6">
                <div className="w-20 h-20 rounded-lg bg-slate-800 flex items-center justify-center text-foreground text-3xl font-black border border-border">
                  {viewingLead.name[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter">{viewingLead.name}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="flex items-center text-xs text-primary font-black bg-primary/10 px-3 py-1 rounded-full border border-whatsapp/20">
                      <Phone className="w-3 h-3 mr-2" />
                      {viewingLead.phone}
                    </span>
                    {viewingLead.callerName && (
                      <span className="text-[10px] text-muted-foreground font-bold bg-muted/50 px-3 py-1 rounded-full border border-border">
                        CALLER: {viewingLead.callerName}
                      </span>
                    )}
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                      viewingLead.status === 'NEW' ? 'bg-cyan-accent/10 text-cyan-accent border-cyan-accent/20' :
                      viewingLead.status === 'IN_PROGRESS' ? 'bg-blue-400/10 text-blue-400 border-blue-400/20' :
                      'bg-slate-500/10 text-muted-foreground border-slate-500/20'
                    }`}>
                      {viewingLead.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-muted/20 p-4 rounded-lg border border-border">
                   <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 opacity-50">Business Context</p>
                   <p className="text-foreground font-bold text-sm truncate">{viewingLead.businessName || 'General Client'}</p>
                </div>
                <div className="bg-muted/20 p-4 rounded-lg border border-border">
                   <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 opacity-50">Acquisition Source</p>
                   <p className="text-foreground font-bold text-sm">{viewingLead.source || 'Organic'}</p>
                </div>
              </div>

              {/* Remarks Section */}
              <div className="flex-1 flex flex-col space-y-4 overflow-hidden mb-6">
                <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center">
                  <span className="mr-3">Interaction Timeline</span>
                  <div className="h-px bg-muted/50 flex-1" />
                </h4>
                
                <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                   {remarks.length === 0 ? (
                     <div className="py-10 text-center">
                        <p className="text-gray-600 text-[10px] font-bold uppercase tracking-widest">No remarks recorded yet</p>
                     </div>
                   ) : (
                     remarks.map((r, idx) => (
                        <div key={r.id} className="relative pl-6 pb-4 group">
                           {idx !== remarks.length - 1 && <div className="absolute left-1.5 top-2 bottom-0 w-px bg-muted/50" />}
                           <div className="absolute left-0 top-1.5 w-3 h-3 rounded-full border-2 border-whatsapp/30 bg-background group-hover:scale-125 transition-transform" />
                           <div>
                              <p className="text-muted-foreground text-[11px] font-medium leading-relaxed">{r.content || (r as any).text}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <p className="text-[9px] text-primary font-black uppercase tracking-tighter">{r.author?.name || r.author?.email?.split('@')[0] || 'System'}</p>
                                <span className="w-1 h-1 bg-white/10 rounded-full" />
                                <p className="text-[9px] text-gray-600 font-bold uppercase">{new Date(r.createdAt).toLocaleString()}</p>
                              </div>
                           </div>
                        </div>
                     ))
                   )}
                </div>

                <form onSubmit={handleAddRemark} className="mt-auto relative">
                   <input 
                    type="text" 
                    placeholder="Log a new remark..."
                    className="w-full bg-muted/50 border border-border rounded-lg py-4 pl-5 pr-14 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder-gray-700 font-bold"
                    value={remarkText}
                    onChange={(e) => setRemarkText(e.target.value)}
                   />
                   <button 
                    type="submit"
                    disabled={isAddingRemark || !remarkText.trim()}
                    className="absolute right-2 top-2 bottom-2 aspect-square bg-primary text-primary-foreground rounded-lg flex items-center justify-center hover:brightness-110 transition-all disabled:opacity-50"
                   >
                     {isAddingRemark ? <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" /> : <Save className="w-4 h-4" />}
                   </button>
                </form>
              </div>

              <div className="flex space-x-3 pt-6 border-t border-border relative">
                {isAddingReminder ? (
                  <form onSubmit={handleAddReminder} className="absolute bottom-full left-0 right-0 mb-4 bg-card border border-primary/30 p-4 rounded-lg shadow-none z-20 animate-in slide-in-from-bottom-2">
                    <div className="flex justify-between items-center mb-4">
                       <h5 className="text-[10px] uppercase font-black text-primary tracking-widest flex items-center"><Calendar className="w-3 h-3 mr-2" /> Schedule Follow-Up</h5>
                       <button type="button" onClick={() => setIsAddingReminder(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                       <input 
                         type="datetime-local" 
                         required
                         value={reminderData.date}
                         onChange={(e) => setReminderData({ ...reminderData, date: e.target.value })}
                         className="w-full bg-background border border-border rounded-lg py-3 px-4 text-xs font-bold text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
                       />
                       <input 
                         type="text" 
                         required
                         placeholder="Reason for follow-up..."
                         value={reminderData.note}
                         onChange={(e) => setReminderData({ ...reminderData, note: e.target.value })}
                         className="w-full bg-background border border-border rounded-lg py-3 px-4 text-xs font-bold text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
                       />
                    </div>
                    <button type="submit" className="w-full bg-primary text-primary-foreground font-bold py-3 text-xs uppercase rounded-lg tracking-widest hover:brightness-110 transition-all">Submit Reminder</button>
                  </form>
                ) : null}

                <button 
                  onClick={() => setIsAddingReminder(true)}
                  className="flex-1 bg-muted/50 border border-border py-3.5 rounded-lg font-black flex items-center justify-center space-x-2.5 hover:bg-muted transition-all active:scale-95 text-[10px] uppercase tracking-widest text-muted-foreground"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Follow Up</span>
                </button>
                <button 
                  onClick={() => {
                    navigate(`/tl/messages/${viewingLead.id}`);
                    setViewingLead(null);
                  }}
                  className="flex-1 bg-muted/50 text-foreground border border-border py-3.5 rounded-lg font-black flex items-center justify-center space-x-2.5 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95 text-[10px] uppercase tracking-widest"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Start Chat</span>
                </button>
                <button 
                  onClick={() => {
                    const newStatus = viewingLead.status === 'CLOSED' ? 'NEW' : 'CLOSED';
                    updateLeadStatus(viewingLead.id, newStatus);
                    setViewingLead(null);
                  }}
                  className={`flex-1 py-3.5 rounded-lg font-black flex items-center justify-center space-x-2.5 transition-all active:scale-95 text-[10px] uppercase tracking-widest border ${
                    viewingLead.status === 'CLOSED' 
                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' 
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{viewingLead.status === 'CLOSED' ? 'Reopen Lead' : 'Mark Closed'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
