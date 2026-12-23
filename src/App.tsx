import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TicketProvider } from './context/TicketContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UserRole } from './types';

// Public & Auth Pages (1–3, 8, 11)
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { AdminLoginPage } from './pages/AdminLoginPage';

// User Pages (4–7, 9–10)
import { UserDashboardPage } from './pages/UserDashboardPage';
import { SubmitComplaintPage } from './pages/SubmitComplaintPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { ComplaintDetailsPage } from './pages/ComplaintDetailsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';

// Admin Pages (12–14)
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminComplaintsPage } from './pages/AdminComplaintsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

function TrackRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/track-complaint${search}`} replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <TicketProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* 1. Landing Page */}
              <Route path="/" element={<LandingPage />} />

              {/* 2. User Login */}
              <Route path="/login" element={<LoginPage />} />

              {/* 3. User Signup */}
              <Route path="/signup" element={<SignupPage />} />

              {/* 8. Track Complaint (accessible publicly & inside dashboards) */}
              <Route path="/track-complaint" element={<TrackComplaintPage />} />
              <Route path="/track" element={<TrackRedirect />} />

              {/* 4. User Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* 5. Submit Complaint */}
              <Route
                path="/submit-complaint"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <SubmitComplaintPage />
                  </ProtectedRoute>
                }
              />

              {/* 6. My Complaints */}
              <Route
                path="/complaints"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <MyComplaintsPage />
                  </ProtectedRoute>
                }
              />

              {/* 7. Complaint Details */}
              <Route
                path="/complaints/:id"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <ComplaintDetailsPage />
                  </ProtectedRoute>
                }
              />

              {/* 9. Notifications */}
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />

              {/* 10. Profile & Settings */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRole={UserRole.USER}>
                    <ProfileSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* 11. Admin Login */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* 12. Admin Dashboard */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRole={UserRole.ADMIN}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* 13. Admin Manage Complaints */}
              <Route
                path="/admin/complaints"
                element={
                  <ProtectedRoute allowedRole={UserRole.ADMIN}>
                    <AdminComplaintsPage />
                  </ProtectedRoute>
                }
              />

              {/* 14. Admin Manage Users */}
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRole={UserRole.ADMIN}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </TicketProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
