import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';

// Import des middlewares
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

// Import des routes
import questionnaireRoutes from './routes/questionnaireRoutes';
import evaluationRoutes from './routes/evaluationRoutes';
import aiDiagnosticRoutes from './routes/aiDiagnosticRoutes';
import reportRoutes from './routes/reportRoutes';
import indicatorRoutes from './routes/indicatorRoutes';
import analyticsRoutes from './routes/analyticsRoutes';

// Import des services
import { AIService } from './services/AIService';
import { ReportService } from './services/ReportService';
import { AnalyticsService } from './services/AnalyticsService';

// Import du logger
import { logger } from './utils/logger';

// Configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;

// Initialisation Prisma
export const prisma = new PrismaClient();

// Middlewares de sécurité
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limite chaque IP à 100 requêtes par fenêtre
  message: 'Trop de requêtes depuis cette IP, réessayez plus tard.'
});
app.use('/api/', limiter);

// Middlewares de base
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(requestLogger);

// Routes publiques (si nécessaire)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Evaluation Service',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Routes protégées
app.use('/api/questionnaires', authMiddleware, questionnaireRoutes);
app.use('/api/evaluations', authMiddleware, evaluationRoutes);
app.use('/api/ai-diagnostics', authMiddleware, aiDiagnosticRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);
app.use('/api/indicators', authMiddleware, indicatorRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);

// Middleware de gestion d'erreurs
app.use(errorHandler);

// Tâches cron pour l'évaluation
const aiService = new AIService();
const reportService = new ReportService();
const analyticsService = new AnalyticsService();

// Tâche quotidienne pour analyser les évaluations en attente
cron.schedule('0 2 * * *', async () => {
  logger.info('Démarrage de la tâche cron: analyse des évaluations en attente');
  try {
    await aiService.processPendingDiagnostics();
    logger.info('Tâche cron terminée avec succès');
  } catch (error) {
    logger.error('Erreur lors de la tâche cron:', error);
  }
});

// Tâche hebdomadaire pour générer les rapports automatiques
cron.schedule('0 3 * * 1', async () => {
  logger.info('Démarrage de la tâche cron: génération des rapports hebdomadaires');
  try {
    await reportService.generateWeeklyReports();
    logger.info('Génération des rapports hebdomadaires terminée');
  } catch (error) {
    logger.error('Erreur lors de la génération des rapports:', error);
  }
});

// Tâche mensuelle pour les analytics
cron.schedule('0 4 1 * *', async () => {
  logger.info('Démarrage de la tâche cron: calcul des métriques mensuelles');
  try {
    await analyticsService.calculateMonthlyMetrics();
    logger.info('Calcul des métriques mensuelles terminé');
  } catch (error) {
    logger.error('Erreur lors du calcul des métriques:', error);
  }
});

// Démarrage du serveur
async function startServer() {
  try {
    // Test de connexion à la base de données
    await prisma.$connect();
    logger.info('Connexion à la base de données établie');

    app.listen(PORT, () => {
      logger.info(`🚀 Service Évaluation démarré sur le port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🔍 API docs: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    logger.error('Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
}

// Gestion de l'arrêt propre
process.on('SIGTERM', async () => {
  logger.info('SIGTERM reçu, arrêt propre du serveur...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT reçu, arrêt propre du serveur...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer(); 