import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { WorkExperienceService } from '../services/workExperienceService';
import { validateRequest } from '../middleware/validation';
import { createWorkExperienceSchema, updateWorkExperienceSchema } from '../types/candidate';
import { ApiError, ErrorCodes } from '../types/error';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRole(['recruiter']));

// GET /candidates/:candidateId/experience - List work experiences for a candidate
router.get('/candidates/:candidateId/experience', async (req, res) => {
  const experiences = await WorkExperienceService.getWorkExperiences(req.params.candidateId);
  res.json({ success: true, data: experiences });
});

// POST /candidates/:candidateId/experience - Create work experience for a candidate
router.post('/candidates/:candidateId/experience', validateRequest(createWorkExperienceSchema), async (req, res) => {
  const experience = await WorkExperienceService.createWorkExperience(req.params.candidateId, req.body);
  res.status(201).json({ success: true, data: experience });
});

// PUT /candidates/:candidateId/experience/:id - Update work experience
router.put('/candidates/:candidateId/experience/:id', validateRequest(updateWorkExperienceSchema), async (req, res) => {
  const experience = await WorkExperienceService.updateWorkExperience(req.params.id, req.body);
  if (!experience) {
    throw new ApiError(ErrorCodes.NOT_FOUND, 'Work experience not found', 404);
  }
  res.json({ success: true, data: experience });
});

// DELETE /candidates/:candidateId/experience/:id - Delete work experience
router.delete('/candidates/:candidateId/experience/:id', async (req, res) => {
  await WorkExperienceService.deleteWorkExperience(req.params.id);
  res.status(204).send();
});

export default router;