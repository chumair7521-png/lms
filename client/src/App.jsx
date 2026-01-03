import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import Toast from './components/common/Toast';
import SplashScreen from './components/common/SplashScreen';
import PrivateRoute from './routes/PrivateRoute';
import RoleRoute from './routes/RoleRoute';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminCourses from './pages/Admin/AdminCourses';
import InstructorDashboard from './pages/Instructor/InstructorDashboard';
import StudentDashboard from './pages/Student/StudentDashboard';
import BrowseCourses from './pages/Student/BrowseCourses';
import MyCourses from './pages/Student/MyCourses';
import CourseLearning from './pages/Student/CourseLearning';
import CourseDetail from './pages/CourseDetail/CourseDetail';
import { useAuth } from './context/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'instructor') return <Navigate to="/instructor/dashboard" replace />;
    return <Navigate to="/student/dashboard" replace />;
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 57px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'url(https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2070)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        position: 'relative'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(0,200,83,0.3) 50%, rgba(255,255,255,0.8) 100%)',
          backdropFilter: 'blur(2px)'
        }}
      />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          padding: '2rem',
          maxWidth: '800px'
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            marginBottom: '1.5rem',
            fontWeight: '700',
            color: '#0A0A0A',
            letterSpacing: '-1px',
            lineHeight: '1.1'
          }}
        >
          Welcome to LMS
        </h1>
        <p
          style={{
            fontSize: 'clamp(1rem, 3vw, 1.5rem)',
            color: '#404040',
            marginBottom: '2.5rem',
            fontWeight: '400',
            lineHeight: '1.6'
          }}
        >
          Your gateway to online learning
        </p>
        <a href="/login">
          <button
            style={{
              padding: '0.7rem 2rem',
              background: '#00C853',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '0.875rem',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 8px rgba(0, 200, 83, 0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#00A344';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 4px 12px rgba(0, 200, 83, 0.4)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#00C853';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(0, 200, 83, 0.3)';
            }}
          >
            Get Started
          </button>
        </a>
      </div>
    </div>
  );
};

const Unauthorized = () => (
  <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
    <h1 style={{ fontSize: '3rem', color: '#D32F2F' }}>403</h1>
    <p style={{ fontSize: '1.125rem', color: '#404040' }}>
      Unauthorized Access
    </p>
  </div>
);

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Show splash screen on every app load/reload
    setShowSplash(true);
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <>
      <Header />
      <Toast />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AdminUsers />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AdminCourses />
            </RoleRoute>
          }
        />

        {/* Instructor Routes */}
        <Route
          path="/instructor/dashboard"
          element={
            <RoleRoute allowedRoles={['instructor']}>
              <InstructorDashboard />
            </RoleRoute>
          }
        />

        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <RoleRoute allowedRoles={['student']}>
              <StudentDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/student/courses"
          element={
            <RoleRoute allowedRoles={['student']}>
              <BrowseCourses />
            </RoleRoute>
          }
        />
        <Route
          path="/student/my-courses"
          element={
            <RoleRoute allowedRoles={['student']}>
              <MyCourses />
            </RoleRoute>
          }
        />
        <Route
          path="/student/courses/:id/learn"
          element={
            <RoleRoute allowedRoles={['student']}>
              <CourseLearning />
            </RoleRoute>
          }
        />

        {/* Course Detail Route - Accessible to all authenticated users */}
        <Route
          path="/courses/:id"
          element={
            <PrivateRoute>
              <CourseDetail />
            </PrivateRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
