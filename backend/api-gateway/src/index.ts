/**
 * API GATEWAY - POINT D'ENTRÉE PRINCIPAL
 * =======================================
 * 
 * Ce fichier est le cœur de l'API Gateway de SocialCare Hub.
 * Il sert de point d'entrée unique pour toutes les requêtes client
 * et route le trafic vers les microservices appropriés.
 * 
 * FONCTIONNALITÉS :
 * - Authentification centralisée avec JWT
 * - Rate limiting pour prévenir les abus
 * - Routing intelligent vers les microservices
 * - Logging centralisé de toutes les requêtes
 * - Gestion d'erreurs globale
 * - CORS et sécurité
 * 
 * ARCHITECTURE :
 * Client → API Gateway → Microservices → Base de données
 * 
 * PORTS UTILISÉS :
 * - 3000 : API Gateway (ce service)
 * - 3001-3011 : Microservices
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import { requestLogger } from './middleware/requestLogger';
import { healthCheck } from './routes/health';
import { authRoutes } from './routes/auth';

// Configuration des variables d'environnement
// Charge les variables depuis le fichier .env
dotenv.config();

// Initialisation de l'application Express
const app = express();
const PORT = process.env.PORT || 3000;

// ========================================
// CONFIGURATION DE BASE ET SÉCURITÉ
// ========================================

// Helmet : Sécurité des headers HTTP
// Protège contre les attaques XSS, clickjacking, etc.
app.use(helmet());

// Compression : Réduit la taille des réponses
// Améliore les performances pour les clients
app.use(compression());

// Parsing des requêtes JSON
// Limite la taille pour éviter les attaques par déni de service
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configuration CORS (Cross-Origin Resource Sharing)
// Permet aux frontends d'accéder à l'API depuis différents domaines
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true, // Permet l'envoi de cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// ========================================
// RATE LIMITING ET PROTECTION
// ========================================

// Rate limiting : Limite le nombre de requêtes par IP
// Protège contre les attaques par déni de service
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Fenêtre de 15 minutes
  max: 100, // Maximum 100 requêtes par fenêtre
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
  standardHeaders: true, // Headers standard de rate limiting
  legacyHeaders: false,
});
app.use(limiter);

// ========================================
// LOGGING ET MONITORING
// ========================================

// Morgan : Logging des requêtes HTTP
// Enregistre toutes les requêtes entrantes
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Middleware de logging personnalisé
// Enregistre des informations détaillées sur chaque requête
app.use(requestLogger);

// ========================================
// ROUTES DE BASE
// ========================================

// Health check : Vérification de l'état du service
// Utilisé par les load balancers et outils de monitoring
app.use('/health', healthCheck);

// Routes d'authentification : Login, register, etc.
// Gère l'authentification des utilisateurs
app.use('/auth', authRoutes);

// ========================================
// CONFIGURATION DES MICROSERVICES
// ========================================

// Mapping des services et leurs URLs
// Chaque service a son propre port et responsabilités
const services = {
  user: process.env.USER_SERVICE_URL || 'http://localhost:3001',           // Gestion utilisateurs
  client: process.env.CLIENT_SERVICE_URL || 'http://localhost:3002',       // Dossiers clients
  planning: process.env.PLANNING_SERVICE_URL || 'http://localhost:3003',   // Planification
  evaluation: process.env.EVALUATION_SERVICE_URL || 'http://localhost:3004', // Évaluations
  collaboration: process.env.COLLABORATION_SERVICE_URL || 'http://localhost:3005', // Collaboration
  resources: process.env.RESOURCES_SERVICE_URL || 'http://localhost:3006',  // Ressources
  communication: process.env.COMMUNICATION_SERVICE_URL || 'http://localhost:3007', // Communication
  finance: process.env.FINANCE_SERVICE_URL || 'http://localhost:3008',      // Finance
  analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3009',  // Analytics
  training: process.env.TRAINING_SERVICE_URL || 'http://localhost:3010',    // Formation
  mobile: process.env.MOBILE_SERVICE_URL || 'http://localhost:3011'        // API Mobile
};

// ========================================
// PROXY MIDDLEWARE AVEC AUTHENTIFICATION
// ========================================

/**
 * Crée un proxy middleware avec authentification
 * @param target - URL du service cible
 * @param pathRewrite - Règles de réécriture d'URL
 * @returns Middleware de proxy configuré
 */
