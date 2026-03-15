import '@testing-library/jest-dom';
import { createCandidate, createWorkExperience, uploadDocument, CandidateServiceError } from '../services/candidateService';

jest.mock('../services/authService', () => ({
  getStoredToken: jest.fn().mockReturnValue('test-token'),
  clearStoredToken: jest.fn()
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

const dispatchEventSpy = jest.spyOn(window, 'dispatchEvent');

beforeEach(() => {
  jest.clearAllMocks();
  dispatchEventSpy.mockImplementation(() => true);
});

describe('createCandidate', () => {
  const payload = {
    first_name: 'Jane',
    last_name: 'Doe',
    email: 'jane@example.com'
  };

  it('calls POST /api/candidates with correct endpoint and auth header', async () => {
    const candidateData = { id: 'cand-1', ...payload, created_at: '', updated_at: '' };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ success: true, data: candidateData })
    });

    const result = await createCandidate(payload);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/candidates'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' })
      })
    );
    expect(result).toEqual(candidateData);
  });

  it('throws CandidateServiceError with UNAUTHORIZED code on 401', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({})
    });

    await expect(createCandidate(payload)).rejects.toMatchObject({
      name: 'CandidateServiceError',
      code: 'UNAUTHORIZED'
    });
  });

  it('dispatches auth:unauthorized event on 401', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({})
    });

    await createCandidate(payload).catch(() => {});
    expect(dispatchEventSpy).toHaveBeenCalledWith(expect.objectContaining({ type: 'auth:unauthorized' }));
  });

  it('throws CandidateServiceError with VALIDATION code on 400', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: { code: 'VALIDATION_ERROR' } })
    });

    await expect(createCandidate(payload)).rejects.toMatchObject({
      name: 'CandidateServiceError',
      code: 'VALIDATION'
    });
  });

  it('throws CandidateServiceError with REQUEST_FAILED on network error', async () => {
    mockFetch.mockRejectedValueOnce(new TypeError('network error'));

    await expect(createCandidate(payload)).rejects.toMatchObject({
      name: 'CandidateServiceError',
      code: 'REQUEST_FAILED'
    });
  });
});

describe('createWorkExperience', () => {
  const payload = {
    company_name: 'Acme',
    title: 'Engineer',
    start_date: '2022-01-01'
  };

  it('calls POST /api/candidates/:id/experience with correct endpoint and auth header', async () => {
    const expData = { id: 'exp-1', candidate_id: 'cand-1', ...payload, created_at: '', updated_at: '' };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ success: true, data: expData })
    });

    const result = await createWorkExperience('cand-1', payload);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/candidates/cand-1/experience'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' })
      })
    );
    expect(result).toEqual(expData);
  });

  it('propagates errors from handleResponse', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });
    await expect(createWorkExperience('cand-1', payload)).rejects.toMatchObject({
      name: 'CandidateServiceError',
      code: 'REQUEST_FAILED'
    });
  });
});

describe('uploadDocument', () => {
  const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });

  it('calls POST /api/candidates/:id/documents with multipart/form-data and auth header', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ success: true, data: {} })
    });

    await uploadDocument('cand-1', file);

    const [url, options] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/api/candidates/cand-1/documents');
    expect(options.method).toBe('POST');
    expect((options.headers as Record<string, string>)['Authorization']).toBe('Bearer test-token');
    expect(options.body).toBeInstanceOf(FormData);
  });

  it('propagates errors from handleResponse', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });
    await expect(uploadDocument('cand-1', file)).rejects.toMatchObject({
      name: 'CandidateServiceError',
      code: 'REQUEST_FAILED'
    });
  });
});
