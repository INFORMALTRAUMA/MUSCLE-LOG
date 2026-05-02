import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardPage from './pages/dashboard';
import WorkoutPage from './pages/workout';
import WorkoutPlanPage from './pages/WorkoutPlanPage';
import PlansPage from './pages/plans';
import NotFoundPage from './pages/notfound';
import ErrorBoundary from './components/error-boundary';
import LandingPage from './pages/landing';
import LoginPage from './pages/login';
import RegisterPage from './pages/register';
import RegisterMobilePage from './pages/register-mobile';
import VerifyOTPPage from './pages/verify-otp';
import VerifySMSOTPPage from './pages/verify-sms-otp';
import SetPasswordPage from './pages/set-password';
import SetPasswordMobilePage from './pages/set-password-mobile';
import VerifyEmailPage from './pages/verify-email';
import ProgressPage from './pages/progress';
import MeasurementsPage from './pages/measurements';
import CompoundLiftsPage from './pages/compound-lifts';
import CompoundLiftProgressPage from './pages/compound-lift-progress';
import CompoundLiftTrainingPage from './pages/CompoundLiftTrainingPage';
import ForgotPasswordPage from './pages/forgot-password';
import ResetPasswordPage from './pages/reset-password';
import AdminLogin from './pages/admin-login';
import AdminProtectedRoute from './components/auth/AdminProtectedRoute';
import AdminDashboard from './pages/admin-dashboard';
import ProfilePage from './pages/profile';
import CompoundLiftPlanDetailPage from './pages/CompoundLiftPlanDetailPage';

function App() {
  console.log('App.jsx: App component rendering'); // DEBUG LOG
  // Fallback for missing root (should never happen)
  if (!document.getElementById('root')) {
    return <div>Root element not found!</div>;
  }
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Toaster 
            position="top-center"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#fff',
                border: '1px solid #4a43f9'
              }
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register-mobile" element={<RegisterMobilePage />} />
            <Route path="/verify-otp" element={<VerifyOTPPage />} />
            <Route path="/verify-sms-otp" element={<VerifySMSOTPPage />} />
            <Route path="/set-password" element={<SetPasswordPage />} />
            <Route path="/set-password-mobile" element={<SetPasswordMobilePage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
            
            {/* Protected routes */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/workout" element={
              <ProtectedRoute>
                <WorkoutPlanPage />
              </ProtectedRoute>
            } />
            <Route path="/workout/plan/:planId" element={
              <ProtectedRoute>
                <WorkoutPlanPage />
              </ProtectedRoute>
            } />
            <Route path="/plans" element={
              <ProtectedRoute>
                <PlansPage />
              </ProtectedRoute>
            } />
            <Route path="/compound-lifts" element={
              <ProtectedRoute>
                <CompoundLiftsPage />
              </ProtectedRoute>
            } />
            <Route path="/compound-lifts/:liftName" element={
              <ProtectedRoute>
                <CompoundLiftTrainingPage />
              </ProtectedRoute>
            } />
            <Route path="/compound-lift-progress" element={
              <ProtectedRoute>
                <CompoundLiftProgressPage />
              </ProtectedRoute>
            } />
            <Route path="/compound-lift-plan/:planId" element={
              <ProtectedRoute>
                <CompoundLiftPlanDetailPage />
              </ProtectedRoute>
            } />
            <Route path="/progress" element={
              <ProtectedRoute>
                <ProgressPage />
              </ProtectedRoute>
            } />
            <Route path="/measurements" element={
              <ProtectedRoute>
                <MeasurementsPage />
              </ProtectedRoute>
            } />
            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
