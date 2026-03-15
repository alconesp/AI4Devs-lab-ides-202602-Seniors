import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RecruiterDashboardPage from './pages/RecruiterDashboardPage';
import CreateCandidatePage from './pages/CreateCandidatePage';
import './App.css';

function Dashboard(): JSX.Element {
  return <div><h1>Dashboard</h1></div>;
}

function App(): JSX.Element {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/admin" element={<Dashboard />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['recruiter', 'admin']} />}>
            <Route path="/dashboard/recruiter" element={<RecruiterDashboardPage />} />
            <Route path="/dashboard/recruiter/candidates/new" element={<CreateCandidatePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

