import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';

// Import des routes
import calendarRoutes from './routes/calendarRoutes';
import eventRoutes from './routes/eventRoutes';
import reminderRoutes from './routes/reminderRoutes';
import goalRoutes from './routes/goalRoutes';
import taskRoutes from './routes/taskRoutes';
import scheduleRoutes from './routes/scheduleRoutes';
import templateRoutes from './routes/templateRoutes';

// Import des middlewares
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { authMiddleware } from './middleware/auth';

// Import des services
import { NotificationService } from './services/NotificationService';
import { ReminderService } from './services/ReminderService';

// Import des utilitaires
import { logger } from './utils/logger';

// Configuration des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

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
    service: 'planning-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes API avec authentification
app.use('/api/calendars', authMiddleware, calendarRoutes);
app.use('/api/events', authMiddleware, eventRoutes);
app.use('/api/reminders', authMiddleware, reminderRoutes);
app.use('/api/goals', authMiddleware, goalRoutes);
app.use('/api/tasks', authMiddleware, taskRoutes);
app.use('/api/schedules', authMiddleware, scheduleRoutes);
app.use('/api/templates', authMiddleware, templateRoutes);

// Route par défaut
app.get('/', (req, res) => {
  res.json({
    message: 'Service Planification - SocialCare Hub',
    version: '1.0.0',
    endpoints: {
      calendars: '/api/calendars',
      events: '/api/events',
      reminders: '/api/reminders',
      goals: '/api/goals',
      tasks: '/api/tasks',
      schedules: '/api/schedules',
      templates: '/api/templates',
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

// Initialisation des services
const notificationService = new NotificationService();
const reminderService = new ReminderService();

// Configuration des tâches cron pour les rappels
const setupCronJobs = () => {
  // Vérifier les rappels toutes les minutes
  cron.schedule('* * * * *', async () => {
    try {
      await reminderService.checkReminders();
    } catch (error) {
      logger.error('Erreur lors de la vérification des rappels', { error });
    }
  });

  // Nettoyer les anciens événements tous les jours à 2h du matin
  cron.schedule('0 2 * * *', async () => {
    try {
      await reminderService.cleanupOldEvents();
    } catch (error) {
      logger.error('Erreur lors du nettoyage des anciens événements', { error });
    }
  });

  // Synchroniser les calendriers toutes les heures
  cron.schedule('0 * * * *', async () => {
    try {
      await reminderService.syncCalendars();
    } catch (error) {
      logger.error('Erreur lors de la synchronisation des calendriers', { error });
    }
  });

  logger.info('Tâches cron configurées');
};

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

    // Configuration des tâches cron
    setupCronJobs();

    app.listen(PORT, () => {
      logger.info(`Service Planification démarré sur le port ${PORT}`);
      logger.info(`Environnement: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Erreur lors du démarrage du service:', error);
    process.exit(1);
  }
};

startServer(); 