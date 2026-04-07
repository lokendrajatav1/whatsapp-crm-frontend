import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name?: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'TEAM_LEADER' | 'SALES_EXEC' | 'ACCOUNT_MANAGER';
  business?: {
    id: string;
    name: string;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: async () => {
        try {
           // We can optionally call backend logout here if we want to be strict
           // but given it's stateless JWT, clearing local state is primary.
           // const api = (await import('../lib/api')).default;
           // await api.post('/auth/logout').catch(() => {}); 
        } finally {
           set({ user: null, token: null, isAuthenticated: false });
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
