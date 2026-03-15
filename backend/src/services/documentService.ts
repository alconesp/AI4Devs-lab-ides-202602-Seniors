import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export class DocumentService {
  private static readonly UPLOAD_DIR = path.join(__dirname, '../../uploads');

  static async ensureUploadDir() {
    if (!fs.existsSync(this.UPLOAD_DIR)) {
      fs.mkdirSync(this.UPLOAD_DIR, { recursive: true });
    }
  }

  static async getDocuments(candidateId: string) {
    return prisma.document.findMany({
      where: { candidate_id: candidateId },
      orderBy: { uploaded_at: 'desc' }
    });
  }

  static async getDocumentById(id: string) {
    return prisma.document.findUnique({
      where: { id }
    });
  }

  static async createDocument(candidateId: string, file: Express.Multer.File) {
    // Verify candidate exists
    const candidate = await prisma.candidateProfile.findUnique({
      where: { id: candidateId }
    });

    if (!candidate) {
      throw new Error('Candidate not found');
    }

    // Ensure upload directory exists
    await this.ensureUploadDir();

    // Generate secure filename
    const fileExtension = path.extname(file.originalname);
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}${fileExtension}`;
    const filePath = path.join(this.UPLOAD_DIR, fileName);

    // Move file to upload directory
    fs.writeFileSync(filePath, new Uint8Array(file.buffer));

    // Create document record
    return prisma.document.create({
      data: {
        candidate_id: candidateId,
        file_name: file.originalname,
        file_path: fileName,
        file_type: file.mimetype
      }
    });
  }

  static async getDocumentFile(id: string) {
    const document = await this.getDocumentById(id);
    if (!document) {
      throw new Error('Document not found');
    }

    const filePath = path.join(this.UPLOAD_DIR, document.file_path);
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }

    return {
      document,
      filePath,
      fileStream: fs.createReadStream(filePath)
    };
  }

  static async deleteDocument(id: string) {
    const document = await this.getDocumentById(id);
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete file from filesystem
    const filePath = path.join(this.UPLOAD_DIR, document.file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete database record
    return prisma.document.delete({
      where: { id }
    });
  }
}