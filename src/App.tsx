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
import TLTeam from './pages/tl/Team';
import TLMessages from './pages/tl/Inbox';
import TLReminders from './pages/tl/Reminders';

// Sales
import SalesDashboard from './pages/sales/Dashboard';
import SalesLeads from './pages/sales/Leads';
import SalesMessages from './pages/sales/Inbox';
import SalesReminders from './pages/sales/Reminders';

// Account Manager
import AMDashboard from './pages/am/Dashboard';
import AMProjects from './pages/am/Projects';
import AMMessages from './pages/am/Inbox';
import AMReminders from './pages/am/Reminders';

// Finance
import FinanceDashboard from './pages/finance/Dashboard';
import FinanceInvoices from './pages/finance/Invoices';
import FinanceProjects from './pages/finance/Projects';
import FinanceReminders from './pages/finance/Reminders';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-cyber-900 overflow-x-hidden text-slate-200 font-sans selection:bg-whatsapp/30">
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
                <Route path="/sales">
                   <Route path="dashboard" element={<SalesDashboard />} />
                   <Route path="leads" element={<SalesLeads />} />
                   <Route path="messages" element={<SalesMessages />} />
                   <Route path="messages/:id" element={<SalesMessages />} />
                   <Route path="reminders" element={<SalesReminders />} />
                   <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Business Admin (Tenant Owner) */}
                <Route path="/admin">
                   <Route path="dashboard" element={<AdminDashboard />} />
                   <Route path="leads" element={<AdminLeads />} />
                   <Route path="services" element={<AdminServices />} />
                   <Route path="projects" element={<AdminProjects />} />
                   <Route path="invoices" element={<AdminInvoices />} />
                   <Route path="messages" element={<AdminMessages />} />
                   <Route path="reminders" element={<AdminReminders />} />
                   <Route path="settings" element={<AdminSettings />} />
                   <Route path="business" element={<AdminBusiness />} />
                   <Route path="autoreply" element={<AdminAutoReply />} />
                   <Route path="team" element={<AdminTeam />} />
                   <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                 {/* Team Leader (TL) Specific (Lead Management) */}
                 <Route path="/tl">
                    <Route path="dashboard" element={<TLDashboard />} />
                    <Route path="leads" element={<TLLeads />} />
                    <Route path="services" element={<TLServices />} />
                    <Route path="projects" element={<TLProjects />} />
                    <Route path="team" element={<TLTeam />} />
                    <Route path="messages" element={<TLMessages />} />
                    <Route path="reminders" element={<TLReminders />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                 </Route>

                 {/* Account Manager Specific (Post-Sale) */}
                 <Route path="/am">
                    <Route path="dashboard" element={<AMDashboard />} />
                    <Route path="projects" element={<AMProjects />} />
                    <Route path="messages" element={<AMMessages />} />
                    <Route path="reminders" element={<AMReminders />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                 </Route>

                 {/* Finance Specific (Billing & Payments) */}
                 <Route path="/finance">
                    <Route path="dashboard" element={<FinanceDashboard />} />
                    <Route path="projects" element={<FinanceProjects />} />
                    <Route path="invoices" element={<FinanceInvoices />} />
                    <Route path="reminders" element={<FinanceReminders />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                 </Route>

                {/* Super Admin (Platform Owner) */}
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

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
