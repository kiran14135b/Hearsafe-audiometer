import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { setupOfflineSync } from './lib/offlineSync'

// Layouts & Pages — Health Worker
import HealthWorkerLayout from './components/health_worker/layout/HealthWorkerLayout'
import HealthWorkerDashboard from './pages/health_worker/HealthWorkerDashboard'
import HealthWorkerStudents from './pages/health_worker/HealthWorkerStudents'
import HealthWorkerScreenings from './pages/health_worker/HealthWorkerScreenings'
import HealthWorkerReports from './pages/health_worker/HealthWorkerReports'
import HealthWorkerSettings from './pages/health_worker/HealthWorkerSettings'
import HealthWorkerReferrals from './pages/health_worker/HealthWorkerReferrals'

// Educator Portal
import EducatorLayout from './components/educator/layout/EducatorLayout'
import EducatorDashboard from './pages/educator/EducatorDashboard'
import EducatorStudents from './pages/educator/EducatorStudents'
import EducatorScreenings from './pages/educator/EducatorScreenings'
import EducatorReports from './pages/educator/EducatorReports'
import EducatorSettings from './pages/educator/EducatorSettings'

// Student Portal
import StudentLayout from './components/student/layout/StudentLayout'
import StudentDashboard from './pages/student/StudentDashboard'
import StudentHealth from './pages/student/StudentHealth'
import StudentLearning from './pages/student/StudentLearning'
import StudentAchievements from './pages/student/StudentAchievements'
import StudentGames from './pages/student/StudentGames'
import StudentSettings from './pages/student/StudentSettings'

// Parent Portal
import ParentLayout from './components/parent/layout/ParentLayout'
import ParentDashboard from './pages/parent/ParentDashboard'
import ParentFamily from './pages/parent/ParentFamily'
import ParentRecommendations from './pages/parent/ParentRecommendations'
import ParentClinicFinder from './pages/parent/ParentClinicFinder'
import ParentScreenings from './pages/parent/ParentScreenings'
import ParentMessages from './pages/parent/ParentMessages'
import ParentSettings from './pages/parent/ParentSettings'

// ENT Doctor Portal
import DoctorLayout from './components/doctor/layout/DoctorLayout'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import DoctorPatients from './pages/doctor/DoctorPatients'
import DoctorAudiogram from './pages/doctor/DoctorAudiogram'
import DoctorReferrals from './pages/doctor/DoctorReferrals'
import DoctorAppointments from './pages/doctor/DoctorAppointments'
import DoctorDocumentation from './pages/doctor/DoctorDocumentation'
import DoctorMessages from './pages/doctor/DoctorMessages'
import DoctorSettings from './pages/doctor/DoctorSettings'

// System Admin Portal
import AdminLayout from './components/admin/layout/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminSchools from './pages/admin/AdminSchools'
import AdminWorkers from './pages/admin/AdminWorkers'
import AdminStudents from './pages/admin/AdminStudents'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminConfig from './pages/admin/AdminConfig'
import AdminUsers from './pages/admin/AdminUsers'
import AdminMonitoring from './pages/admin/AdminMonitoring'
import AdminAudit from './pages/admin/AdminAudit'

// Auth Pages
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import PendingApproval from './pages/auth/PendingApproval'

const queryClient = new QueryClient()

// Initialize offline sync listeners
setupOfflineSync(queryClient)

function RootRedirect() {
  const { profile, isLoading } = useAuth();

  if (isLoading) return null;

  if (!profile) return <Navigate to="/login" replace />;

  switch (profile.role) {
    case 'admin': return <Navigate to="/admin/dashboard" replace />;
    case 'health_worker': return <Navigate to="/health-worker" replace />;
    case 'educator': return <Navigate to="/educator/dashboard" replace />;
    case 'student': return <Navigate to="/student/dashboard" replace />;
    case 'parent': return <Navigate to="/parent/dashboard" replace />;
    case 'ent_doctor': return <Navigate to="/doctor/dashboard" replace />;
    default: return <Navigate to="/login" replace />;
  }
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Pending Approval Landing Page */}
            <Route path="/pending-approval" element={
                <ProtectedRoute>
                    <PendingApproval />
                </ProtectedRoute>
            } />

            {/* Root router */}
            <Route path="/" element={<RootRedirect />} />

            {/* Protected Routes: Health Worker Portal */}
            <Route
              path="/health-worker"
              element={
                <ProtectedRoute allowedRoles={['health_worker', 'admin']}>
                  <HealthWorkerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<HealthWorkerDashboard />} />
              <Route path="students" element={<HealthWorkerStudents />} />
              <Route path="screenings" element={<HealthWorkerScreenings />} />
              <Route path="referrals" element={<HealthWorkerReferrals />} />
              <Route path="reports" element={<HealthWorkerReports />} />
              <Route path="settings" element={<HealthWorkerSettings />} />
            </Route>

            {/* Protected Routes: Educator Portal */}
            <Route
              path="/educator"
              element={
                <ProtectedRoute allowedRoles={['educator', 'admin']}>
                  <EducatorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<EducatorDashboard />} />
              <Route path="students" element={<EducatorStudents />} />
              <Route path="screenings" element={<EducatorScreenings />} />
              <Route path="reports" element={<EducatorReports />} />
              <Route path="settings" element={<EducatorSettings />} />
            </Route>

            {/* Protected Routes: Student Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="health" element={<StudentHealth />} />
              <Route path="learning" element={<StudentLearning />} />
              <Route path="achievements" element={<StudentAchievements />} />
              <Route path="games" element={<StudentGames />} />
              <Route path="settings" element={<StudentSettings />} />
            </Route>

            {/* Protected Routes: System Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="schools" element={<AdminSchools />} />
              <Route path="workers" element={<AdminWorkers />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="config" element={<AdminConfig />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="monitoring" element={<AdminMonitoring />} />
              <Route path="audit" element={<AdminAudit />} />
            </Route>

            {/* Protected Routes: ENT Doctor Portal */}
            <Route
              path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['ent_doctor', 'admin']}>
                  <DoctorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DoctorDashboard />} />
              <Route path="patients" element={<DoctorPatients />} />
              <Route path="audiogram/:studentId?" element={<DoctorAudiogram />} />
              <Route path="referrals" element={<DoctorReferrals />} />
              <Route path="appointments" element={<DoctorAppointments />} />
              <Route path="documentation" element={<DoctorDocumentation />} />
              <Route path="messages" element={<DoctorMessages />} />
              <Route path="settings" element={<DoctorSettings />} />
            </Route>

            {/* Protected Routes: Parent Portal */}
            <Route
              path="/parent"
              element={
                <ProtectedRoute allowedRoles={['parent', 'admin']}>
                  <ParentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<ParentDashboard />} />
              <Route path="family" element={<ParentFamily />} />
              <Route path="recommendations" element={<ParentRecommendations />} />
              <Route path="clinics" element={<ParentClinicFinder />} />
              <Route path="screenings" element={<ParentScreenings />} />
              <Route path="messages" element={<ParentMessages />} />
              <Route path="settings" element={<ParentSettings />} />
            </Route>

            {/* Fallback 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
