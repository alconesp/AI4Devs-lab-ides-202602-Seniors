import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Mock authService before imports that trigger it
jest.mock('../services/authService', () => ({
  getCurrentUser: jest.fn(),
  logout: jest.fn(),
  getStoredToken: jest.fn().mockReturnValue(null),
  clearStoredToken: jest.fn()
}));

import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import * as authService from '../services/authService';

function Protected() {
  return <div>Protected content</div>;
}

function Login() {
  return <div>Login page</div>;
}

function renderWithAuth(initialPath: string, allowedRoles?: string[]) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
            <Route path="/dashboard" element={<Protected />} />
            <Route path="/dashboard/admin" element={<Protected />} />
            <Route path="/dashboard/recruiter/candidates/new" element={<Protected />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redirects unauthenticated user to /login', async () => {
    (authService.getCurrentUser as jest.Mock).mockRejectedValue(new Error('not authenticated'));

    renderWithAuth('/dashboard');

    // After auth resolves, user should land on login
    await screen.findByText('Login page');
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('renders protected content when user is authenticated', async () => {
    (authService.getCurrentUser as jest.Mock).mockResolvedValue({
      id: 'user-1',
      email: 'admin@example.com',
      role: 'admin',
      displayName: 'Platform Admin'
    });

    renderWithAuth('/dashboard');

    await screen.findByText('Protected content');
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated user from nested protected route to /login', async () => {
    (authService.getCurrentUser as jest.Mock).mockRejectedValue(new Error('not authenticated'));

    renderWithAuth('/dashboard/admin');

    await screen.findByText('Login page');
  });

  it('renders protected content when user role is in allowedRoles', async () => {
    (authService.getCurrentUser as jest.Mock).mockResolvedValue({
      id: 'user-2',
      email: 'recruiter@example.com',
      role: 'recruiter',
      displayName: 'Recruiter'
    });

    renderWithAuth('/dashboard/recruiter/candidates/new', ['recruiter', 'admin']);

    await screen.findByText('Protected content');
    expect(screen.queryByText('Access Denied')).not.toBeInTheDocument();
  });

  it('shows permission-denied message when authenticated user role is not in allowedRoles', async () => {
    (authService.getCurrentUser as jest.Mock).mockResolvedValue({
      id: 'user-3',
      email: 'candidate@example.com',
      role: 'candidate',
      displayName: 'Candidate User'
    });

    renderWithAuth('/dashboard/recruiter/candidates/new', ['recruiter', 'admin']);

    await screen.findByText('Access Denied');
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('does not check roles when allowedRoles is not provided', async () => {
    (authService.getCurrentUser as jest.Mock).mockResolvedValue({
      id: 'user-4',
      email: 'candidate@example.com',
      role: 'candidate',
      displayName: 'Candidate User'
    });

    renderWithAuth('/dashboard');

    await screen.findByText('Protected content');
  });
});
