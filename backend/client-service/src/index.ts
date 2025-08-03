import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Import des routes
import clientRoutes from './routes/clientRoutes';
import documentRoutes from './routes/documentRoutes';
import assessmentRoutes from './routes/assessmentRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import interventionRoutes from './routes/interventionRoutes';
import noteRoutes from './routes/noteRoutes';
import familyRoutes from './routes/familyRoutes';
import goalRoutes from './routes/goalRoutes';
import referralRoutes from './routes/referralRoutes';
import financialRoutes from './routes/financialRoutes';

// Import des middlewares
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { authMiddleware } from './middleware/auth';

// Import des utilitaires
import { logger } from './utils/logger';

// Configuration des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Initialisation de Prisma
export const prisma = new PrismaClient();

// Configuration du rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limite chaque IP à 100 requêtes par fenêtre
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Middlewares de sécurité et de base
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(compression());
app.use(limiter);
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de logging personnalisé
app.use(requestLogger);

// Routes de santé
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'client-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes API avec authentification
app.use('/api/clients', authMiddleware, clientRoutes);
app.use('/api/documents', authMiddleware, documentRoutes);
app.use('/api/assessments', authMiddleware, assessmentRoutes);
app.use('/api/appointments', authMiddleware, appointmentRoutes);
app.use('/api/interventions', authMiddleware, interventionRoutes);
app.use('/api/notes', authMiddleware, noteRoutes);
app.use('/api/family', authMiddleware, familyRoutes);
app.use('/api/goals', authMiddleware, goalRoutes);
app.use('/api/referrals', authMiddleware, referralRoutes);
app.use('/api/financial', authMiddleware, financialRoutes);

// Route par défaut
app.get('/', (req, res) => {
  res.json({
    message: 'Service Client - SocialCare Hub',
    version: '1.0.0',
    endpoints: {
      clients: '/api/clients',
      documents: '/api/documents',
      assessments: '/api/assessments',
      appointments: '/api/appointments',
      interventions: '/api/interventions',
      notes: '/api/notes',
      family: '/api/family',
      goals: '/api/goals',
      referrals: '/api/referrals',
      financial: '/api/financial',
    },
  });
});

// Middleware de gestion d'erreurs (doit être en dernier)
app.use(errorHandler);

// Gestion des routes non trouvées
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl,
  });
});

// Gestion de l'arrêt gracieux
process.on('SIGTERM', async () => {
  logger.info('SIGTERM reçu, fermeture gracieuse...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT reçu, fermeture gracieuse...');
  await prisma.$disconnect();
  process.exit(0);
});

// Démarrage du serveur
const startServer = async () => {
  try {
    // Test de la connexion à la base de données
    await prisma.$connect();
    logger.info('Connexion à la base de données établie');

    app.listen(PORT, () => {
      logger.info(`Service Client démarré sur le port ${PORT}`);
      logger.info(`Environnement: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Erreur lors du démarrage du service:', error);
    process.exit(1);
  }
};

startServer(); 