import React from 'react';
import { WorkExperienceEntry } from '../types/candidate';

export interface WorkExperienceRowError {
  company_name?: string;
  title?: string;
  start_date?: string;
  end_date?: string;
}

export type WorkExperienceErrors = Record<string, WorkExperienceRowError>;

interface WorkExperienceFieldsProps {
  entries: WorkExperienceEntry[];
  errors: WorkExperienceErrors;
  onChange: (entries: WorkExperienceEntry[]) => void;
  disabled?: boolean;
}

function emptyEntry(): WorkExperienceEntry {
  return {
    id: crypto.randomUUID(),
    company_name: '',
    title: '',
    start_date: '',
    end_date: '',
    description: ''
  };
}

export function validateWorkExperience(entries: WorkExperienceEntry[]): WorkExperienceErrors {
  const errors: WorkExperienceErrors = {};

  for (const entry of entries) {
    const rowErrors: WorkExperienceRowError = {};

    if (!entry.company_name.trim() || entry.company_name.trim().length < 2) {
      rowErrors.company_name = 'Company name must be at least 2 characters.';
    } else if (entry.company_name.trim().length > 255) {
      rowErrors.company_name = 'Company name must not exceed 255 characters.';
    }

    if (!entry.title.trim() || entry.title.trim().length < 2) {
      rowErrors.title = 'Job title must be at least 2 characters.';
    } else if (entry.title.trim().length > 255) {
      rowErrors.title = 'Job title must not exceed 255 characters.';
    }

    if (!entry.start_date) {
      rowErrors.start_date = 'Start date is required.';
    }

    if (entry.end_date && entry.start_date && entry.end_date <= entry.start_date) {
      rowErrors.end_date = 'End date must be later than start date.';
    }

    if (Object.keys(rowErrors).length > 0) {
      errors[entry.id] = rowErrors;
    }
  }

  return errors;
}

const WorkExperienceFields: React.FC<WorkExperienceFieldsProps> = ({ entries, errors, onChange, disabled }) => {
  function addEntry(): void {
    onChange([...entries, emptyEntry()]);
  }

  function removeEntry(id: string): void {
    onChange(entries.filter((e) => e.id !== id));
  }

  function updateEntry(id: string, field: keyof Omit<WorkExperienceEntry, 'id'>, value: string): void {
    onChange(entries.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  }

  return (
    <div className="work-experience-fields">
      <h3>Work Experience</h3>
      {entries.length === 0 && (
        <p className="work-experience-empty">No work experience added. Click "Add Experience" to add entries.</p>
      )}
      {entries.map((entry, index) => {
        const rowErrors = errors[entry.id] ?? {};
        const prefix = `exp-${entry.id}`;
        return (
          <div key={entry.id} className="work-experience-row">
            <div className="work-experience-row-header">
              <span className="work-experience-row-title">Experience {index + 1}</span>
              <button
                type="button"
                onClick={() => removeEntry(entry.id)}
                disabled={disabled}
                className="work-experience-remove"
                aria-label={`Remove experience ${index + 1}`}
              >
                Remove
              </button>
            </div>

            <div className="form-group">
              <label htmlFor={`${prefix}-company`}>Company Name *</label>
              <input
                id={`${prefix}-company`}
                type="text"
                value={entry.company_name}
                onChange={(e) => updateEntry(entry.id, 'company_name', e.target.value)}
                maxLength={255}
                disabled={disabled}
                aria-describedby={rowErrors.company_name ? `${prefix}-company-error` : undefined}
                aria-invalid={!!rowErrors.company_name}
              />
              {rowErrors.company_name && (
                <span id={`${prefix}-company-error`} role="alert" className="field-error">
                  {rowErrors.company_name}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor={`${prefix}-title`}>Job Title *</label>
              <input
                id={`${prefix}-title`}
                type="text"
                value={entry.title}
                onChange={(e) => updateEntry(entry.id, 'title', e.target.value)}
                maxLength={255}
                disabled={disabled}
                aria-describedby={rowErrors.title ? `${prefix}-title-error` : undefined}
                aria-invalid={!!rowErrors.title}
              />
              {rowErrors.title && (
                <span id={`${prefix}-title-error`} role="alert" className="field-error">
                  {rowErrors.title}
                </span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor={`${prefix}-start`}>Start Date *</label>
                <input
                  id={`${prefix}-start`}
                  type="date"
                  value={entry.start_date}
                  onChange={(e) => updateEntry(entry.id, 'start_date', e.target.value)}
                  disabled={disabled}
                  aria-describedby={rowErrors.start_date ? `${prefix}-start-error` : undefined}
                  aria-invalid={!!rowErrors.start_date}
                />
                {rowErrors.start_date && (
                  <span id={`${prefix}-start-error`} role="alert" className="field-error">
                    {rowErrors.start_date}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor={`${prefix}-end`}>End Date</label>
                <input
                  id={`${prefix}-end`}
                  type="date"
                  value={entry.end_date}
                  onChange={(e) => updateEntry(entry.id, 'end_date', e.target.value)}
                  disabled={disabled}
                  aria-describedby={rowErrors.end_date ? `${prefix}-end-error` : undefined}
                  aria-invalid={!!rowErrors.end_date}
                />
                {rowErrors.end_date && (
                  <span id={`${prefix}-end-error`} role="alert" className="field-error">
                    {rowErrors.end_date}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor={`${prefix}-description`}>Description</label>
              <textarea
                id={`${prefix}-description`}
                value={entry.description}
                onChange={(e) => updateEntry(entry.id, 'description', e.target.value)}
                maxLength={2000}
                rows={3}
                disabled={disabled}
              />
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={addEntry}
        disabled={disabled}
        className="btn-secondary"
      >
        + Add Experience
      </button>
    </div>
  );
};

export default WorkExperienceFields;
