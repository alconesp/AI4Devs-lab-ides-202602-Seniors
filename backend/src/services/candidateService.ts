import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export class CandidateService {
  static async getCandidates() {
    return prisma.candidateProfile.findMany({
      include: {
        user: {
          select: { email: true, role: true }
        },
        work_experiences: true,
        documents: true,
        applications: true
      }
    });
  }

  static async getCandidateById(id: string) {
    return prisma.candidateProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: { email: true, role: true }
        },
        work_experiences: true,
        documents: true,
        applications: true
      }
    });
  }

  static async createCandidate(data: {
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    headline?: string;
    summary?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      // Create user first
      const user = await tx.user.create({
        data: {
          email: data.email,
          password_hash: 'placeholder', // In real app, hash password
          role: 'candidate'
        }
      });

      // Create candidate profile
      const candidate = await tx.candidateProfile.create({
        data: {
          id: user.id,
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.phone,
          headline: data.headline,
          summary: data.summary
        },
        include: {
          user: {
            select: { email: true, role: true }
          }
        }
      });

      return candidate;
    });
  }

  static async updateCandidate(id: string, data: Partial<{
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    headline?: string;
    summary?: string;
  }>) {
    return prisma.$transaction(async (tx) => {
      // Update user if email changed
      if (data.email) {
        await tx.user.update({
          where: { id },
          data: { email: data.email }
        });
      }

      return tx.candidateProfile.update({
        where: { id },
        data: {
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.phone,
          headline: data.headline,
          summary: data.summary
        },
        include: {
          user: {
            select: { email: true, role: true }
          }
        }
      });
    });
  }

  static async deleteCandidate(id: string) {
    // Soft delete - in real app, add deleted_at field
    await prisma.candidateProfile.delete({
      where: { id }
    });

    // Also delete user
    await prisma.user.delete({
      where: { id }
    });
  }
}