import React from 'react';
import { CandidateFormData } from '../types/candidate';

export interface CandidateFormErrors {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  headline?: string;
  summary?: string;
}

export function validateCandidateForm(data: CandidateFormData): CandidateFormErrors {
  const errors: CandidateFormErrors = {};

  if (!data.first_name.trim() || data.first_name.trim().length < 2) {
    errors.first_name = 'First name must be at least 2 characters.';
  } else if (data.first_name.trim().length > 100) {
    errors.first_name = 'First name must not exceed 100 characters.';
  }

  if (!data.last_name.trim() || data.last_name.trim().length < 2) {
    errors.last_name = 'Last name must be at least 2 characters.';
  } else if (data.last_name.trim().length > 100) {
    errors.last_name = 'Last name must not exceed 100 characters.';
  }

  if (!data.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (data.headline.length > 200) {
    errors.headline = 'Headline must not exceed 200 characters.';
  }

  if (data.summary.length > 2000) {
    errors.summary = 'Summary must not exceed 2000 characters.';
  }

  return errors;
}

interface CandidateFormProps {
  data: CandidateFormData;
  errors: CandidateFormErrors;
  onChange: (data: CandidateFormData) => void;
  disabled?: boolean;
}

const CandidateForm: React.FC<CandidateFormProps> = ({ data, errors, onChange, disabled }) => {
  function update(field: keyof CandidateFormData, value: string): void {
    onChange({ ...data, [field]: value });
  }

  return (
    <div className="candidate-form-section">
      <h3>Candidate Profile</h3>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="first_name">First Name *</label>
          <input
            id="first_name"
            type="text"
            value={data.first_name}
            onChange={(e) => update('first_name', e.target.value)}
            maxLength={100}
            disabled={disabled}
            aria-describedby={errors.first_name ? 'first_name-error' : undefined}
            aria-invalid={!!errors.first_name}
            autoComplete="given-name"
          />
          {errors.first_name && (
            <span id="first_name-error" role="alert" className="field-error">
              {errors.first_name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="last_name">Last Name *</label>
          <input
            id="last_name"
            type="text"
            value={data.last_name}
            onChange={(e) => update('last_name', e.target.value)}
            maxLength={100}
            disabled={disabled}
            aria-describedby={errors.last_name ? 'last_name-error' : undefined}
            aria-invalid={!!errors.last_name}
            autoComplete="family-name"
          />
          {errors.last_name && (
            <span id="last_name-error" role="alert" className="field-error">
              {errors.last_name}
            </span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          id="email"
          type="email"
          value={data.email}
          onChange={(e) => update('email', e.target.value)}
          maxLength={254}
          disabled={disabled}
          aria-describedby={errors.email ? 'email-error' : undefined}
          aria-invalid={!!errors.email}
          autoComplete="email"
        />
        {errors.email && (
          <span id="email-error" role="alert" className="field-error">
            {errors.email}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          type="tel"
          value={data.phone}
          onChange={(e) => update('phone', e.target.value)}
          maxLength={20}
          disabled={disabled}
          aria-describedby={errors.phone ? 'phone-error' : undefined}
          aria-invalid={!!errors.phone}
          autoComplete="tel"
          placeholder="+34600111222"
        />
        {errors.phone && (
          <span id="phone-error" role="alert" className="field-error">
            {errors.phone}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="headline">Headline</label>
        <input
          id="headline"
          type="text"
          value={data.headline}
          onChange={(e) => update('headline', e.target.value)}
          maxLength={200}
          disabled={disabled}
          aria-describedby={errors.headline ? 'headline-error' : undefined}
          aria-invalid={!!errors.headline}
          placeholder="e.g. Senior Backend Engineer"
        />
        {errors.headline && (
          <span id="headline-error" role="alert" className="field-error">
            {errors.headline}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="summary">Summary</label>
        <textarea
          id="summary"
          value={data.summary}
          onChange={(e) => update('summary', e.target.value)}
          maxLength={2000}
          rows={5}
          disabled={disabled}
          aria-describedby={errors.summary ? 'summary-error' : undefined}
          aria-invalid={!!errors.summary}
        />
        {errors.summary && (
          <span id="summary-error" role="alert" className="field-error">
            {errors.summary}
          </span>
        )}
      </div>
    </div>
  );
};

export default CandidateForm;
