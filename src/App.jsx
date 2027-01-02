import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { PatientProvider } from '@/contexts/PatientContext';
import { ClinicalDataProvider } from '@/contexts/ClinicalDataContext';
import { VideoProvider } from '@/contexts/VideoContext';
import { ExerciseAssignmentProvider } from '@/contexts/ExerciseAssignmentContext';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoginPage } from '@/pages/auth/LoginPage';

// Admin pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { PatientsPage } from '@/pages/admin/PatientsPage';
import { ClinicalReportsPage } from '@/pages/admin/ClinicalReportsPage';
import { LiveExerciseAnalysisPage } from '@/pages/admin/LiveExerciseAnalysisPage';
import { MovementAssessmentPage } from '@/pages/admin/MovementAssessmentPage';
import { SessionHistoryPage } from '@/pages/admin/SessionHistoryPage';
import { AIAnalysisPage } from '@/pages/admin/AIAnalysisPage';
import { VideoAnalysisPage } from '@/pages/admin/VideoAnalysisPage';
import { ExercisesPage } from '@/pages/admin/ExercisesPage';
import { AssignExercisePage } from '@/pages/admin/AssignExercisePage';
import { RehabPlansPage } from '@/pages/admin/RehabPlansPage';
import { IoTMonitoringPage } from '@/pages/admin/IoTMonitoringPage';
import { XrayAnalysisPage } from '@/pages/admin/XrayAnalysisPage';

// Patient pages
import { PatientDashboard } from '@/pages/patient/PatientDashboard';
import { PatientProfilePage } from '@/pages/patient/PatientProfilePage';
import { MyAssignedExercisesPage } from '@/pages/patient/MyAssignedExercisesPage';
import { AIExerciseAssistantPage } from '@/pages/patient/AIExerciseAssistantPage';
import { PatientProgressPage } from '@/pages/patient/PatientProgressPage';

// Shared pages
import { AppointmentsPage } from '@/pages/shared/AppointmentsPage';
import { ReportsPage } from '@/pages/shared/ReportsPage';
import { NotificationsPage } from '@/pages/shared/NotificationsPage';
import { SettingsPage } from '@/pages/shared/SettingsPage';
import { VideoHistoryPage } from '@/pages/shared/VideoHistoryPage';
import { VideoResultsPage } from '@/pages/shared/VideoResultsPage';

function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRole && user?.role !== allowedRole) {
    return (
      <Navigate
        to={user?.role === 'admin' ? '/admin/dashboard' : '/patient/dashboard'}
        replace
      />
    );
  }
  return children;
}

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user?.role === 'admin' ? '/admin/dashboard' : '/patient/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PatientProvider>
          <ClinicalDataProvider>
            <VideoProvider>
              <ExerciseAssignmentProvider>
                <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Admin / Physiotherapist routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <DashboardLayout role="admin" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="patients" element={<PatientsPage />} />
                <Route path="clinical-reports" element={<ClinicalReportsPage />} />
                <Route path="live-analysis" element={<LiveExerciseAnalysisPage />} />
                <Route path="movement-assessment" element={<MovementAssessmentPage />} />
                <Route path="session-history" element={<SessionHistoryPage />} />
                <Route path="ai-analysis" element={<AIAnalysisPage audience="admin" />} />
                <Route path="video-analysis" element={<VideoAnalysisPage />} />
                <Route path="video-history" element={<VideoHistoryPage role="admin" />} />
                <Route path="video-results/:videoId" element={<VideoResultsPage role="admin" />} />
                <Route path="exercises" element={<ExercisesPage role="admin" />} />
                <Route path="assign-exercise" element={<AssignExercisePage />} />
                <Route path="rehab-plans" element={<RehabPlansPage />} />
                <Route path="iot-monitoring" element={<IoTMonitoringPage audience="admin" />} />
                <Route path="xray-analysis" element={<XrayAnalysisPage />} />
                <Route path="appointments" element={<AppointmentsPage role="admin" />} />
                <Route path="reports" element={<ReportsPage role="admin" />} />
                <Route path="notifications" element={<NotificationsPage role="admin" />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Patient routes */}
              <Route
                path="/patient"
                element={
                  <ProtectedRoute allowedRole="patient">
                    <DashboardLayout role="patient" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/patient/dashboard" replace />} />
                <Route path="dashboard" element={<PatientDashboard />} />
                <Route path="profile" element={<PatientProfilePage />} />
                <Route path="exercises" element={<ExercisesPage role="patient" />} />
                <Route path="assigned-exercises" element={<MyAssignedExercisesPage />} />
                <Route path="ai-assistant" element={<AIExerciseAssistantPage />} />
                <Route path="video-history" element={<VideoHistoryPage role="patient" />} />
                <Route path="video-results/:videoId" element={<VideoResultsPage role="patient" />} />
                <Route path="posture-analysis" element={<AIAnalysisPage audience="patient" />} />
                <Route path="progress" element={<PatientProgressPage />} />
                <Route path="wearables" element={<IoTMonitoringPage audience="patient" />} />
                <Route path="appointments" element={<AppointmentsPage role="patient" />} />
                <Route path="reports" element={<ReportsPage role="patient" />} />
                <Route path="notifications" element={<NotificationsPage role="patient" />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<RootRedirect />} />
            </Routes>
                </BrowserRouter>
              </ExerciseAssignmentProvider>
            </VideoProvider>
          </ClinicalDataProvider>
        </PatientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
