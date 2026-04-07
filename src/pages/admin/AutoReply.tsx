import { useState, useEffect } from 'react';
import { Bot, Plus, Trash2, Power, AlertCircle, Hash } from 'lucide-react';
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
          <h2 className="text-3xl font-heading font-black text-foreground mb-2 flex items-center">
             <Bot className="w-8 h-8 text-primary mr-3" />
             Automation Bot
          </h2>
          <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-[0.2em]">Configure Instant Responses & Multi-Tenant Rules</p>
        </div>
        <button 
          onClick={() => setIsModaling(true)}
          className="flex items-center space-x-2 bg-primary px-6 py-3 rounded-lg text-primary-foreground font-bold transition-all active:scale-95 shadow-none h-12"
        >
          <Plus className="w-5 h-5" />
          <span>New Rule</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {rules.length === 0 && !loading ? (
           <div className="bg-card p-20 rounded-lg border border-border flex flex-col items-center text-center space-y-4 shadow-none">
              <div className="p-6 bg-muted/50 rounded-lg">
                <Bot className="w-16 h-16 text-gray-700" />
              </div>
              <div className="max-w-xs">
                <p className="text-foreground font-black text-xl mb-1">Your Bot is Resting</p>
                <p className="text-muted-foreground font-medium text-sm">Create your first keyword-based automation rule to engage leads 24/7.</p>
              </div>
           </div>
        ) : (
          rules.map((rule, i) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-card p-8 rounded-lg border transition-all group relative overflow-hidden shadow-none ${rule.isActive ? 'border-border' : 'border-red-500/10 bg-red-500/[0.01] grayscale opacity-60'}`}
            >
              <div className="flex items-start justify-between relative z-10">
                <div className="flex items-start space-x-6">
                  <div className={`p-4 rounded-lg ${rule.type === 'KEYWORD' ? 'bg-cyan-accent/10 text-cyan-accent' : 'bg-primary/10 text-primary'} border border-border`}>
                     {rule.type === 'KEYWORD' ? <Hash className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                       <span className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">{rule.type}</span>
                       <span className={`w-1.5 h-1.5 rounded-full ${rule.isActive ? 'bg-emerald-400 animate-pulse' : 'bg-gray-600'}`}></span>
                    </div>
                    <h3 className="text-xl font-black text-foreground">
                      {rule.type === 'KEYWORD' ? `Trigger: "${rule.keyword}"` : 'Fallback Trigger (Default)'}
                    </h3>
                    <p className="text-muted-foreground font-medium mt-3 bg-muted/30 p-4 rounded-lg border border-border text-sm">
                      "{rule.response}"
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                   <button 
                    onClick={() => handleToggle(rule)}
                    className={`p-3 rounded-lg border transition-all ${rule.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-400/20 hover:bg-emerald-500/20' : 'bg-muted/30 text-muted-foreground border-border hover:bg-muted/80'}`}
                    title={rule.isActive ? 'Deactivate' : 'Activate'}
                   >
                     <Power className="w-5 h-5" />
                   </button>
                   <button 
                    onClick={() => handleDelete(rule.id)}
                    className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              </div>

               {/* Background Decorative Element */}
               <div className={`absolute -right-4 -bottom-4 w-32 h-32 opacity-[0.02] transition-transform group-hover:scale-110 ${rule.type === 'KEYWORD' ? 'text-cyan-accent' : 'text-primary'}`}>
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
               className="absolute inset-0 bg-background" 
               onClick={() => setIsModaling(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-card rounded-lg border border-border shadow-none p-10 space-y-8"
            >
              <div>
                <h3 className="text-2xl font-black text-foreground mb-2">Configure Bot Rule</h3>
                <p className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest">Set your business automation parameters</p>
              </div>

              <div className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                   <button 
                    onClick={() => setNewRule({ ...newRule, type: 'KEYWORD' })}
                    className={`p-4 rounded-lg border transition-all flex flex-col items-center space-y-2 ${newRule.type === 'KEYWORD' ? 'bg-cyan-accent/10 border-cyan-accent text-cyan-accent' : 'bg-muted/30 border-border text-muted-foreground hover:bg-muted/80'}`}
                   >
                     <Hash className="w-5 h-5" />
                     <span className="text-[10px] font-black uppercase">Keyword</span>
                   </button>
                   <button 
                    onClick={() => setNewRule({ ...newRule, type: 'FALLBACK' })}
                    className={`p-4 rounded-lg border transition-all flex flex-col items-center space-y-2 ${newRule.type === 'FALLBACK' ? 'bg-primary/10 border-primary text-primary' : 'bg-muted/30 border-border text-muted-foreground hover:bg-muted/80'}`}
                   >
                     <AlertCircle className="w-5 h-5" />
                     <span className="text-[10px] font-black uppercase">Fallback</span>
                   </button>
                </div>

                {newRule.type === 'KEYWORD' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Trigger Keyword</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Price, Help, Menu"
                      className="w-full bg-muted/30 border border-border rounded-lg p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold placeholder-gray-700 h-12"
                      value={newRule.keyword || ''}
                      onChange={e => setNewRule({ ...newRule, keyword: e.target.value })}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Bot Response</label>
                  <textarea 
                    placeholder="Enter the automated message to send..."
                    rows={4}
                    className="w-full bg-muted/30 border border-border rounded-lg p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder-gray-700 resize-none"
                    value={newRule.response || ''}
                    onChange={e => setNewRule({ ...newRule, response: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <button 
                  onClick={() => setIsModaling(false)}
                  className="flex-1 px-4 py-4 rounded-lg bg-muted/50 text-foreground font-bold hover:bg-muted transition-all uppercase text-[10px] tracking-widest border border-border h-12"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 px-4 py-4 rounded-lg bg-primary text-primary-foreground font-bold transition-all uppercase text-[10px] tracking-widest active:scale-95 h-12 shadow-none"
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
