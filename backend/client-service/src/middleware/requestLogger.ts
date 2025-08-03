import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  // Log de la requête entrante
  logger.info('Requête entrante', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    organizationId: req.user?.organizationId,
    timestamp: new Date().toISOString(),
  });

  // Intercepter la réponse pour logger les détails
  const originalSend = res.send;
  res.send = function (body) {
    const duration = Date.now() - start;
    
    // Log de la réponse
    logger.info('Réponse envoyée', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: body?.length || 0,
      userId: req.user?.id,
      organizationId: req.user?.organizationId,
      timestamp: new Date().toISOString(),
    });

    // Log des erreurs 4xx et 5xx
    if (res.statusCode >= 400) {
      logger.warn('Erreur HTTP', {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
        body: typeof body === 'string' ? body : JSON.stringify(body),
        timestamp: new Date().toISOString(),
      });
    }

    return originalSend.call(this, body);
  };

  next();
};

// Middleware pour logger les requêtes lentes
export const slowRequestLogger = (threshold: number = 1000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      
      if (duration > threshold) {
        logger.warn('Requête lente détectée', {
          method: req.method,
          url: req.originalUrl,
          duration: `${duration}ms`,
          threshold: `${threshold}ms`,
          statusCode: res.statusCode,
          userId: req.user?.id,
          organizationId: req.user?.organizationId,
          timestamp: new Date().toISOString(),
        });
      }
    });

    next();
  };
};

// Middleware pour logger les tentatives d'accès non autorisées
export const securityLogger = (req: Request, res: Response, next: NextFunction) => {
  // Log des tentatives d'accès sans authentification
  if (!req.user && req.path.startsWith('/api/')) {
    logger.warn('Tentative d\'accès non authentifiée', {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString(),
    });
  }

  // Log des tentatives d'accès à des ressources sensibles
  const sensitivePaths = ['/api/admin', '/api/internal'];
  if (sensitivePaths.some(path => req.path.startsWith(path))) {
    logger.info('Accès à une ressource sensible', {
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.id,
      organizationId: req.user?.organizationId,
      role: req.user?.role,
      timestamp: new Date().toISOString(),
    });
  }

  next();
}; 