import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Briefcase, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    businessName: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { user, isAuthenticated, setAuth } = useAuthStore();
  
  useEffect(() => {
    if (isAuthenticated && user) {
       const role = user.role;
       if (role === 'SUPER_ADMIN') {
         navigate('/superadmin/dashboard', { replace: true });
       } else if (role === 'ADMIN') {
         navigate('/admin/dashboard', { replace: true });
       } else if (role === 'TEAM_LEADER') {
         navigate('/tl/dashboard', { replace: true });
       } else if (role === 'SALES_EXEC') {
         navigate('/sales/dashboard', { replace: true });
       } else if (role === 'ACCOUNT_MANAGER') {
         navigate('/am/dashboard', { replace: true });
       } else if (role === 'FINANCE') {
         navigate('/finance/dashboard', { replace: true });
       }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/register', formData);
      setAuth(data.user, data.token);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-cyber-900 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-cyan-accent/10 rounded-full blur-[100px] -z-10 animate-pulse delay-1000"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-whatsapp/5 rounded-full blur-[100px] -z-10 animate-pulse"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg glass p-10 rounded-3xl border border-white/10"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-heading font-bold text-white mb-2">Join the Future</h2>
          <p className="text-gray-400">Scale your WhatsApp operations efficiently.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl text-sm mb-6 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium text-gray-300 ml-1">Business Name</label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="text" 
                required
                value={formData.businessName}
                onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                placeholder="Loom Inc." 
                className="w-full bg-cyber-900/50 border border-white/5 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-sans" 
              />
            </div>
          </div>

          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium text-gray-300 ml-1">Work Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="email" 
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="john@loom.com" 
                className="w-full bg-cyber-900/50 border border-white/5 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-sans" 
              />
            </div>
          </div>

          <div className="space-y-2 col-span-2">
            <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="password" 
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Create a strong password" 
                className="w-full bg-cyber-900/50 border border-white/5 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 transition-all font-sans" 
              />
            </div>
          </div>

          <button 
            disabled={loading}
            className="col-span-2 bg-gradient-to-r from-cyan-accent to-whatsapp text-cyber-900 font-bold py-4 rounded-xl flex items-center justify-center group hover:shadow-cyan-accent/30 shadow-[0_0_20px_rgba(37,211,102,0.1)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                Create Account
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 font-sans">
            Already have an account? 
            <Link to="/login" className="text-whatsapp font-semibold ml-1 hover:underline">Log In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
