import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

jest.mock('../services/authService', () => ({
  getCurrentUser: jest.fn().mockResolvedValue({
    id: 'user-1',
    email: 'recruiter@example.com',
    role: 'recruiter',
    displayName: 'Recruiter'
  }),
  logout: jest.fn(),
  getStoredToken: jest.fn().mockReturnValue('test-token'),
  clearStoredToken: jest.fn()
}));

jest.mock('../services/candidateService', () => ({
  ...jest.requireActual('../services/candidateService'),
  createCandidate: jest.fn(),
  createWorkExperience: jest.fn(),
  uploadDocument: jest.fn()
}));

import CreateCandidatePage from '../pages/CreateCandidatePage';
import { AuthProvider } from '../context/AuthContext';
import * as candidateService from '../services/candidateService';

function RecruiterDashboard() {
  return <div>Recruiter Dashboard</div>;
}

function renderPage() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/dashboard/recruiter/candidates/new']}>
        <Routes>
          <Route path="/dashboard/recruiter" element={<RecruiterDashboard />} />
          <Route path="/dashboard/recruiter/candidates/new" element={<CreateCandidatePage />} />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('CreateCandidatePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Required field validation', () => {
    it('shows validation errors when submitting with empty required fields', async () => {
      renderPage();

      const submitButton = await screen.findByRole('button', { name: /save candidate/i });
      fireEvent.click(submitButton);

      expect(await screen.findByText(/first name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/last name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });

    it('shows email validation error for invalid email', async () => {
      renderPage();

      const emailInput = await screen.findByLabelText(/email \*/i);
      await userEvent.type(emailInput, 'not-an-email');

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/please enter a valid email address/i)).toBeInTheDocument();
    });

    it('does not call API when validation fails', async () => {
      renderPage();

      fireEvent.click(await screen.findByRole('button', { name: /save candidate/i }));

      await screen.findByText(/first name must be at least 2 characters/i);
      expect(candidateService.createCandidate).not.toHaveBeenCalled();
    });
  });

  describe('Work experience rows', () => {
    it('adds a work experience row when clicking Add Experience', async () => {
      renderPage();

      const addButton = await screen.findByRole('button', { name: /add experience/i });
      fireEvent.click(addButton);

      expect(screen.getByLabelText(/company name \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/job title \*/i)).toBeInTheDocument();
    });

    it('removes a work experience row when clicking Remove', async () => {
      renderPage();

      fireEvent.click(await screen.findByRole('button', { name: /add experience/i }));
      expect(screen.getByLabelText(/company name \*/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /remove experience 1/i }));
      expect(screen.queryByLabelText(/company name \*/i)).not.toBeInTheDocument();
    });

    it('shows validation error when required experience fields are empty on submit', async () => {
      renderPage();

      // Fill required profile fields
      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      // Add experience row but leave it empty
      fireEvent.click(screen.getByRole('button', { name: /add experience/i }));

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/company name must be at least 2 characters/i)).toBeInTheDocument();
    });

    it('shows end date validation error when end date is before start date', async () => {
      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      fireEvent.click(screen.getByRole('button', { name: /add experience/i }));

      await userEvent.type(screen.getByLabelText(/company name \*/i), 'Acme');
      await userEvent.type(screen.getByLabelText(/job title \*/i), 'Engineer');
      fireEvent.change(screen.getByLabelText(/start date \*/i), { target: { value: '2023-06-01' } });
      fireEvent.change(screen.getByLabelText(/end date/i), { target: { value: '2022-01-01' } });

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/end date must be later than start date/i)).toBeInTheDocument();
    });
  });

  describe('File validation', () => {
    it('shows error when unsupported file type is selected', async () => {
      renderPage();

      const fileInput = await screen.findByLabelText(/cv \/ resume/i);
      const badFile = new File(['content'], 'resume.txt', { type: 'text/plain' });
      fireEvent.change(fileInput, { target: { files: [badFile] } });

      expect(await screen.findByText(/only pdf, doc, and docx files are accepted/i)).toBeInTheDocument();
    });

    it('shows error when file exceeds 10 MB', async () => {
      renderPage();

      const fileInput = await screen.findByLabelText(/cv \/ resume/i);
      const bigContent = new Uint8Array(11 * 1024 * 1024);
      const bigFile = new File([bigContent], 'big.pdf', { type: 'application/pdf' });
      Object.defineProperty(bigFile, 'size', { value: 11 * 1024 * 1024 });
      fireEvent.change(fileInput, { target: { files: [bigFile] } });

      expect(await screen.findByText(/file must be smaller than 10 mb/i)).toBeInTheDocument();
    });
  });

  describe('Loading state', () => {
    it('disables submit button and shows loading text while submitting', async () => {
      let resolveCreate: (val: unknown) => void;
      (candidateService.createCandidate as jest.Mock).mockReturnValue(
        new Promise((resolve) => { resolveCreate = resolve; })
      );

      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      const submitButton = screen.getByRole('button', { name: /saving/i });
      expect(submitButton).toBeDisabled();

      resolveCreate!({ id: 'cand-1', first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com', created_at: '', updated_at: '' });
    });
  });

  describe('Success behavior', () => {
    it('shows success banner and redirects after complete success', async () => {
      (candidateService.createCandidate as jest.Mock).mockResolvedValue({
        id: 'cand-1', first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com', created_at: '', updated_at: ''
      });

      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/candidate created successfully/i)).toBeInTheDocument();

      jest.advanceTimersByTime(2000);

      await screen.findByText('Recruiter Dashboard');
    });
  });

  describe('Partial failure behavior', () => {
    it('shows partial failure message when experience POST fails', async () => {
      (candidateService.createCandidate as jest.Mock).mockResolvedValue({
        id: 'cand-1', first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com', created_at: '', updated_at: ''
      });
      (candidateService.createWorkExperience as jest.Mock).mockRejectedValue(
        new candidateService.CandidateServiceError('REQUEST_FAILED', 'Server error')
      );

      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      // Add one experience entry
      fireEvent.click(screen.getByRole('button', { name: /add experience/i }));
      await userEvent.type(screen.getByLabelText(/company name \*/i), 'Acme');
      await userEvent.type(screen.getByLabelText(/job title \*/i), 'Engineer');
      fireEvent.change(screen.getByLabelText(/start date \*/i), { target: { value: '2022-01-01' } });

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/work experience.*could not be saved/i)).toBeInTheDocument();
      expect(screen.queryByText(/candidate created successfully/i)).not.toBeInTheDocument();
    });

    it('shows partial failure message when document upload fails', async () => {
      (candidateService.createCandidate as jest.Mock).mockResolvedValue({
        id: 'cand-1', first_name: 'Jane', last_name: 'Doe', email: 'jane@example.com', created_at: '', updated_at: ''
      });
      (candidateService.uploadDocument as jest.Mock).mockRejectedValue(
        new candidateService.CandidateServiceError('REQUEST_FAILED', 'Upload failed')
      );

      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      const fileInput = screen.getByLabelText(/cv \/ resume/i);
      const validFile = new File(['pdf content'], 'cv.pdf', { type: 'application/pdf' });
      fireEvent.change(fileInput, { target: { files: [validFile] } });

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      expect(await screen.findByText(/document upload failed/i)).toBeInTheDocument();
      expect(screen.queryByText(/candidate created successfully/i)).not.toBeInTheDocument();
    });
  });

  describe('401 session clear', () => {
    it('clears session and redirects to login on 401 during candidate creation', async () => {
      const { logout: mockLogout } = await import('../services/authService');
      (candidateService.createCandidate as jest.Mock).mockRejectedValue(
        new candidateService.CandidateServiceError('UNAUTHORIZED', 'Session expired', 401)
      );

      renderPage();

      await userEvent.type(await screen.findByLabelText(/first name \*/i), 'Jane');
      await userEvent.type(screen.getByLabelText(/last name \*/i), 'Doe');
      await userEvent.type(screen.getByLabelText(/email \*/i), 'jane@example.com');

      fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

      await screen.findByText('Login page');
    });
  });
});
