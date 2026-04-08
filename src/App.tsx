import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import Register from './pages/Register';
import Logout from './pages/Logout';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Super Admin
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import Businesses from './pages/superadmin/Businesses';
import SuperAdminUsers from './pages/superadmin/Users';
import Health from './pages/superadmin/Health';
import SuperAdminSettings from './pages/superadmin/Settings';
import SuperAdminTeam from './pages/superadmin/Team';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminLeads from './pages/admin/Leads';
import AdminServices from './pages/admin/Services';
import AdminProjects from './pages/admin/Projects';
import AdminInvoices from './pages/admin/Invoices';
import AdminMessages from './pages/admin/Inbox';
import AdminReminders from './pages/admin/Reminders';
import AdminSettings from './pages/admin/Settings';
import AdminAutoReply from './pages/admin/AutoReply';
import AdminBusiness from './pages/admin/BusinessInfo';
import AdminTeam from './pages/admin/Team';

// Team Leader
import TLDashboard from './pages/tl/Dashboard';
import TLLeads from './pages/tl/Leads';
import TLServices from './pages/tl/Services';
import TLProjects from './pages/tl/Projects';
import TLMessages from './pages/tl/Inbox';
import TLReminders from './pages/tl/Reminders';

// Sales
import SalesDashboard from './pages/sales/Dashboard';
import SalesLeads from './pages/sales/Leads';
import SalesMessages from './pages/sales/Inbox';
import SalesReminders from './pages/sales/Reminders';

// Account Manager
import AMDashboard from './pages/am/Dashboard';
import AMLeads from './pages/am/Leads';
import AMProjects from './pages/am/Projects';
import AMMessages from './pages/am/Inbox';
import AMReminders from './pages/am/Reminders';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background overflow-x-hidden text-foreground font-sans selection:bg-primary/30 transition-colors duration-300">
        <Toaster 
          position="top-right" 
          expand={true} 
          richColors={false} 
          closeButton
          toastOptions={{
            className: 'sonner-toast',
          }}
        />
        <Routes>
          {/* Public Landing */}
          <Route path="/" element={<Home />} />
          
          {/* Auth Pages (No Nav) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/logout" element={<Logout />} />

          {/* Protected Area with Sidebar Layout */}
          <Route element={<ProtectedRoute />}>
             <Route element={<DashboardLayout />}>
                
                {/* Sales Executive Specific (Lead Execution) */}
                <Route element={<ProtectedRoute allowedRoles={['SALES_EXEC']} />}>
                  <Route path="/sales">
                     <Route path="dashboard" element={<SalesDashboard />} />
                     <Route path="leads" element={<SalesLeads />} />
                     <Route path="messages" element={<SalesMessages />} />
                     <Route path="messages/:id" element={<SalesMessages />} />
                     <Route path="reminders" element={<SalesReminders />} />
                     <Route index element={<Navigate to="dashboard" replace />} />
                  </Route>
                </Route>

                {/* Business Admin (Tenant Owner) */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin">
                     <Route path="dashboard" element={<AdminDashboard />} />
                     <Route path="leads" element={<AdminLeads />} />
                     <Route path="services" element={<AdminServices />} />
                     <Route path="projects" element={<AdminProjects />} />
                     <Route path="invoices" element={<AdminInvoices />} />
                     <Route path="messages" element={<AdminMessages />} />
                     <Route path="messages/:id" element={<AdminMessages />} />
                     <Route path="reminders" element={<AdminReminders />} />
                     <Route path="settings" element={<AdminSettings />} />
                     <Route path="business" element={<AdminBusiness />} />
                     <Route path="autoreply" element={<AdminAutoReply />} />
                     <Route path="team" element={<AdminTeam />} />
                     <Route index element={<Navigate to="dashboard" replace />} />
                  </Route>
                </Route>

                 {/* Team Leader (TL) Specific (Lead Management) */}
                 <Route element={<ProtectedRoute allowedRoles={['TEAM_LEADER']} />}>
                   <Route path="/tl">
                      <Route path="dashboard" element={<TLDashboard />} />
                      <Route path="leads" element={<TLLeads />} />
                      <Route path="services" element={<TLServices />} />
                      <Route path="projects" element={<TLProjects />} />
                      <Route path="messages" element={<TLMessages />} />
                      <Route path="messages/:id" element={<TLMessages />} />
                      <Route path="reminders" element={<TLReminders />} />
                      <Route index element={<Navigate to="dashboard" replace />} />
                   </Route>
                 </Route>

                 {/* Account Manager Specific (Post-Sale) */}
                 <Route element={<ProtectedRoute allowedRoles={['ACCOUNT_MANAGER']} />}>
                   <Route path="/am">
                      <Route path="dashboard" element={<AMDashboard />} />
                      <Route path="leads" element={<AMLeads />} />
                      <Route path="projects" element={<AMProjects />} />
                      <Route path="messages" element={<AMMessages />} />
                      <Route path="messages/:id" element={<AMMessages />} />
                      <Route path="reminders" element={<AMReminders />} />
                      <Route path="invoices" element={<AdminInvoices />} />
                      <Route index element={<Navigate to="dashboard" replace />} />
                   </Route>
                 </Route>

                {/* Super Admin (Platform Owner) */}
                <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
                  <Route path="/superadmin">
                     <Route path="dashboard" element={<SuperAdminDashboard />} />
                     <Route path="businesses" element={<Businesses />} />
                     <Route path="users" element={<SuperAdminUsers />} />
                     <Route path="health" element={<Health />} />
                     <Route path="settings" element={<SuperAdminSettings />} />
                     <Route path="team" element={<SuperAdminTeam />} />
                     <Route index element={<Navigate to="dashboard" replace />} />
                  </Route>
                </Route>

             </Route>
          </Route>

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
