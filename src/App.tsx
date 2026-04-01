import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useContractorProfileWithCache } from './hooks/useContractorProfileWithCache';
import MainLayout from './components/MainLayout';

// Core pages (keep as regular imports for instant first-load)
import LandingPage from './pages/LandingPage';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';

// Lazy loaded pages (Empowise Contractor)
const ContractorOnboarding = lazy(() => import('./pages/ContractorOnboarding'));
const CompanyProfile = lazy(() => import('./pages/CompanyProfile'));
const Tenders = lazy(() => import('./pages/Tenders'));
const ContractsEnhanced = lazy(() => import('./pages/ContractsEnhanced'));
const ContractDetails = lazy(() => import('./pages/ContractDetails'));
const ComplianceVault = lazy(() => import('./pages/ComplianceVault'));
const ProjectsEnhanced = lazy(() => import('./pages/ProjectsEnhanced'));
const ProjectMedia = lazy(() => import('./pages/ProjectMedia'));
const TaskDetailsPage = lazy(() => import('./pages/TaskDetailsPage'));

// Lazy loaded pages (General)
const Account = lazy(() => import('./pages/Account'));
const Settings = lazy(() => import('./pages/Settings'));
const HelpCenter = lazy(() => import('./pages/HelpCenter'));
const Books = lazy(() => import('./pages/Books'));
const SystemStatus = lazy(() => import('./pages/SystemStatus'));

// Callback pages
import BooksCallback from './pages/BooksCallback';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}

function ContractorProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { exists: contractorExists, loading: contractorLoading } = useContractorProfileWithCache(user?.id || null);

  if (loading || contractorLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (!contractorExists) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />

        {/* Protected Routes wrapped in MainLayout */}
        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <ContractorProtectedRoute>
                <Dashboard />
              </ContractorProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route path="/help-center" element={<HelpCenter />} />
          <Route
            path="/books"
            element={
              <ProtectedRoute>
                <Books />
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-status"
            element={
              <ProtectedRoute>
                <SystemStatus />
              </ProtectedRoute>
            }
          />

          {/* ============================================================================ */}
          {/* EMPOWISE CONTRACTOR PLATFORM ROUTES (NEW) */}
          {/* ============================================================================ */}

          {/* Onboarding - First time contractor setup */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <ContractorOnboarding />
              </ProtectedRoute>
            }
          />

          {/* Tenders & Bidding */}
          <Route
            path="/tenders"
            element={
              <ContractorProtectedRoute>
                <Tenders />
              </ContractorProtectedRoute>
            }
          />

          {/* Contract Management - List and Details */}
          <Route
            path="/contracts"
            element={
              <ContractorProtectedRoute>
                <ContractsEnhanced />
              </ContractorProtectedRoute>
            }
          />
          <Route
            path="/contracts/:contractId"
            element={
              <ContractorProtectedRoute>
                <ContractDetails />
              </ContractorProtectedRoute>
            }
          />

          {/* Compliance & Documents Vault */}
          <Route
            path="/compliance"
            element={
              <ContractorProtectedRoute>
                <ComplianceVault />
              </ContractorProtectedRoute>
            }
          />

          {/* Projects Management - Completed and Ongoing Projects */}
          <Route
            path="/projects"
            element={
              <ContractorProtectedRoute>
                <ProjectsEnhanced />
              </ContractorProtectedRoute>
            }
          />
          <Route
            path="/projects/:projectId/media"
            element={
              <ContractorProtectedRoute>
                <ProjectMedia />
              </ContractorProtectedRoute>
            }
          />
          <Route
            path="/projects/:projectId/milestones/:milestoneId/tasks/:taskId"
            element={
              <ContractorProtectedRoute>
                <TaskDetailsPage />
              </ContractorProtectedRoute>
            }
          />

          {/* Company Profile Management */}
          <Route
            path="/company-profile"
            element={
              <ContractorProtectedRoute>
                <CompanyProfile />
              </ContractorProtectedRoute>
            }
          />
        </Route>

        {/* Callback Routes (outside MainLayout) */}
        <Route path="/books/callback" element={<BooksCallback />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
