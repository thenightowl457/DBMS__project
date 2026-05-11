import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { io } from 'socket.io-client';

// Pages
import Login from './pages/Login';
import Register from './pages/Register'; // 1. IMPORT YOUR REGISTER PAGE
import Dashboard from './pages/Dashboard';
import LotMap from './pages/LotMap';
import Reservations from './pages/Reservations';
import AdminDashboard from './pages/AdminDashboard';
import SensorSimulator from './pages/SensorSimulator';
import Vehicles from './pages/Vehicles';

const LoadingScreen = () => (
  <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center">
    <div className="glass p-8 rounded-3xl border border-white/10 shadow-2xl">
      <p className="text-lg font-semibold">Preparing your workspace...</p>
    </div>
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

const DefaultRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
};

function App() {
  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('alert', (data) => {
      alert(`⚠️ SYSTEM ALERT: ${data.message}`);
    });
    return () => { socket.disconnect(); };
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/lots" element={<ProtectedRoute><LotMap /></ProtectedRoute>} />
          <Route path="/reservations" element={<ProtectedRoute><Reservations /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/sensor-sim" element={<ProtectedRoute><SensorSimulator /></ProtectedRoute>} />
          <Route path="/vehicles" element={<ProtectedRoute><Vehicles /></ProtectedRoute>} />

          <Route path="/" element={<DefaultRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;