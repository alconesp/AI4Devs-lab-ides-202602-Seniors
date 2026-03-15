import request from 'supertest';
import jwt from 'jsonwebtoken';

jest.mock('../services/candidateService', () => ({
  CandidateService: {
    getCandidates: jest.fn(),
    createCandidate: jest.fn(),
    getCandidateById: jest.fn(),
    updateCandidate: jest.fn(),
    deleteCandidate: jest.fn(),
  },
}));

jest.mock('../services/workExperienceService', () => ({
  WorkExperienceService: {
    getWorkExperiences: jest.fn(),
    createWorkExperience: jest.fn(),
    updateWorkExperience: jest.fn(),
    deleteWorkExperience: jest.fn(),
  },
}));

jest.mock('../services/documentService', () => ({
  DocumentService: {
    getDocuments: jest.fn(),
    createDocument: jest.fn(),
    getDocumentFile: jest.fn(),
    deleteDocument: jest.fn(),
  },
}));

import { app } from '../index';
import { CandidateService } from '../services/candidateService';
import { WorkExperienceService } from '../services/workExperienceService';
import { DocumentService } from '../services/documentService';

const TEST_JWT_SECRET = 'test-secret';

const createAuthToken = (role: string = 'recruiter'): string => {
  return jwt.sign(
    { id: 'user-1', email: 'recruiter@example.com', role },
    TEST_JWT_SECRET
  );
};

describe('API integration tests', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Authentication and authorization', () => {
    it('returns 401 when auth token is missing', async () => {
      const response = await request(app).get('/api/candidates');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('returns 403 when user role is not recruiter', async () => {
      const token = createAuthToken('candidate');
      const response = await request(app)
        .get('/api/candidates')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('Candidate endpoints', () => {
    it('lists candidates for authenticated recruiter', async () => {
      const token = createAuthToken();
      const candidates = [{ id: 'cand-1', first_name: 'Jane', last_name: 'Doe' }];
      (CandidateService.getCandidates as jest.Mock).mockResolvedValue(candidates);

      const response = await request(app)
        .get('/api/candidates')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(candidates);
    });

    it('creates candidate with valid payload', async () => {
      const token = createAuthToken();
      const payload = {
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane@example.com',
      };
      (CandidateService.createCandidate as jest.Mock).mockResolvedValue({ id: 'cand-1', ...payload });

      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(CandidateService.createCandidate).toHaveBeenCalledWith(payload);
    });
  });

  describe('Validation edge cases', () => {
    it('rejects invalid candidate email format', async () => {
      const token = createAuthToken();

      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', `Bearer ${token}`)
        .send({
          first_name: 'Jane',
          last_name: 'Doe',
          email: 'invalid-email',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('rejects candidate update payload without fields', async () => {
      const token = createAuthToken();

      const response = await request(app)
        .put('/api/candidates/cand-1')
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('rejects work experience when end_date is before start_date', async () => {
      const token = createAuthToken();

      const response = await request(app)
        .post('/api/candidates/cand-1/experience')
        .set('Authorization', `Bearer ${token}`)
        .send({
          company_name: 'Acme',
          title: 'Engineer',
          start_date: '2024-01-01',
          end_date: '2023-12-31',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('File upload functionality', () => {
    it('uploads valid PDF documents', async () => {
      const token = createAuthToken();
      (DocumentService.createDocument as jest.Mock).mockResolvedValue({
        id: 'doc-1',
        file_name: 'resume.pdf',
        file_type: 'application/pdf',
      });

      const response = await request(app)
        .post('/api/candidates/cand-1/documents')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', Buffer.from('dummy pdf content'), {
          filename: 'resume.pdf',
          contentType: 'application/pdf',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(DocumentService.createDocument).toHaveBeenCalled();
    });

    it('rejects unsupported file types', async () => {
      const token = createAuthToken();

      const response = await request(app)
        .post('/api/candidates/cand-1/documents')
        .set('Authorization', `Bearer ${token}`)
        .attach('file', Buffer.from('binary content'), {
          filename: 'script.exe',
          contentType: 'application/x-msdownload',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Work experience endpoints', () => {
    it('creates work experience with valid payload', async () => {
      const token = createAuthToken();
      const payload = {
        company_name: 'Acme Corp',
        title: 'Engineer',
        start_date: '2023-01-01',
      };
      (WorkExperienceService.createWorkExperience as jest.Mock).mockResolvedValue({
        id: 'exp-1',
        candidate_id: 'cand-1',
        ...payload,
      });

      const response = await request(app)
        .post('/api/candidates/cand-1/experience')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(WorkExperienceService.createWorkExperience).toHaveBeenCalledWith('cand-1', expect.any(Object));
    });
  });
});
