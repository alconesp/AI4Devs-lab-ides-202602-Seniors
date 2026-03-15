import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('../services/authService', () => ({
  login: jest.fn(),
  getCurrentUser: jest.fn().mockRejectedValue(new Error('not authenticated')),
  logout: jest.fn(),
  clearStoredToken: jest.fn(),
  getStoredToken: jest.fn().mockReturnValue(null),
}));

import App from '../App';

test('renders login page for unauthenticated users', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
});
