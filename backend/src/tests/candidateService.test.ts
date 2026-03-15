// Mock Prisma
const mockPrisma = {
  candidateProfile: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  user: {
    create: jest.fn(),
    update: jest.fn(),
  },
};

(mockPrisma as any).$transaction = jest.fn((callback) => callback(mockPrisma));

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrisma),
}));

import { CandidateService } from '../services/candidateService';

describe('CandidateService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCandidates', () => {
    it('should return all candidates with includes', async () => {
      const mockCandidates = [{ id: '1', first_name: 'John' }];
      (mockPrisma.candidateProfile.findMany as jest.Mock).mockResolvedValue(mockCandidates);

      const result = await CandidateService.getCandidates();

      expect(mockPrisma.candidateProfile.findMany).toHaveBeenCalledWith({
        include: {
          user: { select: { email: true, role: true } },
          work_experiences: true,
          documents: true,
          applications: true,
        },
      });
      expect(result).toEqual(mockCandidates);
    });
  });

  describe('getCandidateById', () => {
    it('should return candidate by id with includes', async () => {
      const mockCandidate = { id: '1', first_name: 'John' };
      (mockPrisma.candidateProfile.findUnique as jest.Mock).mockResolvedValue(mockCandidate);

      const result = await CandidateService.getCandidateById('1');

      expect(mockPrisma.candidateProfile.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: {
          user: { select: { email: true, role: true } },
          work_experiences: true,
          documents: true,
          applications: true,
        },
      });
      expect(result).toEqual(mockCandidate);
    });
  });

  describe('createCandidate', () => {
    it('should create user and candidate profile in transaction', async () => {
      const mockUser = { id: '1', email: 'john@example.com' };
      const mockCandidate = { id: '1', first_name: 'John', user: mockUser };
      (mockPrisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      (mockPrisma.candidateProfile.create as jest.Mock).mockResolvedValue(mockCandidate);

      const data = {
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
      };

      const result = await CandidateService.createCandidate(data);

      expect((mockPrisma as any).$transaction).toHaveBeenCalled();
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'john@example.com',
          password_hash: 'placeholder',
          role: 'candidate',
        },
      });
      expect(mockPrisma.candidateProfile.create).toHaveBeenCalledWith({
        data: {
          id: '1',
          first_name: 'John',
          last_name: 'Doe',
          phone: undefined,
          headline: undefined,
          summary: undefined,
        },
        include: {
          user: { select: { email: true, role: true } },
        },
      });
      expect(result).toEqual(mockCandidate);
    });
  });

  describe('updateCandidate', () => {
    it('should update user email and candidate profile in transaction', async () => {
      const mockCandidate = { id: '1', first_name: 'John' };
      (mockPrisma.candidateProfile.update as jest.Mock).mockResolvedValue(mockCandidate);

      const data = { email: 'new@example.com', first_name: 'John' };

      const result = await CandidateService.updateCandidate('1', data);

      expect((mockPrisma as any).$transaction).toHaveBeenCalled();
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { email: 'new@example.com' },
      });
      expect(mockPrisma.candidateProfile.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          first_name: 'John',
          last_name: undefined,
          phone: undefined,
          headline: undefined,
          summary: undefined,
        },
        include: {
          user: { select: { email: true, role: true } },
        },
      });
      expect(result).toEqual(mockCandidate);
    });
  });
});