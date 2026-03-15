import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class WorkExperienceService {
  static async getWorkExperiences(candidateId: string) {
    return prisma.workExperience.findMany({
      where: { candidate_id: candidateId },
      orderBy: { start_date: 'desc' }
    });
  }

  static async getWorkExperienceById(id: string) {
    return prisma.workExperience.findUnique({
      where: { id }
    });
  }

  static async createWorkExperience(candidateId: string, data: {
    company_name: string;
    title: string;
    start_date: Date;
    end_date?: Date;
    description?: string;
  }) {
    // Verify candidate exists
    const candidate = await prisma.candidateProfile.findUnique({
      where: { id: candidateId }
    });

    if (!candidate) {
      throw new Error('Candidate not found');
    }

    return prisma.workExperience.create({
      data: {
        candidate_id: candidateId,
        company_name: data.company_name,
        title: data.title,
        start_date: new Date(data.start_date),
        end_date: data.end_date ? new Date(data.end_date) : undefined,
        description: data.description
      }
    });
  }

  static async updateWorkExperience(id: string, data: Partial<{
    company_name: string;
    title: string;
    start_date: Date;
    end_date?: Date;
    description?: string;
  }>) {
    return prisma.workExperience.update({
      where: { id },
      data: {
        ...data,
        ...(data.start_date !== undefined && { start_date: new Date(data.start_date) }),
        ...(data.end_date !== undefined && { end_date: new Date(data.end_date) })
      }
    });
  }

  static async deleteWorkExperience(id: string) {
    return prisma.workExperience.delete({
      where: { id }
    });
  }
}