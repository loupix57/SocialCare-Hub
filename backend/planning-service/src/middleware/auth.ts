import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        organizationId: string;
        role: string;
      };
    }
  }
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Token d\'authentification manquant',
        message: 'Veuillez fournir un token Bearer valide',
      });
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      logger.error('JWT_SECRET non défini dans les variables d\'environnement');
      return res.status(500).json({
        error: 'Erreur de configuration du serveur',
      });
    }

    try {
      const decoded = jwt.verify(token, secret) as any;
      
      if (!decoded.id || !decoded.email || !decoded.organizationId) {
        return res.status(401).json({
          error: 'Token invalide',
          message: 'Le token ne contient pas les informations requises',
        });
      }

      req.user = {
        id: decoded.id,
        email: decoded.email,
        organizationId: decoded.organizationId,
        role: decoded.role || 'user',
      };

      next();
    } catch (jwtError) {
      logger.warn('Token JWT invalide', { error: jwtError });
      return res.status(401).json({
        error: 'Token invalide',
        message: 'Le token d\'authentification est expiré ou invalide',
      });
    }
  } catch (error) {
    logger.error('Erreur dans le middleware d\'authentification', { error });
    return res.status(500).json({
      error: 'Erreur interne du serveur',
    });
  }
}; 