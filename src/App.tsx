import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/AuthContext";
import { UserAuthProvider } from "@/components/UserAuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingState } from "@/components/LoadingStates";
import ProtectedRoute from "@/components/ProtectedRoute";
import ProtectedEmployeeRoute from "@/components/ProtectedEmployeeRoute";
import AdminLayout from "@/components/AdminLayout";
import AboutPage from "@/components/AboutPage";
import ContactPage from "@/components/ContactPage";
import { createQueryClient } from "@/utils/queryConfig";

// Eagerly load critical pages for better UX
import Index from "./pages/Index";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminForgotPassword from "./pages/admin/AdminForgotPassword";
import AdminResetPassword from "./pages/admin/AdminResetPassword";
import UserLogin from "./pages/UserLogin";
import UserForgotPassword from "./pages/UserForgotPassword";
import UserResetPassword from "./pages/UserResetPassword";
import UserRegister from "./pages/UserRegister";
import NotFound from "./pages/NotFound";

// Lazy load heavy pages for code splitting
const Properties = lazy(() => import("./pages/Properties"));
const PropertyDetails = lazy(() => import("./pages/PropertyDetails"));
const CompanySignup = lazy(() => import("./pages/CompanySignup"));
// TODO: Create CRM pages in src/pages/employee/
// const EmployeeDashboard = lazy(() => import("./pages/employee/EmployeeDashboard"));
// const EmployeeLeads = lazy(() => import("./pages/employee/EmployeeLeads"));
// const EmployeeTasks = lazy(() => import("./pages/employee/EmployeeTasks"));
// const EmployeeSettings = lazy(() => import("./pages/employee/EmployeeSettings"));

// Lazy load admin pages (heavy data operations)
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProperties = lazy(() => import("./pages/admin/AdminProperties"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminLeads = lazy(() => import("./pages/admin/AdminLeads"));
const AdminDeals = lazy(() => import("./pages/admin/AdminDeals"));
const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
const AdminVisits = lazy(() => import("./pages/admin/AdminVisits"));
const AdminCommissions = lazy(() => import("./pages/admin/AdminCommissions"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminImportExport = lazy(() => import("./pages/admin/AdminImportExport"));

// Create query client with optimization settings
const queryClient = createQueryClient();

/**
 * Loading fallback for suspended routes
 */
const PageLoadingFallback = () => <LoadingState message="Loading page..." />;

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <UserAuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route
                  path="/properties"
                  element={
                    <Suspense fallback={<PageLoadingFallback />}>
                      <Properties />
                    </Suspense>
                  }
                />
                <Route
                  path="/property/:id"
                  element={
                    <Suspense fallback={<PageLoadingFallback />}>
                      <PropertyDetails />
                    </Suspense>
                  }
                />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* User Authentication Routes */}
                <Route path="/login" element={<UserLogin />} />
                <Route path="/register" element={<UserRegister />} />
                <Route path="/forgot-password" element={<UserForgotPassword />} />
                <Route path="/reset-password" element={<UserResetPassword />} />

                {/* Company Signup */}
                <Route
                  path="/company/signup"
                  element={
                    <Suspense fallback={<PageLoadingFallback />}>
                      <CompanySignup />
                    </Suspense>
                  }
                />

                {/* Admin Auth Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
                <Route path="/admin/reset-password" element={<AdminResetPassword />} />
                {/* 
                <Route path="/employee/dashboard" element={<ProtectedEmployeeRoute><Suspense fallback={<PageLoadingFallback />}><EmployeeDashboard /></Suspense></ProtectedEmployeeRoute>} />
                <Route path="/employee/leads" element={<ProtectedEmployeeRoute><Suspense fallback={<PageLoadingFallback />}><EmployeeLeads /></Suspense></ProtectedEmployeeRoute>} />
                <Route path="/employee/tasks" element={<ProtectedEmployeeRoute><Suspense fallback={<PageLoadingFallback />}><EmployeeTasks /></Suspense></ProtectedEmployeeRoute>} />
                <Route path="/employee/settings" element={<ProtectedEmployeeRoute><Suspense fallback={<PageLoadingFallback />}><EmployeeSettings /></Suspense></ProtectedEmployeeRoute>} />
                */}

                {/* Admin Dashboard Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route
                    path="dashboard"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminDashboard />
                      </Suspense>
                    }
                  />
                  <Route
                    path="properties"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminProperties />
                      </Suspense>
                    }
                  />
                  <Route
                    path="bookings"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminBookings />
                      </Suspense>
                    }
                  />
                  <Route
                    path="leads"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminLeads />
                      </Suspense>
                    }
                  />
                  <Route
                    path="deals"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminDeals />
                      </Suspense>
                    }
                  />
                  <Route
                    path="contacts"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminContacts />
                      </Suspense>
                    }
                  />
                  <Route
                    path="visits"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminVisits />
                      </Suspense>
                    }
                  />
                  <Route
                    path="commissions"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminCommissions />
                      </Suspense>
                    }
                  />
                  <Route
                    path="analytics"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminAnalytics />
                      </Suspense>
                    }
                  />
                  <Route
                    path="import-export"
                    element={
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminImportExport />
                      </Suspense>
                    }
                  />
                </Route>

                {/* 404 Not Found */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </UserAuthProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
