import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, Globe, Loader2, Save, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import api from '../lib/api';

interface LeadFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function LeadForm({ isOpen, onClose, onSuccess }: LeadFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    businessName: '',
    source: 'WB Leads',
    callerName: '',
  });
  const [loading, setLoading] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [customSource, setCustomSource] = useState('');

  const sources = [
    'WB Leads', 'SPA Lead', 'DM Lead', 'PPC', 'SMM',
    'Just Dial', 'Referral', 'Multi Leads', 'WB Premium', 'PPC UGC', 'Other'
  ];

  const checkDuplicate = async (phone: string) => {
    if (phone.length < 6) return;
    setCheckingDuplicate(true);
    try {
      const { data } = await api.get('/leads', { params: { search: phone } });
      const leads = data?.data || [];
      const match = leads.find((l: any) => l.phone === phone);
      setDuplicateWarning(
        match ? `Duplicate found: "${match.name}" already exists with this number (Lead #M-${match.leadSerial})` : null
      );
    } catch {
      setDuplicateWarning(null);
    } finally {
      setCheckingDuplicate(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.source === 'Other' && !customSource.trim()) {
      toast.error('Please specify the custom source');
      return;
    }
    setLoading(true);
    try {
      await api.post('/leads', {
        ...formData,
        source: formData.source === 'Other' ? customSource.trim() : formData.source
      });
      toast.success('Lead created successfully!');
      setFormData({ name: '', phone: '', businessName: '', source: 'WB Leads', callerName: '' });
      setCustomSource('');
      setDuplicateWarning(null);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create lead');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-cyber-900/80 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl glass rounded-[2.5rem] border border-white/10 shadow-2xl p-10 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
              <div>
                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">New <span className="text-whatsapp">Acquisition</span></h3>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Manual lead entry — CRM Module 1</p>
              </div>
              <button
                onClick={onClose}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-500 hover:text-white transition-all shadow-xl border border-white/5"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Client Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. John Wick"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all placeholder-gray-700 font-bold"
                    />
                  </div>
                </div>

                {/* Phone — with duplicate detection */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    Phone Number
                    {checkingDuplicate && <span className="ml-2 text-slate-600 normal-case">checking...</span>}
                  </label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        setDuplicateWarning(null);
                      }}
                      onBlur={(e) => checkDuplicate(e.target.value)}
                      placeholder="+91 00000 00000"
                      className={`w-full bg-white/5 border rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 transition-all font-mono font-bold ${
                        duplicateWarning
                          ? 'border-amber-500/50 focus:ring-amber-500/20'
                          : 'border-white/5 focus:ring-whatsapp/20'
                      }`}
                    />
                  </div>
                  {duplicateWarning && (
                    <div className="flex items-start gap-2 px-4 py-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-amber-400 text-[10px] font-black flex-1">{duplicateWarning}</p>
                      <button
                        type="button"
                        onClick={() => setDuplicateWarning(null)}
                        className="text-amber-600 hover:text-amber-400 text-xs font-bold shrink-0"
                      >
                        dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Business Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Business Name</label>
                  <div className="relative group">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                    <input
                      type="text"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      placeholder="e.g. Acme Corp Int."
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all placeholder-gray-700 font-bold"
                    />
                  </div>
                </div>

                {/* Caller Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Caller Name (Optional)</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors opacity-50" />
                    <input
                      type="text"
                      value={formData.callerName}
                      onChange={(e) => setFormData({ ...formData, callerName: e.target.value })}
                      placeholder="e.g. Secret Agent"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all placeholder-gray-700 font-bold italic"
                    />
                  </div>
                </div>
              </div>

              {/* Source Tags */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Lead Source Tag</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {sources.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFormData({ ...formData, source: s })}
                      className={`py-2 px-1 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all border ${
                        formData.source === s
                          ? 'bg-whatsapp/20 text-whatsapp border-whatsapp shadow-[0_0_15px_#25d36633]'
                          : 'bg-white/5 text-slate-600 border-white/5 hover:bg-white/10 hover:text-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {formData.source === 'Other' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 relative group"
                  >
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-whatsapp transition-colors" />
                    <input
                      type="text"
                      required
                      value={customSource}
                      onChange={(e) => setCustomSource(e.target.value)}
                      placeholder="Specify the custom lead source..."
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold text-sm"
                    />
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-4 flex space-x-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-4 text-gray-400 font-bold hover:bg-white/5 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-whatsapp text-cyber-900 py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:shadow-[0_0_25px_rgba(37,211,102,0.4)] transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>Save Lead</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
