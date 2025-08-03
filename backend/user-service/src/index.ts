import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import { requestLogger } from './middleware/requestLogger';
import { healthCheck } from './routes/health';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { organizationRoutes } from './routes/organizations';
import { clientRoutes } from './routes/clients';
import { planRoutes } from './routes/plans';
import { evaluationRoutes } from './routes/evaluations';
import { resourceRoutes } from './routes/resources';
import { messageRoutes } from './routes/messages';

// Configuration des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialisation de Prisma
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Configuration de base
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configuration CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(requestLogger);

// Routes de base
app.use('/health', healthCheck);
app.use('/api/auth', authRoutes);

// Routes protégées
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/organizations', authMiddleware, organizationRoutes);
app.use('/api/clients', authMiddleware, clientRoutes);
app.use('/api/plans', authMiddleware, planRoutes);
app.use('/api/evaluations', authMiddleware, evaluationRoutes);
app.use('/api/resources', authMiddleware, resourceRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);

// Route par défaut
app.get('/', (req, res) => {
  res.json({
    message: 'SocialCare Hub User Service',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
    endpoints: [
      '/health',
      '/api/auth',
      '/api/users',
      '/api/organizations',
      '/api/clients',
      '/api/plans',
      '/api/evaluations',
      '/api/resources',
      '/api/messages'
    ]
  });
});

// Gestion des erreurs 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl,
    method: req.method
  });
});

// Middleware de gestion d'erreurs global
app.use(errorHandler);

// Fonction de démarrage
async function startServer() {
  try {
    // Vérifier la connexion à la base de données
    await prisma.$connect();
    logger.info('✅ Connexion à la base de données établie');

    // Démarrer le serveur
    app.listen(PORT, () => {
      logger.info(`🚀 Service utilisateur démarré sur le port ${PORT}`);
      logger.info(`🔒 Mode: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📊 Base de données: ${process.env.DATABASE_URL?.split('@')[1] || 'localhost'}`);
    });

  } catch (error) {
    logger.error('❌ Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
}

// Gestion gracieuse de l'arrêt
process.on('SIGTERM', async () => {
  logger.info('SIGTERM reçu, arrêt gracieux...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT reçu, arrêt gracieux...');
  await prisma.$disconnect();
  process.exit(0);
});

// Gestion des erreurs non capturées
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Démarrer le serveur
startServer();

export default app; 