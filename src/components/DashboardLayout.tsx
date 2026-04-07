import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Layers, 
  FileText, 
  MessageSquare, 
  Bell, 
  Settings, 
  Store, 
  Zap, 
  Shield, 
  LogOut, 
  Menu, 
  X,
  Activity,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/auth';
import { useNotificationStore } from '../store/notifications';
import { useModalStore } from '../store/modal';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import LeadForm from './LeadForm';

interface NavItem {
  label: string;
  path: string;
  icon: any;
  roles: string[];
}

const navItems: NavItem[] = [
  // Super Admin
  { label: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN'] },
  { label: 'Enterprises', path: '/superadmin/businesses', icon: Store, roles: ['SUPER_ADMIN'] },
  { label: 'Users', path: '/superadmin/users', icon: Users, roles: ['SUPER_ADMIN'] },
  { label: 'Health', path: '/superadmin/health', icon: Activity, roles: ['SUPER_ADMIN'] },
  { label: 'Team', path: '/superadmin/team', icon: Shield, roles: ['SUPER_ADMIN'] },
  { label: 'Settings', path: '/superadmin/settings', icon: Settings, roles: ['SUPER_ADMIN'] },

  // Admin
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
  { label: 'Leads', path: '/admin/leads', icon: Users, roles: ['ADMIN'] },
  { label: 'Services', path: '/admin/services', icon: Briefcase, roles: ['ADMIN'] },
  { label: 'Projects', path: '/admin/projects', icon: Layers, roles: ['ADMIN'] },
  { label: 'Billing', path: '/admin/invoices', icon: FileText, roles: ['ADMIN'] },
  { label: 'Chat', path: '/admin/messages', icon: MessageSquare, roles: ['ADMIN'] },
  { label: 'Follow-ups', path: '/admin/reminders', icon: Bell, roles: ['ADMIN'] },
  { label: 'Business info', path: '/admin/business', icon: Store, roles: ['ADMIN'] },
  { label: 'Auto Response', path: '/admin/autoreply', icon: Zap, roles: ['ADMIN'] },
  { label: 'Team members', path: '/admin/team', icon: Shield, roles: ['ADMIN'] },
  { label: 'Settings', path: '/admin/settings', icon: Settings, roles: ['ADMIN'] },

  // Team Leader
  { label: 'Dashboard', path: '/tl/dashboard', icon: LayoutDashboard, roles: ['TEAM_LEADER'] },
  { label: 'Leads', path: '/tl/leads', icon: Users, roles: ['TEAM_LEADER'] },
  { label: 'Services', path: '/tl/services', icon: Briefcase, roles: ['TEAM_LEADER'] },
  { label: 'Projects', path: '/tl/projects', icon: Layers, roles: ['TEAM_LEADER'] },
  { label: 'Chat', path: '/tl/messages', icon: MessageSquare, roles: ['TEAM_LEADER'] },
  { label: 'Follow-ups', path: '/tl/reminders', icon: Bell, roles: ['TEAM_LEADER'] },

  // Sales Executive
  { label: 'Dashboard', path: '/sales/dashboard', icon: LayoutDashboard, roles: ['SALES_EXEC'] },
  { label: 'Leads', path: '/sales/leads', icon: Users, roles: ['SALES_EXEC'] },
  { label: 'Chat', path: '/sales/messages', icon: MessageSquare, roles: ['SALES_EXEC'] },
  { label: 'Follow-ups', path: '/sales/reminders', icon: Bell, roles: ['SALES_EXEC'] },

  // Account Manager
  { label: 'Dashboard', path: '/am/dashboard', icon: LayoutDashboard, roles: ['ACCOUNT_MANAGER'] },
  { label: 'Leads', path: '/am/leads', icon: Users, roles: ['ACCOUNT_MANAGER'] },
  { label: 'Projects', path: '/am/projects', icon: Layers, roles: ['ACCOUNT_MANAGER'] },
  { label: 'Billing', path: '/am/invoices', icon: FileText, roles: ['ACCOUNT_MANAGER'] },
  { label: 'Chat', path: '/am/messages', icon: MessageSquare, roles: ['ACCOUNT_MANAGER'] },
  { label: 'Follow-ups', path: '/am/reminders', icon: Bell, roles: ['ACCOUNT_MANAGER'] },
];

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationStore();
  const { isLeadModalOpen, closeLeadModal, triggerRefresh } = useModalStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role || ''));

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/20 text-foreground">
      {/* Global Lead Acquisition Modal */}
      <LeadForm 
        isOpen={isLeadModalOpen} 
        onClose={closeLeadModal} 
        onSuccess={triggerRefresh} 
      />

      {/* Desktop Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? '280px' : '88px' }}
        className="hidden md:flex flex-col bg-card border-r border-border relative z-30 transition-all duration-300"
      >
        {/* Sidebar Header */}
        <div className="h-20 flex items-center px-6 border-b border-border">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
               <Globe className="w-5 h-5 text-primary-foreground" />
            </div>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="whitespace-nowrap"
              >
                <h1 className="text-lg font-black tracking-tighter uppercase leading-none">DSS <span className="text-primary italic">CRM</span></h1>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Enterprise Shell</p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide">
          <div className="space-y-1.5">
            {filteredNavItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              // Count unread notifications that match either follow-ups or general if applicable
              const isReminders = item.label.toLowerCase() === 'follow-ups';
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center space-x-3.5 px-4 py-3.5 rounded-lg transition-all group relative
                    ${isActive 
                      ? 'bg-primary text-primary-foreground font-black shadow-lg shadow-primary/30' 
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }
                  `}
                >
                  <item.icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-primary-foreground' : 'text-primary'}`} />
                  {isSidebarOpen && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      className="text-[11px] uppercase font-bold tracking-wider flex-1"
                    >
                      {item.label}
                    </motion.span>
                  )}
                  {isReminders && unreadCount > 0 && isSidebarOpen && (
                    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[9px] font-black">{unreadCount}</span>
                  )}
                  {isActive && !isSidebarOpen && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-3 bg-primary-foreground rounded-l-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex flex-col space-y-3">
             {isSidebarOpen && (
               <div className="p-4 rounded-lg bg-muted/30 border border-border">
                  <div className="flex items-center space-x-3 mb-3">
                     <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <Shield className="w-4 h-4 text-primary" />
                     </div>
                     <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase text-foreground leading-none truncate">{(user as any)?.name || user?.email?.split('@')[0] || 'User'}</p>
                        <p className="text-[8px] font-black uppercase text-primary tracking-widest mt-1.5">{user?.role?.replace('_', ' ')}</p>
                     </div>
                  </div>
                  <div className="w-full h-1 bg-background rounded-full overflow-hidden">
                     <div className="w-2/3 h-full bg-primary" />
                  </div>
               </div>
             )}
             
             <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="flex-1 flex items-center justify-center p-2 rounded-lg bg-muted/50 border border-border text-muted-foreground hover:text-foreground transition-all h-10"
                >
                  <Menu className="w-4 h-4 text-primary" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all h-10 w-10 flex items-center justify-center"
                  title="Logout"
                >
                   <LogOut className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-20 border-b border-border bg-card/10 backdrop-blur-md flex items-center justify-between px-8 z-20">
          <div className="flex items-center space-x-6">
             <button 
               onClick={() => setIsMobileMenuOpen(true)}
               className="md:hidden p-2 group"
             >
                <Menu className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
             </button>
             <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2.5 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
                   <Zap className="w-3.5 h-3.5 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-[0.1em] text-primary">{user?.role?.replace('_', ' ')} ACTIVE</span>
                </div>
             </div>
          </div>

          <div className="flex items-center space-x-6 relative">
             <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className={`p-2.5 bg-card border border-border rounded-lg transition-all group relative ${isNotificationOpen ? 'bg-primary/20 text-primary border-primary/50 ring-2 ring-primary/10' : 'text-muted-foreground hover:text-foreground'}`}
                >
                   <Bell className="w-4 h-4 group-hover:scale-110" />
                   {unreadCount > 0 && (
                     <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-[10px] font-black border-2 border-background animate-in zoom-in duration-300">
                        {unreadCount > 9 ? '9+' : unreadCount}
                     </div>
                   )}
                </button>
             </div>

             <AnimatePresence>
               {isNotificationOpen && (
                 <motion.div
                   initial={{ opacity: 0, y: 15, scale: 0.95 }}
                   animate={{ opacity: 1, y: 0, scale: 1 }}
                   exit={{ opacity: 0, y: 10, scale: 0.95 }}
                   className="absolute top-full right-0 mt-4 w-96 bg-card/90 backdrop-blur-xl border border-border shadow-2xl rounded-2xl z-50 overflow-hidden"
                 >
                    <div className="p-6 border-b border-border flex items-center justify-between">
                       <div>
                          <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Operational Intelligence</h3>
                          <p className="text-[10px] text-muted-foreground uppercase mt-1 tracking-tighter">Real-time System Audit</p>
                       </div>
                       {unreadCount > 0 && (
                         <button 
                           onClick={() => markAllAsRead()}
                           className="text-[9px] font-black text-primary hover:text-primary/80 uppercase transition-colors"
                         >
                           Flush All
                         </button>
                       )}
                    </div>

                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                       <div className="p-2 space-y-1">
                          {notifications.length > 0 ? (
                            notifications.map((notif) => {
                              const typeColors = {
                                success: 'text-green-500 bg-green-500/10',
                                warning: 'text-amber-500 bg-amber-500/10',
                                error: 'text-red-500 bg-red-500/10',
                                info: 'text-primary bg-primary/10'
                              };
                              const color = typeColors[notif.type] || typeColors.info;
                              
                              return (
                                <div 
                                  key={notif.id} 
                                  onClick={() => {
                                    markAsRead(notif.id);
                                    if (!notif.read && notif.title.toLowerCase().includes('message')) {
                                      setIsNotificationOpen(false);
                                      navigate(`/${user?.role?.toLowerCase().replace('_', '')}/messages`);
                                    }
                                  }}
                                  className={`p-4 rounded-xl transition-all cursor-pointer group relative ${notif.read ? 'opacity-40' : 'bg-primary/5 hover:bg-primary/10'}`}
                                >
                                   <div className="flex items-start justify-between mb-1">
                                      <div className="flex items-center space-x-2">
                                         {!notif.read && <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />}
                                         <h4 className={`text-[11px] font-black uppercase tracking-tight group-hover:translate-x-1 transition-transform ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                                            {notif.title}
                                         </h4>
                                      </div>
                                      <span className="text-[9px] font-bold text-muted-foreground uppercase">
                                         {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true }).replace('about ', '')}
                                      </span>
                                   </div>
                                   <p className="text-[10px] text-muted-foreground font-medium leading-relaxed uppercase tracking-tighter pl-3.5 pr-2">
                                      {notif.message}
                                   </p>
                                   <div className={`absolute left-0 top-4 bottom-4 w-0.5 rounded-full ${notif.read ? 'bg-transparent' : color.split(' ')[0]}`} />
                                </div>
                              );
                            })
                          ) : (
                            <div className="p-12 text-center">
                               <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mx-auto mb-4 border border-border">
                                  <Bell className="w-5 h-5 text-muted-foreground/30" />
                               </div>
                               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-relaxed">No Intelligence Alerts<br/>Detected in Current Cycle</p>
                            </div>
                          )}
                       </div>
                    </div>

                    <div className="p-4 bg-muted/30 border-t border-border mt-2">
                       <button 
                         onClick={() => { setIsNotificationOpen(false); navigate(`/${user?.role?.toLowerCase().replace('_', '')}/reminders`); }}
                         className="w-full py-3 rounded-lg bg-primary/10 border border-primary/20 text-[10px] font-black uppercase text-primary tracking-widest hover:bg-primary hover:text-primary-foreground transition-all"
                       >
                          Open Operation Queue
                       </button>
                    </div>
                 </motion.div>
               )}
             </AnimatePresence>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 relative custom-scrollbar">
          <AnimatePresence mode="wait">
             <motion.div
               key={location.pathname}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.2 }}
               className="h-full"
             >
                <Outlet />
             </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-[60]"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed inset-y-0 left-0 w-80 bg-card border-r border-border z-[70] flex flex-col p-6 shadow-2xl"
            >
               <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center space-x-3">
                     <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                        <Globe className="w-6 h-6 text-primary-foreground" />
                     </div>
                     <span className="text-xl font-black tracking-tighter uppercase">DSS <span className="text-primary italic">CRM</span></span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-muted/50 rounded-lg text-primary">
                     <X className="w-6 h-6" />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto space-y-2">
                  {filteredNavItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`
                        flex items-center space-x-4 px-6 py-5 rounded-lg transition-all relative
                        ${location.pathname.startsWith(item.path) 
                          ? 'bg-primary text-primary-foreground font-black shadow-lg shadow-primary/20' 
                          : 'text-muted-foreground font-bold hover:bg-muted/50'
                        }
                      `}
                    >
                      <item.icon className="w-6 h-6" />
                      <span className="text-sm uppercase tracking-[0.2em] flex-1">{item.label}</span>
                      {item.label.toLowerCase() === 'follow-ups' && unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-black">{unreadCount}</span>
                      )}
                    </Link>
                  ))}
               </div>

               <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-4 px-8 py-5 rounded-lg bg-red-500 text-white font-black uppercase text-xs tracking-[0.2em] mt-6 shadow-lg shadow-red-500/20"
               >
                  <LogOut className="w-5 h-5" />
                  <span>Secure Exit</span>
               </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
