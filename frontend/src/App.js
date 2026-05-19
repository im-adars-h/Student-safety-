import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './Login';
import Register from './Register';
import AdminLogin from './AdminLogin';
import ReportIncident from './ReportIncident';
import StudentHistory from './StudentHistory';
import CampusResources from './CampusResources';
import Dashboard from './Dashboard';
import Navbar from './Navbar';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'authority' ? "/admin/dashboard" : "/report"} />;
  }
  
  return children;
};

// Layout component to selectively show Navbar
const Layout = ({ children, hideNavbar }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      {!hideNavbar && <Navbar />}
      <div className="animate-in fade-in duration-500">
        {children}
      </div>
    </div>
  );
};

const Home = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return user.role === 'authority' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/report" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin" element={<Navigate to="/admin/login" />} />
          <Route path="/admin/login" element={
            <Layout hideNavbar={true}>
              <AdminLogin />
            </Layout>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute role="authority">
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Student/Public Routes */}
          <Route path="/login" element={
            <Layout hideNavbar={true}>
              <Login />
            </Layout>
          } />
          <Route path="/register" element={
            <Layout hideNavbar={true}>
              <Register />
            </Layout>
          } />
          
          <Route path="/report" element={
            <ProtectedRoute role="student">
              <Layout>
                <ReportIncident />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/history" element={
            <ProtectedRoute role="student">
              <Layout>
                <StudentHistory />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/resources" element={
            <ProtectedRoute>
              <Layout>
                <CampusResources />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/" element={<Home />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
