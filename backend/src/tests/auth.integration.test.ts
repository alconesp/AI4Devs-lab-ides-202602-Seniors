import request from 'supertest';
import jwt from 'jsonwebtoken';

jest.mock('../services/authService', () => ({
  login: jest.fn(),
  getUserById: jest.fn()
}));

// After mocks
import { app } from '../index';
import * as authService from '../services/authService';

const mockAuthService = authService as jest.Mocked<typeof authService>;
const TEST_SECRET = 'test-jwt-secret';

describe('Auth API integration tests', () => {
  const mockUser = {
    id: 'user-1',
    email: 'recruiter@example.com',
    role: 'recruiter',
    displayName: 'Platform Recruiter'
  };

  const mockLoginResponse = {
    accessToken: 'mock-token',
    tokenType: 'Bearer' as const,
    expiresIn: 3600,
    user: mockUser
  };

  beforeAll(() => {
    process.env.JWT_SECRET = TEST_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('returns 200 with token on valid credentials', async () => {
      mockAuthService.login.mockResolvedValue(mockLoginResponse);

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'recruiter@example.com', password: 'CorrectPassword' });

      expect(response.status).toBe(200);
      expect(response.body.accessToken).toBe('mock-token');
      expect(response.body.tokenType).toBe('Bearer');
      expect(response.body.user.email).toBe('recruiter@example.com');
      expect(response.body.user.role).toBe('recruiter');
    });

    it('returns 401 on invalid credentials', async () => {
      const { ApiError, ErrorCodes } = await import('../types/error');
      mockAuthService.login.mockRejectedValue(
        new ApiError(ErrorCodes.INVALID_CREDENTIALS, 'Invalid email or password', 401)
      );

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'recruiter@example.com', password: 'WrongPassword' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('returns 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ password: 'SomePassword' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 when password is missing', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'recruiter@example.com' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('returns 400 when email format is invalid', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: 'SomePassword' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 200 with user data on valid token', async () => {
      mockAuthService.getUserById.mockResolvedValue(mockUser);
      const token = jwt.sign(
        { id: 'user-1', email: 'recruiter@example.com', role: 'recruiter' },
        TEST_SECRET
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe('user-1');
      expect(response.body.email).toBe('recruiter@example.com');
    });

    it('returns 401 when no token is provided', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('returns 401 on invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

