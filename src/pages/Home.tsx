import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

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

  return (
    <>
      <Navbar />
      <Hero />
    </>
  );
}
