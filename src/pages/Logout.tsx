import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { Loader2 } from 'lucide-react';

export default function Logout() {
  const navigate = useNavigate();
  const logout = useAuthStore(state => state.logout);

  useEffect(() => {
    const performLogout = async () => {
      await logout();
      navigate('/login', { replace: true });
    };

    performLogout();
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-cyber-900 flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-10 h-10 text-whatsapp animate-spin" />
      <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest animate-pulse">Terminating Session...</p>
    </div>
  );
}
