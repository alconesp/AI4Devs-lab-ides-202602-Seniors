import { Router, Response } from 'express';
import multer from 'multer';
import { authenticateToken, requireRole } from '../middleware/auth';
import { DocumentService } from '../services/documentService';
import { validateRequest } from '../middleware/validation';
import { createDocumentSchema } from '../types/candidate';
import { ApiError, ErrorCodes } from '../types/error';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'));
    }
  }
});

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRole(['recruiter']));

// GET /candidates/:candidateId/documents - List documents for a candidate
router.get('/candidates/:candidateId/documents', async (req, res) => {
  const documents = await DocumentService.getDocuments(req.params.candidateId);
  res.json({ success: true, data: documents });
});

// POST /candidates/:candidateId/documents - Upload document for a candidate
router.post('/candidates/:candidateId/documents', upload.single('file'), async (req, res) => {
  if (!req.file) {
    throw new ApiError(ErrorCodes.BAD_REQUEST, 'No file uploaded', 400);
  }

  const document = await DocumentService.createDocument(req.params.candidateId, req.file);
  res.status(201).json({ success: true, data: document });
});

// GET /candidates/:candidateId/documents/:id - Download document
router.get('/candidates/:candidateId/documents/:id', async (req, res) => {
  const { document, fileStream } = await DocumentService.getDocumentFile(req.params.id);

  res.setHeader('Content-Type', document.file_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${document.file_name}"`);

  fileStream.pipe(res);
});

// DELETE /candidates/:candidateId/documents/:id - Delete document
router.delete('/candidates/:candidateId/documents/:id', async (req, res) => {
  await DocumentService.deleteDocument(req.params.id);
  res.status(204).send();
});

export default router;