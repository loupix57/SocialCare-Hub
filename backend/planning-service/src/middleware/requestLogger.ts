import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  logger.info('Requête entrante', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    organizationId: req.user?.organizationId,
    timestamp: new Date().toISOString(),
  });

  const originalSend = res.send;
  res.send = function (body) {
    const duration = Date.now() - start;
    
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