const createAuthenticatedProxy = (target: string, pathRewrite?: Record<string, string>) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true, // Change l'origine pour le service cible
    pathRewrite,
    onProxyReq: (proxyReq, req, res) => {
      // Ajoute les headers d'authentification si l'utilisateur est connecté
      if (req.user) {
        proxyReq.setHeader('X-User-ID', req.user.id);
        proxyReq.setHeader('X-User-Role', req.user.role);
        proxyReq.setHeader('X-Organization-ID', req.user.organizationId);
      }
    },
    onError: (err, req, res) => {
      // Gestion d'erreur si le service cible est indisponible
      logger.error(`Proxy error for ${target}:`, err);
      res.status(503).json({ 
        error: 'Service temporairement indisponible',
        service: target 
      });
    }
  });
};

// ========================================
// ROUTES PROTÉGÉES VERS LES MICROSERVICES
// ========================================

// Chaque route est protégée par l'authentification
// et route vers le service approprié

// Service Utilisateur : Gestion des profils, rôles, etc.
app.use('/api/users', authMiddleware, createAuthenticatedProxy(services.user, { '^/api/users': '/api' }));

// Service Client : Dossiers clients, profils, etc.
app.use('/api/clients', authMiddleware, createAuthenticatedProxy(services.client, { '^/api/clients': '/api' }));

// Service Planification : Calendrier, rendez-vous, objectifs
app.use('/api/planning', authMiddleware, createAuthenticatedProxy(services.planning, { '^/api/planning': '/api' }));

// Service Évaluation : Questionnaires, diagnostics, rapports
app.use('/api/evaluation', authMiddleware, createAuthenticatedProxy(services.evaluation, { '^/api/evaluation': '/api' }));

// Service Collaboration : Partage, workflows, messagerie
app.use('/api/collaboration', authMiddleware, createAuthenticatedProxy(services.collaboration, { '^/api/collaboration': '/api' }));

// Service Ressources : Inventaire, matching, listes d'attente
app.use('/api/resources', authMiddleware, createAuthenticatedProxy(services.resources, { '^/api/resources': '/api' }));

// Service Communication : Portail client, notifications
app.use('/api/communication', authMiddleware, createAuthenticatedProxy(services.communication, { '^/api/communication': '/api' }));

// Service Finance : Budgets, facturation, reporting
app.use('/api/finance', authMiddleware, createAuthenticatedProxy(services.finance, { '^/api/finance': '/api' }));

// Service Analytics : Tableaux de bord, analyses
app.use('/api/analytics', authMiddleware, createAuthenticatedProxy(services.analytics, { '^/api/analytics': '/api' }));

// Service Formation : Parcours, certifications
app.use('/api/training', authMiddleware, createAuthenticatedProxy(services.training, { '^/api/training': '/api' }));

// Service Mobile : API mobile, synchronisation
app.use('/api/mobile', authMiddleware, createAuthenticatedProxy(services.mobile, { '^/api/mobile': '/api' }));

// ========================================
// ROUTE PAR DÉFAUT
// ========================================

// Page d'accueil de l'API Gateway
// Affiche les informations de base et les services disponibles
app.get('/', (req, res) => {
  res.json({
    message: 'SocialCare Hub API Gateway',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
    services: Object.keys(services),
    documentation: '/docs',
    health: '/health'
  });
});

// ========================================
// GESTION DES ERREURS 404
// ========================================

// Route pour les URLs non trouvées
// Retourne une erreur 404 avec des informations utiles
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: [
      '/health',
      '/auth',
      '/api/users',
      '/api/clients',
      '/api/planning',
      '/api/evaluation',
      '/api/collaboration',
      '/api/resources',
      '/api/communication',
      '/api/finance',
      '/api/analytics',
      '/api/training',
      '/api/mobile'
    ]
  });
});

// ========================================
// MIDDLEWARE DE GESTION D'ERREURS GLOBAL
// ========================================

// Middleware de gestion d'erreurs
// Capture toutes les erreurs non gérées
app.use(errorHandler);

// ========================================
// DÉMARRAGE DU SERVEUR
// ========================================

// Démarrage du serveur HTTP
app.listen(PORT, () => {
  logger.info(`🚀 API Gateway démarré sur le port ${PORT}`);
  logger.info(`📊 Services configurés: ${Object.keys(services).join(', ')}`);
  logger.info(`🔒 Mode: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🌐 URL: http://localhost:${PORT}`);
  logger.info(`📈 Health check: http://localhost:${PORT}/health`);
});

// ========================================
// GESTION GRACIEUSE DE L'ARRÊT
// ========================================

// Gestion du signal SIGTERM (arrêt gracieux)
// Utilisé par Docker et les orchestrateurs
process.on('SIGTERM', () => {
  logger.info('SIGTERM reçu, arrêt gracieux...');
  process.exit(0);
});

// Gestion du signal SIGINT (Ctrl+C)
// Arrêt manuel du serveur
process.on('SIGINT', () => {
  logger.info('SIGINT reçu, arrêt gracieux...');
  process.exit(0);
});

// Export de l'application pour les tests
export default app; 