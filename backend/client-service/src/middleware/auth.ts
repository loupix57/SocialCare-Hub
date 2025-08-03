import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

// Extension de l'interface Request pour inclure l'utilisateur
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

    const token = authHeader.substring(7); // Enlever "Bearer "
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      logger.error('JWT_SECRET non défini dans les variables d\'environnement');
      return res.status(500).json({
        error: 'Erreur de configuration du serveur',
      });
    }

    try {
      const decoded = jwt.verify(token, secret) as any;
      
      // Vérification de la structure du token
      if (!decoded.id || !decoded.email || !decoded.organizationId) {
        return res.status(401).json({
          error: 'Token invalide',
          message: 'Le token ne contient pas les informations requises',
        });
      }

      // Ajout des informations utilisateur à la requête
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

// Middleware pour vérifier les permissions spécifiques
export const requireRole = (requiredRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Utilisateur non authentifié',
      });
    }

    if (!requiredRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Permissions insuffisantes',
        message: `Rôle requis: ${requiredRoles.join(', ')}`,
      });
    }

    next();
  };
};

// Middleware pour vérifier l'appartenance à l'organisation
export const requireOrganizationAccess = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Utilisateur non authentifié',
    });
  }

  // Vérification que l'utilisateur appartient à l'organisation
  const organizationId = req.params.organizationId || req.body.organizationId;
  
  if (organizationId && organizationId !== req.user.organizationId) {
    return res.status(403).json({
      error: 'Accès non autorisé',
      message: 'Vous n\'avez pas accès à cette organisation',
    });
  }

  next();
};

// Middleware pour les routes publiques (optionnel)
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const secret = process.env.JWT_SECRET;

      if (secret) {
        try {
          const decoded = jwt.verify(token, secret) as any;
          req.user = {
            id: decoded.id,
            email: decoded.email,
            organizationId: decoded.organizationId,
            role: decoded.role || 'user',
          };
        } catch (jwtError) {
          // Token invalide mais on continue sans authentification
          logger.debug('Token optionnel invalide, continuation sans authentification');
        }
      }
    }

    next();
  } catch (error) {
    logger.error('Erreur dans le middleware d\'authentification optionnelle', { error });
    next();
  }
}; 