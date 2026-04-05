import { useState, useEffect } from 'react';
import { Bot, Plus, Trash2, Power, MessageCircle, AlertCircle, ChevronRight, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { toast } from 'react-hot-toast';

interface Rule {
  id: string;
  keyword: string | null;
  response: string;
  isActive: boolean;
  type: 'KEYWORD' | 'FALLBACK';
}

export default function AutoReply() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModaling, setIsModaling] = useState(false);
  const [newRule, setNewRule] = useState<Partial<Rule>>({ type: 'KEYWORD', isActive: true });

  const fetchRules = async () => {
    try {
      const { data } = await api.get('/autoreply');
      setRules(data);
    } catch (err) {
      toast.error('Failed to load rules');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggle = async (rule: Rule) => {
    try {
      const { data } = await api.patch(`/autoreply/${rule.id}`, { isActive: !rule.isActive });
      setRules(rules.map(r => r.id === rule.id ? data : r));
      toast.success(`Rule ${!rule.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      toast.error('Failed to toggle rule');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/autoreply/${id}`);
      setRules(rules.filter(r => r.id !== id));
      toast.success('Rule deleted');
    } catch (err) {
      toast.error('Failed to delete rule');
    }
  };

  const handleSave = async () => {
    if (!newRule.response) return toast.error('Response is required');
    if (newRule.type === 'KEYWORD' && !newRule.keyword) return toast.error('Keyword is required');

    try {
      const { data } = await api.post('/autoreply', newRule);
      setRules([data, ...rules]);
      setIsModaling(false);
      setNewRule({ type: 'KEYWORD', isActive: true });
      toast.success('Automation rule created');
    } catch (err) {
      toast.error('Failed to create rule');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-heading font-black text-white mb-2 flex items-center">
             <Bot className="w-8 h-8 text-whatsapp mr-3" />
             Automation Bot
          </h2>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.2em]">Configure Instant Responses & Multi-Tenant Rules</p>
        </div>
        <button 
          onClick={() => setIsModaling(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-whatsapp to-emerald-500 px-6 py-3 rounded-2xl text-cyber-900 font-bold hover:shadow-[0_0_25px_rgba(37,211,102,0.4)] transition-all active:scale-95 shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span>New Rule</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {rules.length === 0 && !loading ? (
           <div className="glass p-20 rounded-[40px] border border-white/5 flex flex-col items-center text-center space-y-4">
              <div className="p-6 bg-white/5 rounded-3xl">
                <Bot className="w-16 h-16 text-gray-700" />
              </div>
              <div className="max-w-xs">
                <p className="text-white font-black text-xl italic mb-1">Your Bot is Resting</p>
                <p className="text-gray-500 font-medium text-sm">Create your first keyword-based automation rule to engage leads 24/7.</p>
              </div>
           </div>
        ) : (
          rules.map((rule, i) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass p-8 rounded-[32px] border transition-all group relative overflow-hidden ${rule.isActive ? 'border-white/5 bg-white/[0.02]' : 'border-red-500/10 bg-red-500/[0.01] grayscale opacity-60'}`}
            >
              <div className="flex items-start justify-between relative z-10">
                <div className="flex items-start space-x-6">
                  <div className={`p-4 rounded-2xl ${rule.type === 'KEYWORD' ? 'bg-cyan-accent/10 text-cyan-accent' : 'bg-whatsapp/10 text-whatsapp'} shadow-inner border border-white/5`}>
                     {rule.type === 'KEYWORD' ? <Hash className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                       <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{rule.type}</span>
                       <span className={`w-1.5 h-1.5 rounded-full ${rule.isActive ? 'bg-emerald-400 animate-pulse' : 'bg-gray-600'}`}></span>
                    </div>
                    <h3 className="text-xl font-black text-white italic">
                      {rule.type === 'KEYWORD' ? `Trigger: "${rule.keyword}"` : 'Fallback Trigger (Default)'}
                    </h3>
                    <p className="text-gray-400 font-medium mt-3 bg-white/5 p-4 rounded-2xl border border-white/5 italic">
                      "{rule.response}"
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                   <button 
                    onClick={() => handleToggle(rule)}
                    className={`p-3 rounded-xl border transition-all ${rule.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-400/20 hover:bg-emerald-500/20' : 'bg-white/5 text-gray-500 border-white/5 hover:bg-white/10'}`}
                    title={rule.isActive ? 'Deactivate' : 'Activate'}
                   >
                     <Power className="w-5 h-5" />
                   </button>
                   <button 
                    onClick={() => handleDelete(rule.id)}
                    className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              </div>

               {/* Background Decorative Element */}
               <div className={`absolute -right-4 -bottom-4 w-32 h-32 opacity-[0.03] rotate-12 transition-transform group-hover:scale-110 ${rule.type === 'KEYWORD' ? 'text-cyan-accent' : 'text-whatsapp'}`}>
                  {rule.type === 'KEYWORD' ? <Hash className="w-full h-full" /> : <AlertCircle className="w-full h-full" />}
               </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {isModaling && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-cyber-900/90 backdrop-blur-md" 
               onClick={() => setIsModaling(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg glass rounded-[40px] border border-white/10 shadow-2xl p-10 space-y-8"
            >
              <div>
                <h3 className="text-2xl font-black text-white mb-2">Configure Bot Rule</h3>
                <p className="text-gray-500 font-bold text-[10px] uppercase tracking-widest">Set your business automation parameters</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                   <button 
                    onClick={() => setNewRule({ ...newRule, type: 'KEYWORD' })}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center space-y-2 ${newRule.type === 'KEYWORD' ? 'bg-cyan-accent/10 border-cyan-accent text-cyan-accent' : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'}`}
                   >
                     <Hash className="w-5 h-5" />
                     <span className="text-[10px] font-black uppercase">Keyword</span>
                   </button>
                   <button 
                    onClick={() => setNewRule({ ...newRule, type: 'FALLBACK' })}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center space-y-2 ${newRule.type === 'FALLBACK' ? 'bg-whatsapp/10 border-whatsapp text-whatsapp' : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'}`}
                   >
                     <AlertCircle className="w-5 h-5" />
                     <span className="text-[10px] font-black uppercase">Fallback</span>
                   </button>
                </div>

                {newRule.type === 'KEYWORD' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Trigger Keyword</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Price, Help, Menu"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                      value={newRule.keyword || ''}
                      onChange={e => setNewRule({ ...newRule, keyword: e.target.value })}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Bot Response</label>
                  <textarea 
                    placeholder="Enter the automated message to send..."
                    rows={4}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-medium placeholder-gray-700 resize-none"
                    value={newRule.response || ''}
                    onChange={e => setNewRule({ ...newRule, response: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <button 
                  onClick={() => setIsModaling(false)}
                  className="flex-1 px-4 py-4 rounded-2xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest border border-white/5"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 px-4 py-4 rounded-2xl bg-whatsapp text-cyber-900 font-bold hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all uppercase text-[10px] tracking-widest active:scale-95"
                >
                  Save Logic
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
