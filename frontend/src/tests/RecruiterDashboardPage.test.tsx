import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

jest.mock('../services/authService', () => ({
  getCurrentUser: jest.fn().mockResolvedValue({
    id: 'recruiter-1',
    email: 'recruiter@example.com',
    role: 'recruiter',
    displayName: 'Alice Recruiter'
  }),
  logout: jest.fn(),
  getStoredToken: jest.fn().mockReturnValue('test-token'),
  clearStoredToken: jest.fn()
}));

import RecruiterDashboardPage from '../pages/RecruiterDashboardPage';
import { AuthProvider } from '../context/AuthContext';

function CreateCandidate() {
  return <div>Create Candidate Page</div>;
}

function renderDashboard() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/dashboard/recruiter']}>
        <Routes>
          <Route path="/dashboard/recruiter" element={<RecruiterDashboardPage />} />
          <Route path="/dashboard/recruiter/candidates/new" element={<CreateCandidate />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('RecruiterDashboardPage', () => {
  it('displays the Add Candidate CTA', async () => {
    renderDashboard();

    const cta = await screen.findByRole('button', { name: /add candidate/i });
    expect(cta).toBeInTheDocument();
  });

  it('Add Candidate CTA links to /dashboard/recruiter/candidates/new', async () => {
    renderDashboard();

    const cta = await screen.findByRole('button', { name: /add candidate/i });
    expect(cta).toHaveAttribute('href', '/dashboard/recruiter/candidates/new');
  });

  it('shows recruiter display name', async () => {
    renderDashboard();

    expect(await screen.findByText(/alice recruiter/i)).toBeInTheDocument();
  });
});
