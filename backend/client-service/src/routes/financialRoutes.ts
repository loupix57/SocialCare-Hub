import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json({ message: 'Routes des dossiers financiers - à implémenter' });
}));

export default router; 