import { Router } from 'express';
import { ClientController } from '../controllers/ClientController';
import { validateClientData } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const clientController = new ClientController();

// Routes pour les clients
router.get('/', asyncHandler(clientController.getAllClients.bind(clientController)));
router.get('/search', asyncHandler(clientController.searchClients.bind(clientController)));
router.get('/:id', asyncHandler(clientController.getClientById.bind(clientController)));
router.post('/', validateClientData, asyncHandler(clientController.createClient.bind(clientController)));
router.put('/:id', validateClientData, asyncHandler(clientController.updateClient.bind(clientController)));
router.delete('/:id', asyncHandler(clientController.deleteClient.bind(clientController)));

// Routes pour les statistiques
router.get('/stats/overview', asyncHandler(clientController.getClientStats.bind(clientController)));
router.get('/stats/by-status', asyncHandler(clientController.getClientsByStatus.bind(clientController)));
router.get('/stats/by-priority', asyncHandler(clientController.getClientsByPriority.bind(clientController)));

// Routes pour les exports
router.get('/export/csv', asyncHandler(clientController.exportClientsCSV.bind(clientController)));
router.get('/export/pdf', asyncHandler(clientController.exportClientPDF.bind(clientController)));

// Routes pour les actions en lot
router.post('/bulk/update-status', asyncHandler(clientController.bulkUpdateStatus.bind(clientController)));
router.post('/bulk/assign-worker', asyncHandler(clientController.bulkAssignWorker.bind(clientController)));

export default router; 