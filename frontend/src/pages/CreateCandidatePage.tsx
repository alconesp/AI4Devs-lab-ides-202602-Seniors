import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CandidateForm, { CandidateFormErrors, validateCandidateForm } from '../components/CandidateForm';
import WorkExperienceFields, { WorkExperienceErrors, validateWorkExperience } from '../components/WorkExperienceFields';
import FileUploadField from '../components/FileUploadField';
import * as candidateService from '../services/candidateService';
import { CandidateFormData, WorkExperienceEntry } from '../types/candidate';

const EMPTY_PROFILE: CandidateFormData = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  headline: '',
  summary: ''
};

type SubmitState =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success' }
  | { type: 'partial'; messages: string[] }
  | { type: 'error'; message: string };

const CreateCandidatePage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<CandidateFormData>(EMPTY_PROFILE);
  const [profileErrors, setProfileErrors] = useState<CandidateFormErrors>({});
  const [experiences, setExperiences] = useState<WorkExperienceEntry[]>([]);
  const [experienceErrors, setExperienceErrors] = useState<WorkExperienceErrors>({});
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({ type: 'idle' });

  const isSubmitting = submitState.type === 'submitting';

  // Redirect to dashboard after success
  useEffect(() => {
    if (submitState.type === 'success') {
      const timer = setTimeout(() => navigate('/dashboard/recruiter'), 2000);
      return () => clearTimeout(timer);
    }
  }, [submitState.type, navigate]);

  function handleFileChange(file: File | null, error: string | null): void {
    setCvFile(file);
    setCvError(error);
  }

  function hasValidationErrors(pErrors: CandidateFormErrors, expErrors: WorkExperienceErrors): boolean {
    return Object.keys(pErrors).length > 0 || Object.keys(expErrors).length > 0;
  }

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();

    // Client-side validation
    const pErrors = validateCandidateForm(profile);
    const expErrors = validateWorkExperience(experiences);

    setProfileErrors(pErrors);
    setExperienceErrors(expErrors);

    if (hasValidationErrors(pErrors, expErrors) || cvError) {
      return;
    }

    setSubmitState({ type: 'submitting' });

    // Phase 1: create candidate profile
    let candidateId: string;
    try {
      const payload = {
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
        email: profile.email.trim(),
        ...(profile.phone.trim() ? { phone: profile.phone.trim() } : {}),
        ...(profile.headline.trim() ? { headline: profile.headline.trim() } : {}),
        ...(profile.summary.trim() ? { summary: profile.summary.trim() } : {})
      };
      const candidate = await candidateService.createCandidate(payload);
      candidateId = candidate.id;
    } catch (err) {
      if (err instanceof candidateService.CandidateServiceError && err.code === 'UNAUTHORIZED') {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      const message =
        err instanceof candidateService.CandidateServiceError
          ? err.message
          : 'An unexpected error occurred. Please try again.';
      setSubmitState({ type: 'error', message });
      return;
    }

    const partialMessages: string[] = [];

    // Phase 2: create work experience entries sequentially
    for (const entry of experiences) {
      try {
        const expPayload = {
          company_name: entry.company_name.trim(),
          title: entry.title.trim(),
          start_date: entry.start_date,
          ...(entry.end_date ? { end_date: entry.end_date } : {}),
          ...(entry.description.trim() ? { description: entry.description.trim() } : {})
        };
        await candidateService.createWorkExperience(candidateId, expPayload);
      } catch (err) {
        if (err instanceof candidateService.CandidateServiceError && err.code === 'UNAUTHORIZED') {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        partialMessages.push(
          'The candidate profile was saved, but some work experience entries could not be saved. Please add them again later.'
        );
        break; // stop on first experience failure
      }
    }

    // Phase 3: upload CV document
    if (cvFile) {
      try {
        await candidateService.uploadDocument(candidateId, cvFile);
      } catch (err) {
        if (err instanceof candidateService.CandidateServiceError && err.code === 'UNAUTHORIZED') {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        partialMessages.push(
          'The candidate profile was saved, but the document upload failed. Please try uploading the CV again later.'
        );
      }
    }

    if (partialMessages.length > 0) {
      setSubmitState({ type: 'partial', messages: partialMessages });
    } else {
      setSubmitState({ type: 'success' });
    }
  }

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <Link to="/dashboard/recruiter" className="back-link">
          ← Back to Dashboard
        </Link>
        <h1>Add New Candidate</h1>
      </div>

      {submitState.type === 'success' && (
        <div role="status" className="banner banner-success">
          Candidate created successfully! Redirecting to dashboard…
        </div>
      )}

      {submitState.type === 'partial' && (
        <div role="alert" className="banner banner-warning">
          <strong>Partially saved:</strong>
          <ul>
            {submitState.messages.map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
          <Link to="/dashboard/recruiter">Return to Dashboard</Link>
        </div>
      )}

      {submitState.type === 'error' && (
        <div role="alert" className="banner banner-error">
          {submitState.message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="create-candidate-form">
        <CandidateForm
          data={profile}
          errors={profileErrors}
          onChange={setProfile}
          disabled={isSubmitting}
        />

        <hr className="form-section-divider" />

        <WorkExperienceFields
          entries={experiences}
          errors={experienceErrors}
          onChange={setExperiences}
          disabled={isSubmitting}
        />

        <hr className="form-section-divider" />

        <FileUploadField
          file={cvFile}
          error={cvError}
          onChange={handleFileChange}
          disabled={isSubmitting}
        />

        <div className="form-actions">
          <button
            type="submit"
            disabled={isSubmitting || submitState.type === 'success'}
            className="btn-primary"
          >
            {isSubmitting ? 'Saving…' : 'Save Candidate'}
          </button>
          <Link to="/dashboard/recruiter" className="btn-cancel">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default CreateCandidatePage;
