import ToastHost from './components/ToastHost';
import ProfilePage from './pages/ProfilePage';
import AdminAnalytics from './pages/AdminAnalytics';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import OfficerDashboard from './pages/OfficerDashboard';

import ReportIssue from './pages/ReportIssue';
import MyComplaints from './pages/MyComplaints';
import CommunityIssues from './pages/CommunityIssues';
import TrackStatus from './pages/TrackStatus';

const publicPage = (element) => (
  <PublicLayout>{element}</PublicLayout>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastHost />
        <Routes>

          {/* Public Routes */}

          <Route path="/" element={publicPage(<Landing />)} />

          <Route
            path="/login"
            element={publicPage(<Login />)}
          />

          <Route
            path="/register"
            element={publicPage(<Register />)}
          />

          {/* Citizen Routes */}

          <Route
            path="/citizen"
            element={
              <ProtectedRoute role="citizen">
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/citizen/report"
            element={
              <ProtectedRoute role="citizen">
                <ReportIssue />
              </ProtectedRoute>
            }
          />

          <Route
            path="/citizen/my-complaints"
            element={
              <ProtectedRoute role="citizen">
                <MyComplaints />
              </ProtectedRoute>
            }
          />

          <Route
            path="/citizen/community"
            element={
              <ProtectedRoute role="citizen">
                <CommunityIssues />
              </ProtectedRoute>
            }
          />

          <Route
            path="/citizen/track"
            element={
              <ProtectedRoute role="citizen">
                <TrackStatus />
              </ProtectedRoute>
            }
          />

          <Route
            path="/citizen/:section"
            element={<Navigate to="/citizen" replace />}
          />

          {/* Admin Routes */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard
                  key="overview"
                  section="overview"
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/officers"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard
                  key="officers"
                  section="officers"
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard
                  key="complaints"
                  section="complaints"
                />
              </ProtectedRoute>
            }
          />

          <Route
  path="/admin/analytics"
  element={
    <ProtectedRoute role="admin">
      <AdminAnalytics />
    </ProtectedRoute>
  }
/>

          <Route
            path="/admin/:section"
            element={<Navigate to="/admin" replace />}
          />

          {/* Officer Routes */}

          <Route
            path="/officer"
            element={
              <ProtectedRoute role="departmentOfficer">
                <OfficerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
  path="/officer/:section"
  element={
    <ProtectedRoute role="departmentOfficer">
      <OfficerDashboard />
    </ProtectedRoute>
  }
/>

          {/* Fallback Route */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        
          <Route
            path="/citizen/profile"
            element={
              <ProtectedRoute role="citizen">
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/profile"
            element={
              <ProtectedRoute role="admin">
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/officer/profile"
            element={
              <ProtectedRoute role="departmentOfficer">
                <ProfilePage />
              </ProtectedRoute>
            }
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}