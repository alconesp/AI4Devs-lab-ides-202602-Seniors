import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RecruiterDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1>Recruiter Dashboard</h1>
        <button type="button" onClick={logout} className="btn-ghost">
          Sign out
        </button>
      </div>

      <div className="dashboard-welcome">
        <p>Welcome back, {user?.displayName ?? 'Recruiter'}.</p>
      </div>

      <div className="dashboard-actions">
        <Link
          to="/dashboard/recruiter/candidates/new"
          className="btn-primary dashboard-cta"
          role="button"
        >
          + Add Candidate
        </Link>
      </div>
    </div>
  );
};

export default RecruiterDashboardPage;
