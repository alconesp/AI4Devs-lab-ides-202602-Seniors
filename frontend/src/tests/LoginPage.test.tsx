import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';

// Mock authService
jest.mock('../services/authService', () => ({
  login: jest.fn(),
  getCurrentUser: jest.fn().mockRejectedValue(new Error('not authenticated')),
  logout: jest.fn(),
  clearStoredToken: jest.fn(),
  getStoredToken: jest.fn().mockReturnValue(null)
}));

import LoginPage from '../pages/LoginPage';
import * as authService from '../services/authService';
import { AuthProvider } from '../context/AuthContext';

const mockAuthService = authService as jest.Mocked<typeof authService>;

function renderLoginPage() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (authService.getCurrentUser as jest.Mock).mockRejectedValue(new Error('not authenticated'));
  });

  it('renders email and password fields and sign in button', async () => {
    renderLoginPage();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('keeps submit button disabled when email is missing', async () => {
    renderLoginPage();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
    expect(mockAuthService.login).not.toHaveBeenCalled();
  });

  it('keeps submit button disabled when password is missing', async () => {
    renderLoginPage();
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
    expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
    expect(mockAuthService.login).not.toHaveBeenCalled();
  });

  it('shows generic error message on auth failure', async () => {
    (mockAuthService.login as jest.Mock).mockRejectedValue(new Error('INVALID_CREDENTIALS'));
    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrongpassword' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/invalid email or password/i);
    });
  });

  it('disables submit button while loading', async () => {
    let resolveFn: (value: any) => void;
    (mockAuthService.login as jest.Mock).mockImplementation(
      () => new Promise((resolve) => { resolveFn = resolve; })
    );

    renderLoginPage();
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('button')).toBeDisabled();
    });
  });
});
