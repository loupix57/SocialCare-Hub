import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let { statusCode = 500, message } = error;

  // Log de l'erreur
  logger.error('Erreur dans l\'application', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    userId: req.user?.id,
  });

  // Gestion des erreurs Prisma
  if (error.name === 'PrismaClientKnownRequestError') {
    statusCode = 400;
    message = 'Erreur de base de données';
  }

  if (error.name === 'PrismaClientValidationError') {
    statusCode = 400;
    message = 'Données invalides';
  }

  if (error.name === 'PrismaClientInitializationError') {
    statusCode = 503;
    message = 'Service temporairement indisponible';
  }

  // Gestion des erreurs JWT
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token invalide';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expiré';
  }

  // Gestion des erreurs de validation
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Données de validation invalides';
  }

  // Réponse d'erreur
  res.status(statusCode).json({
    error: {
      message: message || 'Erreur interne du serveur',
      statusCode,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    },
  });
};

// Middleware pour capturer les erreurs asynchrones
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Création d'erreurs personnalisées
export const createError = (message: string, statusCode: number = 500): AppError => {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

// Middleware pour les erreurs 404
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = createError(`Route non trouvée: ${req.originalUrl}`, 404);
  next(error);
}; 