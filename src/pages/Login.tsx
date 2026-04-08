import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, MessageSquare, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
       }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.token);
      
      const role = data.user.role;
      if (role === 'SUPER_ADMIN') {
        navigate('/superadmin/dashboard');
      } else if (role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (role === 'TEAM_LEADER') {
        navigate('/tl/dashboard');
      } else if (role === 'SALES_EXEC') {
        navigate('/sales/dashboard');
      } else if (role === 'ACCOUNT_MANAGER') {
        navigate('/am/dashboard');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-accent/5 rounded-full blur-[100px] -z-10"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card p-10 rounded-lg border border-border relative"
      >
        <Link 
          to="/" 
          className="absolute top-6 left-6 text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        <div className="text-center mb-10">
          <div className="inline-flex p-3 bg-primary/10 rounded-lg mb-6">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-heading font-black text-foreground mb-2 uppercase tracking-tighter">Welcome Back</h2>
          <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest leading-none">Command Center Authorization</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl text-sm mb-6 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full bg-muted/30 border border-border rounded-lg py-2 pl-12 pr-4 text-foreground placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-sm h-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-sm font-medium text-muted-foreground">Password</label>
              <a href="#" className="text-xs text-primary hover:underline">Forgot?</a>
            </div>
             <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-muted/30 border border-border rounded-lg py-2 pl-12 pr-12 text-foreground placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-sm h-10"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

           <button 
            disabled={loading}
            className="w-full bg-primary text-primary-foreground font-black py-2 rounded-lg flex items-center justify-center group transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase text-[11px] tracking-[0.2em] h-10 shadow-none mt-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                Identify Workspace
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account? 
            <Link to="/register" className="text-primary font-semibold ml-1 hover:underline">Create for free</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
