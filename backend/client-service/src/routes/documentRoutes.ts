import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Routes pour les documents (à implémenter)
router.get('/', asyncHandler(async (req, res) => {
  res.json({ message: 'Routes des documents - à implémenter' });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ message: 'Récupérer un document - à implémenter' });
}));

router.post('/', asyncHandler(async (req, res) => {
  res.json({ message: 'Créer un document - à implémenter' });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  res.json({ message: 'Mettre à jour un document - à implémenter' });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  res.json({ message: 'Supprimer un document - à implémenter' });
}));

export default router; 