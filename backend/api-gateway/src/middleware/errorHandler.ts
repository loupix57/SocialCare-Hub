import { Request, Response, NextFunction } from 'express';
import { logger, logError } from '../utils/logger';

// Interface pour les erreurs personnalisées
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Types d'erreurs courantes
export const createError = {
  badRequest: (message: string = 'Requête invalide') => new AppError(message, 400),
  unauthorized: (message: string = 'Non autorisé') => new AppError(message, 401),
  forbidden: (message: string = 'Accès interdit') => new AppError(message, 403),
  notFound: (message: string = 'Ressource non trouvée') => new AppError(message, 404),
  conflict: (message: string = 'Conflit de données') => new AppError(message, 409),
  validation: (message: string = 'Données invalides') => new AppError(message, 422),
  internal: (message: string = 'Erreur interne du serveur') => new AppError(message, 500),
  serviceUnavailable: (message: string = 'Service temporairement indisponible') => new AppError(message, 503)
};

// Middleware de gestion d'erreurs global
export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Erreur interne du serveur';
  let isOperational = true;

  // Déterminer le type d'erreur
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    isOperational = error.isOperational;
  } else if (error.name === 'ValidationError') {
    statusCode = 422;
    message = 'Données de validation invalides';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Format de données invalide';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token invalide';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expiré';
  } else if (error.name === 'MongoError' || error.name === 'MongooseError') {
    statusCode = 500;
    message = 'Erreur de base de données';
  }

  // Logger l'erreur
  logError(error, req);

  // Réponse en mode développement (plus détaillée)
  if (process.env.NODE_ENV === 'development') {
    return res.status(statusCode).json({
      error: message,
      statusCode,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  }

  // Réponse en production (minimale)
  res.status(statusCode).json({
    error: message,
    statusCode,
    timestamp: new Date().toISOString()
  });
};

// Middleware pour capturer les erreurs asynchrones
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Middleware pour gérer les erreurs de validation
export const validationErrorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((err: any) => err.message);
    
    logger.warn('Validation error', {
      errors,
      url: req.originalUrl,
      method: req.method,
      userId: req.user?.id || 'anonymous'
    });

    return res.status(422).json({
      error: 'Erreurs de validation',
      details: errors,
      statusCode: 422
    });
  }
  
  next(error);
};

// Middleware pour gérer les erreurs de base de données
export const databaseErrorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  if (error.code === '23505') { // PostgreSQL unique constraint violation
    logger.warn('Database constraint violation', {
      error: error.message,
      url: req.originalUrl,
      userId: req.user?.id || 'anonymous'
    });

    return res.status(409).json({
      error: 'Données en conflit',
      message: 'Une ressource avec ces informations existe déjà',
      statusCode: 409
    });
  }

  if (error.code === '23503') { // PostgreSQL foreign key violation
    logger.warn('Database foreign key violation', {
      error: error.message,
      url: req.originalUrl,
      userId: req.user?.id || 'anonymous'
    });

    return res.status(400).json({
      error: 'Référence invalide',
      message: 'La ressource référencée n\'existe pas',
      statusCode: 400
    });
  }

  next(error);
};

// Middleware pour gérer les erreurs de timeout
export const timeoutHandler = (timeout: number = 30000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        logger.error('Request timeout', {
          url: req.originalUrl,
          method: req.method,
          timeout,
          userId: req.user?.id || 'anonymous'
        });

        res.status(408).json({
          error: 'Délai d\'attente dépassé',
          message: 'La requête a pris trop de temps à traiter',
          statusCode: 408
        });
      }
    }, timeout);

    res.on('finish', () => {
      clearTimeout(timer);
    });

    next();
  };
};

// Fonction utilitaire pour créer des erreurs avec contexte
export const createContextualError = (
  message: string,
  statusCode: number,
  context: {
    userId?: string;
    organizationId?: string;
    resourceId?: string;
    action?: string;
  } = {}
) => {
  const error = new AppError(message, statusCode);
  
  logger.error('Contextual error', {
    message,
    statusCode,
    context,
    stack: error.stack
  });

  return error;
}; 