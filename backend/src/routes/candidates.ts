import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { CandidateService } from '../services/candidateService';
import { validateRequest } from '../middleware/validation';
import { createCandidateSchema, updateCandidateSchema } from '../types/candidate';
import { ApiError, ErrorCodes } from '../types/error';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRole(['recruiter']));

// GET /candidates - List all candidates
router.get('/', async (req, res) => {
  const candidates = await CandidateService.getCandidates();
  res.json({ success: true, data: candidates });
});

// POST /candidates - Create new candidate
router.post('/', validateRequest(createCandidateSchema), async (req, res) => {
  const candidate = await CandidateService.createCandidate(req.body);
  res.status(201).json({ success: true, data: candidate });
});

// GET /candidates/:id - Get candidate by ID
router.get('/:id', async (req, res) => {
  const candidate = await CandidateService.getCandidateById(req.params.id);
  if (!candidate) {
    throw new ApiError(ErrorCodes.NOT_FOUND, 'Candidate not found', 404);
  }
  res.json({ success: true, data: candidate });
});

// PUT /candidates/:id - Update candidate
router.put('/:id', validateRequest(updateCandidateSchema), async (req, res) => {
  const candidate = await CandidateService.updateCandidate(req.params.id, req.body);
  if (!candidate) {
    throw new ApiError(ErrorCodes.NOT_FOUND, 'Candidate not found', 404);
  }
  res.json({ success: true, data: candidate });
});

// DELETE /candidates/:id - Delete candidate
router.delete('/:id', async (req, res) => {
  await CandidateService.deleteCandidate(req.params.id);
  res.status(204).send();
});

export default router;