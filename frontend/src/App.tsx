import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/components/AuthContext';
import { UserAuthProvider } from '@/components/UserAuthContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingState } from '@/components/LoadingStates';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminLayout from '@/components/AdminLayout';
import AboutPage from '@/components/AboutPage';
import ContactPage from '@/components/ContactPage';
import ScrollToTop from '@/components/ScrollToTop';
import { createQueryClient } from '@/utils/queryConfig';
import { motion } from "framer-motion";
import LuxuryEffects from '@/components/LuxuryEffects';
import WonderMotion from '@/components/WonderMotion';

// Eagerly load critical auth pages
import Index from './pages/Index';
import AdminLogin from './pages/admin/AdminLogin';
import AdminForgotPassword from './pages/admin/AdminForgotPassword';
import AdminResetPassword from './pages/admin/AdminResetPassword';
import UserLogin from './pages/UserLogin';
import UserForgotPassword from './pages/UserForgotPassword';
import UserResetPassword from './pages/UserResetPassword';
import UserRegister from './pages/UserRegister';
import NotFound from './pages/NotFound';

// Lazy load public pages
const Properties   = lazy(() => import('./pages/Properties'));
const PropertyDetails = lazy(() => import('./pages/PropertyDetails'));
const CompanySignup   = lazy(() => import('./pages/CompanySignup'));

// Lazy load admin pages
const AdminDashboard  = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProperties = lazy(() => import('./pages/admin/AdminProperties'));
const AdminBookings   = lazy(() => import('./pages/admin/AdminBookings'));
const AdminLeads      = lazy(() => import('./pages/admin/AdminLeads'));
const AdminDeals      = lazy(() => import('./pages/admin/AdminDeals'));
const AdminContacts   = lazy(() => import('./pages/admin/AdminContacts'));
const AdminVisits     = lazy(() => import('./pages/admin/AdminVisits'));
const AdminCommissions = lazy(() => import('./pages/admin/AdminCommissions'));
const AdminAnalytics  = lazy(() => import('./pages/admin/AdminAnalytics'));
const AdminImportExport = lazy(() => import('./pages/admin/AdminImportExport'));
const SuperAdminDashboard = lazy(() => import('./pages/superadmin/SuperAdminDashboard'));
const AdminPaymentSetup = lazy(() => import('./pages/admin/AdminPaymentSetup'));
const AdminProfile      = lazy(() => import('./pages/admin/AdminProfile'));
const AdminLeadDetail   = lazy(() => import('./pages/admin/AdminLeadDetail'));
const AdminAutomation   = lazy(() => import('./pages/admin/AdminAutomation'));

// Lazy load customer pages
const CustomerLayout     = lazy(() => import('./pages/customer/CustomerLayout'));
const CustomerDashboard  = lazy(() => import('./pages/customer/CustomerDashboard'));
const CustomerProperties = lazy(() => import('./pages/customer/CustomerProperties'));
const CustomerProfile    = lazy(() => import('./pages/customer/CustomerProfile'));

// Lazy load superadmin pages
const SuperAdminProfile = lazy(() => import('./pages/superadmin/SuperAdminProfile'));
const SuperAdminIdentities = lazy(() => import('./pages/superadmin/SuperAdminIdentities'));

const queryClient = createQueryClient();

