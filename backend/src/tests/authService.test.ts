import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Mock prisma (default export from index)
const mockPrisma = {
  user: {
    findUnique: jest.fn()
  }
};

jest.mock('../index', () => mockPrisma);
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

import { login, getUserById } from '../services/authService';
import { ApiError } from '../types/error';

const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;
const mockJwt = jwt as jest.Mocked<typeof jwt>;

describe('authService', () => {
  const mockUser = {
    id: 'user-1',
    email: 'recruiter@example.com',
    password_hash: '$2b$12$hashedpassword',
    role: 'recruiter',
    display_name: 'Platform Recruiter',
    created_at: new Date()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  describe('login', () => {
    it('returns token and user on valid credentials', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(true as never);
      (mockJwt.sign as jest.Mock).mockReturnValue('signed-token' as never);

      const result = await login('recruiter@example.com', 'CorrectPassword');

      expect(result.accessToken).toBe('signed-token');
      expect(result.tokenType).toBe('Bearer');
      expect(result.user.id).toBe('user-1');
      expect(result.user.role).toBe('recruiter');
      expect(result.user.displayName).toBe('Platform Recruiter');
    });

    it('throws 401 when password is invalid', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(false as never);

      await expect(login('recruiter@example.com', 'WrongPassword')).rejects.toMatchObject({
        statusCode: 401,
        code: 'INVALID_CREDENTIALS'
      });
    });

    it('throws 401 when user does not exist (no user enumeration)', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(false as never);

      await expect(login('unknown@example.com', 'AnyPassword')).rejects.toMatchObject({
        statusCode: 401,
        code: 'INVALID_CREDENTIALS'
      });
    });

    it('throws 500 when JWT_SECRET is not configured', async () => {
      delete process.env.JWT_SECRET;
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(true as never);

      await expect(login('recruiter@example.com', 'CorrectPassword')).rejects.toMatchObject({
        statusCode: 500
      });
    });

    it('uses email as displayName when display_name is null', async () => {
      const userWithoutDisplayName = { ...mockUser, display_name: null };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(userWithoutDisplayName);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(true as never);
      (mockJwt.sign as jest.Mock).mockReturnValue('signed-token' as never);

      const result = await login('recruiter@example.com', 'CorrectPassword');

      expect(result.user.displayName).toBe('recruiter@example.com');
    });

    it('sets longer expiresIn when rememberMe is true', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (mockBcrypt.compare as jest.Mock).mockResolvedValue(true as never);
      (mockJwt.sign as jest.Mock).mockReturnValue('signed-token' as never);

      const result = await login('recruiter@example.com', 'CorrectPassword', true);

      expect(result.expiresIn).toBe(60 * 60 * 24 * 7);
    });
  });

  describe('getUserById', () => {
    it('returns user data when found', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await getUserById('user-1');

      expect(result.id).toBe('user-1');
      expect(result.email).toBe('recruiter@example.com');
      expect(result.role).toBe('recruiter');
    });

    it('throws 401 when user not found', async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(getUserById('unknown-id')).rejects.toMatchObject({
        statusCode: 401,
        code: 'UNAUTHORIZED'
      });
    });
  });
});
