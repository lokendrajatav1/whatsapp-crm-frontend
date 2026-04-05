import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  FileText,
  TrendingUp,
  Search,
  Filter,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MoreVertical,
  Loader2,
  Receipt,
  AlertTriangle,
} from 'lucide-react';
import api from '../../lib/api';
import { toast } from 'sonner';

const FinancePanel: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [invoicesRes, statsRes] = await Promise.all([
          api.get('/invoices'),
          api.get(`/stats?period=${period}`),
        ]);
        setInvoices(invoicesRes.data || []);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Failed to fetch finance data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period]);

  const handleMarkPaid = async (id: string) => {
    try {
      await api.patch(`/invoices/${id}`, { status: 'PAID' });
      setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
      toast.success('Invoice marked as paid');
    } catch {
      toast.error('Failed to update invoice');
    }
  };

  const filtered = invoices.filter(inv => {
    const matchSearch = !search ||
      inv.title?.toLowerCase().includes(search.toLowerCase()) ||
      inv.lead?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const paidTotal = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + (i.amount || 0), 0);
  const pendingTotal = invoices.filter(i => i.status === 'PENDING').reduce((s, i) => s + (i.amount || 0), 0);
  const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-whatsapp animate-spin" />
      </div>
    );
  }

  const statusColor = (s: string) => {
    if (s === 'PAID') return 'bg-whatsapp/10 text-whatsapp border-whatsapp/20';
    if (s === 'PENDING') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    if (s === 'OVERDUE') return 'bg-red-500/10 text-red-500 border-red-500/20';
    return 'bg-slate-800 text-slate-400 border-white/5';
  };

  return (
    <div className="space-y-8 p-4 bg-cyber-900 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center shadow-[0_0_30px_#7c3aed44]">
            <Receipt className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-1 uppercase italic">
              Finance <span className="text-whatsapp">&amp; Billing</span>
            </h1>
            <p className="text-slate-500 font-bold tracking-widest text-[10px] uppercase">Revenue Hub — Live Invoice Data</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex bg-cyber-800/50 p-1.5 rounded-2xl border border-white/5 shadow-inner">
             {(['today', 'week', 'month', 'all'] as const).map(p => (
               <button
                 key={p}
                 onClick={() => setPeriod(p)}
                 className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                   period === p 
                     ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.2)]' 
                     : 'text-slate-500 hover:text-white hover:bg-white/5 border border-transparent'
                 }`}
               >
                 {p}
               </button>
             ))}
          </div>
          <button className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-xl transition-all border border-white/5 flex items-center gap-2 text-[10px] uppercase tracking-widest shadow-xl">
             <FileText className="w-4 h-4 text-purple-400" />
             Statement
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-whatsapp/20 to-cyber-800 p-6 rounded-3xl border border-whatsapp/20 shadow-xl overflow-hidden relative group">
          <TrendingUp className="absolute top-4 right-4 w-12 h-12 text-whatsapp/20 group-hover:scale-110 transition-transform" />
          <p className="text-whatsapp font-black text-[10px] mb-3 uppercase tracking-widest">Total Collected</p>
          <p className="text-4xl font-black text-white mb-3">
            ₹{paidTotal.toLocaleString('en-IN')}
          </p>
          <div className="flex items-center gap-2 text-whatsapp text-sm font-bold">
            <ArrowUpRight className="w-4 h-4" />
            {invoices.filter(i => i.status === 'PAID').length} invoices paid
          </div>
        </div>

        <div className="bg-cyber-800/50 p-6 rounded-3xl border border-white/5 shadow-xl relative group overflow-hidden">
          <Clock className="absolute top-4 right-4 w-12 h-12 text-orange-500/10 group-hover:scale-110 transition-transform" />
          <p className="text-slate-400 font-black text-[10px] mb-3 uppercase tracking-widest">Outstanding</p>
          <p className="text-4xl font-black text-white mb-3">
            ₹{pendingTotal.toLocaleString('en-IN')}
          </p>
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold">
            <ArrowDownRight className="w-4 h-4" />
            {invoices.filter(i => i.status === 'PENDING').length} pending invoices
          </div>
        </div>

        <div className="bg-cyber-800/50 p-6 rounded-3xl border border-white/5 shadow-xl relative group overflow-hidden">
          <AlertTriangle className="absolute top-4 right-4 w-12 h-12 text-red-500/10 group-hover:scale-110 transition-transform" />
          <p className="text-slate-400 font-black text-[10px] mb-3 uppercase tracking-widest">Overdue</p>
          <p className="text-4xl font-black text-white mb-3">{overdueCount}</p>
          <div className="flex items-center gap-2 text-red-500 text-sm font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {invoices.length} total invoices
          </div>
        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-cyber-800/50 rounded-3xl border border-white/5 p-8 backdrop-blur-sm shadow-2xl">
        {/* Table Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoices or clients..."
              className="bg-cyber-900/50 border border-white/5 rounded-xl py-3 pl-11 pr-4 w-full text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/30 transition-all text-sm"
            />
          </div>
          <div className="flex gap-2">
            {(['ALL', 'PENDING', 'PAID', 'OVERDUE'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                  statusFilter === s
                    ? 'bg-whatsapp/20 text-whatsapp border-whatsapp/30'
                    : 'bg-slate-800 text-slate-500 border-white/5 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                <th className="pb-4 px-4">Invoice #</th>
                <th className="pb-4 px-4">Title / Client</th>
                <th className="pb-4 px-4 text-right">Amount (₹)</th>
                <th className="pb-4 px-4">Due Date</th>
                <th className="pb-4 px-4">Status</th>
                <th className="pb-4 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-40">
                      <Receipt className="w-10 h-10 text-slate-500" />
                      <p className="text-slate-400 font-bold text-sm">No invoices found</p>
                      <p className="text-slate-600 text-xs">Create invoices from the Invoices page</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map((inv) => (
                <tr key={inv.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="py-5 px-4 font-black text-slate-300 font-mono text-sm">
                    #{inv.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="py-5 px-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-white leading-tight">{inv.title || 'Invoice'}</span>
                      <span className="text-xs text-slate-500 mt-0.5">
                        {inv.lead?.name || inv.project?.title || 'Direct'}
                      </span>
                    </div>
                  </td>
                  <td className="py-5 px-4 font-black text-right text-white">
                    ₹{(inv.amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-5 px-4 text-sm text-slate-400">
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="py-5 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${statusColor(inv.status)}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-5 px-4 text-right">
                    {inv.status !== 'PAID' && (
                      <button
                        onClick={() => handleMarkPaid(inv.id)}
                        className="text-[10px] font-black uppercase text-whatsapp bg-whatsapp/10 hover:bg-whatsapp/20 px-3 py-1.5 rounded-lg border border-whatsapp/20 transition-all"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-slate-600 text-[10px] font-black uppercase tracking-widest">
          <span>Showing {filtered.length} of {invoices.length} invoices</span>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-whatsapp font-bold">Total: ₹{invoices.reduce((s, i) => s + (i.amount || 0), 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancePanel;