const Fallback = () => <LoadingState message="Loading…" />;

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <UserAuthProvider>
            <BrowserRouter>
              <div className="relative min-h-screen">
                <LuxuryEffects />
                <WonderMotion />

                <ScrollToTop />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                >
                  <Routes>
                    {/* Public */}
                    <Route path="/"                element={<Index />} />
                    <Route path="/properties"      element={<Suspense fallback={<Fallback />}><Properties /></Suspense>} />
                    <Route path="/property/:id"    element={<Suspense fallback={<Fallback />}><PropertyDetails /></Suspense>} />
                    <Route path="/about"           element={<AboutPage />} />
                    <Route path="/contact"         element={<ContactPage />} />

                    {/* User auth */}
                    <Route path="/login"           element={<UserLogin />} />
                    <Route path="/register"        element={<UserRegister />} />
                    <Route path="/forgot-password" element={<UserForgotPassword />} />
                    <Route path="/reset-password"  element={<UserResetPassword />} />

                    {/* Company signup */}
                    <Route path="/company/signup"  element={<Suspense fallback={<Fallback />}><CompanySignup /></Suspense>} />
                    <Route path="/admin/signup"  element={<Suspense fallback={<Fallback />}><CompanySignup /></Suspense>} />

                    {/* Admin auth */}
                    <Route path="/admin/login"          element={<AdminLogin />} />
                    <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
                    <Route path="/admin/reset-password"  element={<AdminResetPassword />} />

                    {/* Admin CRM (protected) */}
                    <Route
                      path="/admin"
                      element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
                    >
                      <Route path="dashboard"    element={<Suspense fallback={<Fallback />}><AdminDashboard /></Suspense>} />
                      <Route path="properties"   element={<Suspense fallback={<Fallback />}><AdminProperties /></Suspense>} />
                      <Route path="bookings"     element={<Suspense fallback={<Fallback />}><AdminBookings /></Suspense>} />
                      <Route path="leads"        element={<Suspense fallback={<Fallback />}><AdminLeads /></Suspense>} />
                      <Route path="leads/:id"    element={<Suspense fallback={<Fallback />}><AdminLeadDetail /></Suspense>} />
                      <Route path="deals"        element={<Suspense fallback={<Fallback />}><AdminDeals /></Suspense>} />
                      <Route path="contacts"     element={<Suspense fallback={<Fallback />}><AdminContacts /></Suspense>} />
                      <Route path="visits"       element={<Suspense fallback={<Fallback />}><AdminVisits /></Suspense>} />
                      <Route path="commissions"  element={<Suspense fallback={<Fallback />}><AdminCommissions /></Suspense>} />
                      <Route path="analytics"    element={<Suspense fallback={<Fallback />}><AdminAnalytics /></Suspense>} />
                      <Route path="import-export" element={<Suspense fallback={<Fallback />}><AdminImportExport /></Suspense>} />
                      <Route path="approvals" element={<Suspense fallback={<Fallback />}><SuperAdminDashboard /></Suspense>} />
                      <Route path="payment-setup" element={<Suspense fallback={<Fallback />}><AdminPaymentSetup /></Suspense>} />
                      <Route path="profile"       element={<Suspense fallback={<Fallback />}><AdminProfile /></Suspense>} />
                      <Route path="settings"      element={<Suspense fallback={<Fallback />}><AdminProfile /></Suspense>} />
                      <Route path="automation"    element={<Suspense fallback={<Fallback />}><AdminAutomation /></Suspense>} />
                      <Route path="approvals"     element={<Suspense fallback={<Fallback />}><SuperAdminDashboard /></Suspense>} />
                      <Route path="approvals/profile" element={<Suspense fallback={<Fallback />}><SuperAdminProfile /></Suspense>} />
                      <Route path="approvals/identities" element={<Suspense fallback={<Fallback />}><SuperAdminIdentities /></Suspense>} />
                    </Route>

                    {/* Customer Portal (protected) */}
                    <Route
                      path="/customer"
                      element={<ProtectedRoute><Suspense fallback={<Fallback />}><CustomerLayout /></Suspense></ProtectedRoute>}
                    >
                      <Route path="dashboard"  element={<Suspense fallback={<Fallback />}><CustomerDashboard /></Suspense>} />
                      <Route path="properties" element={<Suspense fallback={<Fallback />}><CustomerProperties /></Suspense>} />
                      <Route path="profile"    element={<Suspense fallback={<Fallback />}><CustomerProfile /></Suspense>} />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </motion.div>
              </div>
            </BrowserRouter>
          </UserAuthProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
