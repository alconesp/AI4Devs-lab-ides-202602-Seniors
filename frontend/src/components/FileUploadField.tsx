import React, { useRef } from 'react';

const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const ACCEPTED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

interface FileUploadFieldProps {
  file: File | null;
  error: string | null;
  onChange: (file: File | null, error: string | null) => void;
  disabled?: boolean;
}

const FileUploadField: React.FC<FileUploadFieldProps> = ({ file, error, onChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const selected = e.target.files?.[0] ?? null;

    if (!selected) {
      onChange(null, null);
      return;
    }

    if (!ACCEPTED_MIME_TYPES.includes(selected.type)) {
      onChange(null, 'Only PDF, DOC, and DOCX files are accepted.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      onChange(null, 'File must be smaller than 10 MB.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    onChange(selected, null);
  }

  function handleClear(): void {
    onChange(null, null);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="file-upload-field">
      <label htmlFor="cv-upload">CV / Resume (optional)</label>
      <p className="file-upload-hint">Accepted formats: PDF, DOC, DOCX. Maximum size: 10 MB.</p>
      {!file ? (
        <input
          ref={inputRef}
          id="cv-upload"
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(',')}
          onChange={handleFileChange}
          disabled={disabled}
          aria-describedby={error ? 'cv-upload-error' : undefined}
        />
      ) : (
        <div className="file-upload-selected">
          <span className="file-upload-name">{file.name}</span>
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="file-upload-clear"
            aria-label="Remove selected file"
          >
            Remove
          </button>
        </div>
      )}
      {error && (
        <span id="cv-upload-error" role="alert" className="field-error">
          {error}
        </span>
      )}
    </div>
  );
};

export default FileUploadField;
