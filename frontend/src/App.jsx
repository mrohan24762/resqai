import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenDashboard from './pages/CitizenDashboard';
import ReportDisasterPage from './pages/ReportDisasterPage';
import MyReportsPage from './pages/MyReportsPage';
import ReportDetailsPage from './pages/ReportDetailsPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminReportManagementPage from './pages/AdminReportManagementPage';
import AdminReportReviewPage from './pages/AdminReportReviewPage';
import IncidentMapPage from './pages/IncidentMapPage';
import EmergencyAuthorityDashboard from './pages/EmergencyAuthorityDashboard';
import ModelEvaluationPage from './pages/ModelEvaluationPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/map" element={<IncidentMapPage />} />

              {/* Citizen Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <CitizenDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportDisasterPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports/:id"
                element={
                  <ProtectedRoute>
                    <ReportDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminReportManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports/:id/review"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminReportReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evaluation"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ModelEvaluationPage />
                  </ProtectedRoute>
                }
              />

              {/* Emergency Authority Simulated Route */}
              <Route
                path="/authority/dashboard"
                element={
                  <ProtectedRoute requiredRole="emergency_authority">
                    <EmergencyAuthorityDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
