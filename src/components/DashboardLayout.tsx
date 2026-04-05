import { 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  Plus,
  Calendar,
  Building2,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { useModalStore } from '../store/modal';
import { useSocketStore } from '../store/socket';
import { useNotificationStore } from '../store/notifications';
import LeadForm from './LeadForm';
import { useEffect, useState, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const connectSocket = useSocketStore(state => state.connect);
  const isLeadModalOpen = useModalStore(state => state.isLeadModalOpen);

  useEffect(() => {
    if (user?.business?.id) {
       connectSocket(user.business.id || '');
       return () => {
         // Optionally disconnect on logout/unmount, but Zustand keeps it stable for the session
       };
    }
  }, [user?.business?.id, connectSocket]);
  const openLeadModal = useModalStore(state => state.openLeadModal);
  const closeLeadModal = useModalStore(state => state.closeLeadModal);
  const triggerRefresh = useModalStore(state => state.triggerRefresh);

  const [showNotifications, setShowNotifications] = useState(false);
  const { notifications, unreadCount, markAllAsRead, clearAll } = useNotificationStore();
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNavItems = () => {
    if (user?.role === 'SUPER_ADMIN') {
      return [
        { icon: LayoutDashboard, label: 'Platform Health', path: '/superadmin/dashboard' },
        { icon: Building2, label: 'Agencies', path: '/superadmin/businesses' },
        { icon: Users, label: 'All Users', path: '/superadmin/users' },
        { icon: ShieldCheck, label: 'System Admins', path: '/superadmin/team' },
        { icon: Settings, label: 'Platform Settings', path: '/superadmin/settings' },
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        { icon: LayoutDashboard, label: 'Operations Center', path: '/admin/dashboard' },
        { icon: Users, label: 'Client Database', path: '/admin/leads' },
        { icon: Calendar, label: 'Reminders & Alerts', path: '/admin/reminders' },
        { icon: ShieldCheck, label: 'Product Catalog', path: '/admin/services' },
        { icon: Briefcase, label: 'Project Hub', path: '/admin/projects' },
        { icon: ShieldCheck, label: 'Billing & Invoices', path: '/admin/invoices' },
        { icon: MessageSquare, label: 'Messages', path: '/admin/messages' },
        { icon: Users, label: 'Team Members', path: '/admin/team' },
        { icon: Building2, label: 'My Business', path: '/admin/business' },
        { icon: Settings, label: 'API Settings', path: '/admin/settings' },
      ];
    }

    if (user?.role === 'TEAM_LEADER') {
      return [
        { icon: LayoutDashboard, label: 'Team Dashboard', path: '/tl/dashboard' },
        { icon: Users, label: 'Lead Assignments', path: '/tl/leads' },
        { icon: Calendar, label: 'Reminders', path: '/tl/reminders' },
        { icon: Briefcase, label: 'Team Projects', path: '/tl/projects' },
        { icon: Users, label: 'My Squad', path: '/tl/team' },
        { icon: MessageSquare, label: 'Conversations', path: '/tl/messages' },
      ];
    }

    if (user?.role === 'SALES_EXEC') {
      return [
        { icon: LayoutDashboard, label: 'Sales Funnel', path: '/sales/dashboard' },
        { icon: Users, label: 'My Leads', path: '/sales/leads' },
        { icon: MessageSquare, label: 'Quick Chat', path: '/sales/messages' },
        { icon: Calendar, label: 'Follow Ups', path: '/sales/reminders' },
      ];
    }

    if (user?.role === 'ACCOUNT_MANAGER') {
      return [
        { icon: LayoutDashboard, label: 'Client Portfolio', path: '/am/dashboard' },
        { icon: Briefcase, label: 'Active Projects', path: '/am/projects' },
        { icon: Calendar, label: 'Reminders', path: '/am/reminders' },
        { icon: MessageSquare, label: 'Direct Messages', path: '/am/messages' },
      ];
    }

    if (user?.role === 'FINANCE') {
      return [
        { icon: LayoutDashboard, label: 'Finance Hub', path: '/finance/dashboard' },
        { icon: Briefcase, label: 'Payment Collection', path: '/finance/projects' },
        { icon: ShieldCheck, label: 'Manage Invoices', path: '/finance/invoices' },
        { icon: Calendar, label: 'Payment Reminders', path: '/finance/reminders' },
      ];
    }

    return [];
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen bg-cyber-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 glass border-r border-white/5 flex flex-col h-full z-20 shrink-0">
        <div className="p-4 px-6 flex items-center space-x-2">
          <div className="bg-whatsapp p-1.5 rounded-lg">
            <MessageSquare className="w-4 h-4 text-cyber-900" />
          </div>
          <span className="text-base font-heading font-bold text-white tracking-tight">
            CRM<span className="text-whatsapp">Flow</span>
          </span>
        </div>

        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all group ${
                location.pathname === item.path
                  ? 'bg-whatsapp/10 text-whatsapp'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="p-3 border-t border-white/5 bg-black/10">
          <div className="flex items-center space-x-3 px-3 py-2.5 mb-1.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-accent to-whatsapp flex items-center justify-center text-cyber-900 font-bold uppercase text-sm shrink-0 border border-white/10 shadow-lg">
              {user?.email?.[0] || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.email?.split('@')[0] || 'User'}</p>
              <p className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">{user?.role || 'ADMIN'}</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/logout')}
            className="w-full flex items-center space-x-3 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-400/5 rounded-xl transition-all"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <header className="h-16 glass border-b border-white/5 flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center flex-1 max-w-md bg-white/5 rounded-xl px-3.5 py-1.5 border border-white/5 group focus-within:border-whatsapp/30 transition-all">
            <Search className="w-4 h-4 text-gray-500 mr-2.5 group-focus-within:text-whatsapp" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="bg-transparent border-none focus:outline-none focus:ring-0 text-sm text-white w-full placeholder-gray-600 h-7"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) markAllAsRead();
                }}
                className={`relative p-2 rounded-xl transition-all ${showNotifications ? 'bg-whatsapp/10 text-whatsapp' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-cyber-900 animate-pulse"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute top-full right-0 mt-3 w-80 glass border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <h3 className="text-sm font-bold text-white">Notifications</h3>
                    <div className="flex space-x-2">
                       <button onClick={clearAll} className="text-[10px] uppercase tracking-wider font-bold text-gray-500 hover:text-white transition-colors">Clear All</button>
                    </div>
                  </div>
                  
                  <div className="max-h-[400px] overflow-y-auto scrollbar-hide">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Bell className="w-5 h-5 text-gray-600" />
                        </div>
                        <p className="text-sm text-gray-500">No new alerts</p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer">
                          <div className="flex items-start justify-between mb-1">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${
                              n.type === 'success' ? 'text-whatsapp' : 
                              n.type === 'warning' ? 'text-yellow-500' : 
                              n.type === 'error' ? 'text-red-500' : 
                              'text-cyan-accent'
                            }`}>{n.title}</span>
                            <span className="text-[9px] text-gray-600 font-medium">{formatDistanceToNow(n.timestamp)} ago</span>
                          </div>
                          <p className="text-xs text-gray-300 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  
                  {notifications.length > 0 && (
                    <div className="p-3 bg-black/20 text-center">
                      <button className="text-[11px] font-bold text-gray-400 hover:text-whatsapp transition-colors">View All Activity</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button 
              onClick={openLeadModal}
              className="flex items-center space-x-2 bg-whatsapp px-4 py-2 rounded-xl text-cyber-900 font-bold text-[13px] hover:shadow-[0_0_15px_rgba(37,211,102,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Lead</span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-whatsapp/5 rounded-full blur-[100px] -z-10"></div>
          <Outlet />
        </main>
      </div>

      <LeadForm 
        isOpen={isLeadModalOpen} 
        onClose={closeLeadModal} 
        onSuccess={triggerRefresh} 
      />
    </div>
  );
}
