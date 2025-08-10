import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import AdminPage from './pages/AdminPage';
import TeacherPage from './pages/TeacherPage';
import LoginPage from './pages/LoginPage';
import AuthContext from './context/AuthContext';
import './App.css';

function PrivateRoute({ children, allowedRoles }) {
  const { token, role, logout } = useContext(AuthContext);
  
  // Check if token exists and is valid
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  // Validate token format and expiration
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const isExpired = payload.exp * 1000 < Date.now();
    
    if (isExpired) {
      logout(); // Clear expired token
      return <Navigate to="/login" />;
    }
  } catch (error) {
    logout(); // Clear invalid token
    return <Navigate to="/login" />;
  }
  
  // Check role authorization
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/login" />;
  }
  
  return children;
}

function App() {
  return (
    <Router>
      <nav className="main-nav">
        <div className="nav-brand">
          <h1>Student Management System</h1>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route
          path="/admin"
          element={
            <PrivateRoute allowedRoles={['admin']}>
              <AdminPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/teacher"
          element={
            <PrivateRoute allowedRoles={['teacher']}>
              <TeacherPage />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Router>
  );
}

export default App;
