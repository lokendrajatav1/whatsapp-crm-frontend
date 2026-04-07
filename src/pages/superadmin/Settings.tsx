import { useState, useEffect } from 'react';
import { Save, Shield, HelpCircle, Loader2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

export default function Settings() {
  const [config, setConfig] = useState({
    phoneNumberId: '',
    accessToken: '',
    webhookToken: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Use backend URL from env for webhook display
  const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  const webhookUrl = `${backendUrl}/webhook/whatsapp`;

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { data } = await api.get('/settings/whatsapp');
        if (data) setConfig({
          phoneNumberId: data.phoneNumberId || '',
          accessToken: data.accessToken || '',
          webhookToken: data.webhookToken || '',
        });
      } catch (err) {
        console.error('Failed to fetch config');
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/settings/whatsapp', config);
      toast.success('Configuration saved successfully');
    } catch (err) {
      toast.error('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-heading font-bold text-foreground">Cloud API Settings</h2>
        <p className="text-muted-foreground font-medium mt-1">Configure your Meta WhatsApp Cloud API credentials to enable real-time messaging.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="glass p-8 rounded-3xl border border-border space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-1">Phone Number ID</label>
                <input 
                  type="text" 
                  value={config.phoneNumberId}
                  onChange={(e) => setConfig({ ...config, phoneNumberId: e.target.value })}
                  placeholder="e.g. 104859201485..."
                  className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 focus:border-whatsapp/30 transition-all font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-1">Access Token (Permanent)</label>
                <textarea 
                  rows={3}
                  value={config.accessToken}
                  onChange={(e) => setConfig({ ...config, accessToken: e.target.value })}
                  placeholder="EAAB..."
                  className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 focus:border-whatsapp/30 transition-all font-mono text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-1">Webhook Verify Token</label>
                  <button 
                    type="button"
                    onClick={() => {
                        const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                        setConfig({ ...config, webhookToken: token });
                    }}
                    className="text-xs text-primary font-bold hover:underline"
                  >
                    Generate Random
                  </button>
                </div>
                <input 
                  type="text" 
                  value={config.webhookToken}
                  onChange={(e) => setConfig({ ...config, webhookToken: e.target.value })}
                  className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 focus:border-whatsapp/30 transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                type="submit"
                disabled={saving}
                className="flex items-center space-x-2 bg-primary px-8 py-4 rounded-2xl text-primary-foreground font-bold hover:shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all active:scale-95 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Save className="w-5 h-5" />
                )}
                <span>Save Configuration</span>
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl border border-border space-y-4">
            <div className="flex items-center space-x-3 text-primary">
              <Shield className="w-5 h-5" />
              <h3 className="font-bold text-foreground">Security</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed font-sans">
              Your tokens are stored in the database. Ensure your admin password is strong.
            </p>
          </div>

          <div className="glass p-6 rounded-3xl border border-border space-y-4">
            <div className="flex items-center space-x-3 text-cyan-accent">
              <HelpCircle className="w-5 h-5" />
              <h3 className="font-bold text-foreground">Need Help?</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed font-sans">
              Go to the <a href="https://developers.facebook.com/" target="_blank" className="text-primary hover:underline">Meta Developer Portal</a> to find your credentials.
            </p>
          </div>
          
          <div className="glass p-6 rounded-3xl border border-border space-y-4">
             <h3 className="font-bold text-foreground text-sm">Webhook URL</h3>
             <div className="bg-background/50 p-3 rounded-xl border border-border flex items-center justify-between overflow-hidden">
                <code className="text-[10px] text-muted-foreground truncate pr-2">
                   {webhookUrl}
                </code>
                <button 
                   onClick={() => {
                     navigator.clipboard.writeText(webhookUrl);
                     toast.success('Copied!');
                   }}
                   className="text-muted-foreground hover:text-foreground flex-shrink-0"
                >
                   <Copy className="w-4 h-4" />
                </button>
             </div>
             <p className="text-[10px] text-muted-foreground">Copy this URL into your Meta Webhook configuration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
