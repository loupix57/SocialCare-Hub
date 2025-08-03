/**
 * MIDDLEWARE D'AUTHENTIFICATION ET AUTORISATION
 * =============================================
 * 
 * Ce fichier contient tous les middlewares liés à l'authentification
 * et à l'autorisation des utilisateurs dans SocialCare Hub.
 * 
 * FONCTIONNALITÉS :
 * - Vérification des tokens JWT
 * - Gestion des rôles et permissions
 * - Vérification de l'accès aux organisations
 * - Génération et rafraîchissement de tokens
 * - Logging des événements de sécurité
 * 
 * SÉCURITÉ :
 * - Tokens JWT avec expiration
 * - Hachage des mots de passe avec bcrypt
 * - Audit trails complets
 * - Protection contre les attaques par force brute
 * 
 * RÔLES DISPONIBLES :
 * - ADMIN : Accès complet à toutes les fonctionnalités
 * - MANAGER : Gestion d'équipe et rapports
 * - ASSISTANT : Accès limité aux dossiers assignés
 * - COORDINATOR : Coordination des services
 * - SPECIALIST : Expert dans un domaine spécifique
 * - VOLUNTEER : Accès très limité
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger, logSecurityEvent } from '../utils/logger';

// ========================================
// EXTENSION DES TYPES EXPRESS
// ========================================

/**
 * Extension de l'interface Request d'Express pour inclure
 * les informations de l'utilisateur authentifié
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;              // ID unique de l'utilisateur
        email: string;           // Email de l'utilisateur
        role: string;            // Rôle dans l'application
        organizationId: string;  // ID de l'organisation
        permissions: string[];   // Permissions spécifiques
      };
    }
  }
}

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour le payload JWT
 * Contient toutes les informations stockées dans le token
 */
interface JWTPayload {
  id: string;              // ID de l'utilisateur
  email: string;           // Email de l'utilisateur
  role: string;            // Rôle de l'utilisateur
  organizationId: string;  // ID de l'organisation
  permissions: string[];   // Permissions spécifiques
  iat: number;            // Timestamp de création (issued at)
  exp: number;            // Timestamp d'expiration
}

// ========================================
// MIDDLEWARE D'AUTHENTIFICATION PRINCIPAL
// ========================================

/**
 * Middleware principal d'authentification
 * 
 * Vérifie la présence et la validité du token JWT
 * dans le header Authorization de la requête.
 * 
 * PROCESSUS :
 * 1. Extraction du token depuis le header Authorization
 * 2. Vérification de la présence du token
 * 3. Décodage et validation du token JWT
 * 4. Vérification de l'expiration
 * 5. Ajout des informations utilisateur à la requête
 * 6. Logging de l'accès
 * 
 * @param req - Requête Express
 * @param res - Réponse Express
 * @param next - Fonction next() pour continuer
 */
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extraction du header d'autorisation
    const authHeader = req.headers.authorization;
    
    // Vérification de la présence du header Authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Log de l'événement de sécurité
      logSecurityEvent('missing_token', { 
        ip: req.ip, 
        userAgent: req.get('User-Agent'),
        url: req.originalUrl
      });
      
      return res.status(401).json({ 
        error: 'Token d\'authentification requis',
        message: 'Veuillez fournir un token Bearer valide'
      });
    }

    // Extraction du token (enlever 'Bearer ')
    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET;

    // Vérification de la configuration JWT
    if (!secret) {
      logger.error('JWT_SECRET non configuré dans les variables d\'environnement');
      return res.status(500).json({ 
        error: 'Erreur de configuration serveur',
        message: 'Problème de configuration d\'authentification'
      });
    }

    // Vérification et décodage du token JWT
    const decoded = jwt.verify(token, secret) as JWTPayload;
    
    // Vérification de l'expiration du token
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      logSecurityEvent('expired_token', { 
        userId: decoded.id, 
        ip: req.ip,
        url: req.originalUrl
      });
      
      return res.status(401).json({ 
        error: 'Token expiré',
        message: 'Votre session a expiré, veuillez vous reconnecter'
      });
    }

    // Ajout des informations utilisateur à la requête
    // Ces informations seront disponibles dans tous les middlewares suivants
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      organizationId: decoded.organizationId,
      permissions: decoded.permissions || []
    };

    // Logging de l'accès réussi
    logger.info('Authentification réussie', {
      userId: decoded.id,
      email: decoded.email,
      role: decoded.role,
      organizationId: decoded.organizationId,
      ip: req.ip,
      url: req.originalUrl,
      userAgent: req.get('User-Agent')
    });

    // Continuation vers le middleware suivant
    next();
    
  } catch (error) {
    // Gestion des erreurs d'authentification
    logSecurityEvent('invalid_token', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip,
      url: req.originalUrl,
      userAgent: req.get('User-Agent')
    });
    
    return res.status(401).json({ 
      error: 'Token invalide',
      message: 'Votre token d\'authentification est invalide'
    });
  }
};

// ========================================
// MIDDLEWARE DE VÉRIFICATION DES RÔLES
// ========================================

/**
 * Middleware pour vérifier les rôles spécifiques
 * 
 * Vérifie que l'utilisateur authentifié a un des rôles requis
 * pour accéder à la ressource demandée.
 * 
 * @param roles - Tableau des rôles autorisés
 * @returns Middleware de vérification des rôles
 */
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Vérification de l'authentification
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        message: 'Vous devez être connecté pour accéder à cette ressource'
      });
    }

    // Vérification du rôle
    if (!roles.includes(req.user.role)) {
      logSecurityEvent('insufficient_permissions', {
        userId: req.user.id,
        userEmail: req.user.email,
        requiredRoles: roles,
        userRole: req.user.role,
        url: req.originalUrl,
        ip: req.ip
      });
      
      return res.status(403).json({ 
        error: 'Permissions insuffisantes',
        message: `Vous devez avoir un des rôles suivants : ${roles.join(', ')}`,
        requiredRoles: roles,
        userRole: req.user.role
      });
    }

    next();
  };
};

// ========================================
// MIDDLEWARE DE VÉRIFICATION DES PERMISSIONS
// ========================================

/**
 * Middleware pour vérifier les permissions spécifiques
 * 
 * Vérifie que l'utilisateur authentifié a toutes les permissions
 * requises pour accéder à la ressource demandée.
 * 
 * @param permissions - Tableau des permissions requises
 * @returns Middleware de vérification des permissions
 */
export const requirePermission = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Vérification de l'authentification
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        message: 'Vous devez être connecté pour accéder à cette ressource'
      });
    }

    // Vérification que l'utilisateur a toutes les permissions requises
    const hasAllPermissions = permissions.every(permission => 
      req.user!.permissions.includes(permission)
    );

    if (!hasAllPermissions) {
      logSecurityEvent('insufficient_permissions', {
        userId: req.user.id,
        userEmail: req.user.email,
        requiredPermissions: permissions,
        userPermissions: req.user.permissions,
        url: req.originalUrl,
        ip: req.ip
      });
      
      return res.status(403).json({ 
        error: 'Permissions insuffisantes',
        message: 'Vous n\'avez pas les permissions nécessaires pour cette action',
        requiredPermissions: permissions,
        userPermissions: req.user.permissions
      });
    }

    next();
  };
};

// ========================================
// MIDDLEWARE DE VÉRIFICATION D'ACCÈS ORGANISATION
// ========================================

/**
 * Middleware pour vérifier l'accès à une organisation
 * 
 * Vérifie que l'utilisateur appartient à l'organisation
 * demandée ou a les droits d'accès appropriés.
 * 
 * @param req - Requête Express
 * @param res - Réponse Express
 * @param next - Fonction next()
 */
export const requireOrganizationAccess = (req: Request, res: Response, next: NextFunction) => {
  // Vérification de l'authentification
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentification requise',
      message: 'Vous devez être connecté pour accéder à cette ressource'
    });
  }

  // Extraction de l'ID d'organisation depuis les paramètres ou le body
  const requestedOrgId = req.params.organizationId || req.body.organizationId;
  
  // Vérification de l'accès à l'organisation
  if (requestedOrgId && requestedOrgId !== req.user.organizationId) {
    logSecurityEvent('unauthorized_organization_access', {
      userId: req.user.id,
      userEmail: req.user.email,
      userOrgId: req.user.organizationId,
      requestedOrgId,
      url: req.originalUrl,
      ip: req.ip
    });
    
    return res.status(403).json({ 
      error: 'Accès non autorisé à cette organisation',
      message: 'Vous n\'avez pas accès à cette organisation'
    });
  }

  next();
};

// ========================================
// MIDDLEWARE D'AUTHENTIFICATION OPTIONNELLE
// ========================================

/**
 * Middleware pour l'authentification optionnelle
 * 
 * Utilisé pour les routes publiques qui peuvent être
 * accessibles avec ou sans authentification.
 * 
 * @param req - Requête Express
 * @param res - Réponse Express
 * @param next - Fonction next()
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    // Si un token est fourni, on essaie de l'authentifier
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const secret = process.env.JWT_SECRET;
      
      if (secret) {
        const decoded = jwt.verify(token, secret) as JWTPayload;
        req.user = {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
          organizationId: decoded.organizationId,
          permissions: decoded.permissions || []
        };
      }
    }
  } catch (error) {
    // En cas d'erreur, on ignore et on continue
    // C'est normal pour les routes publiques
    logger.debug('Optional auth failed', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      url: req.originalUrl
    });
  }
  
  next();
};

// ========================================
// FONCTIONS UTILITAIRES
// ========================================

/**
 * Génère un token JWT pour un utilisateur
 * 
 * @param payload - Données à inclure dans le token
 * @returns Token JWT signé
 */
export const generateToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET non configuré dans les variables d\'environnement');
  }
  
  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

/**
 * Rafraîchit un token JWT existant
 * 
 * Génère un nouveau token avec les mêmes informations
 * mais une nouvelle date d'expiration.
 * 
 * @param req - Requête Express
 * @param res - Réponse Express
 */
export const refreshToken = (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentification requise',
      message: 'Vous devez être connecté pour rafraîchir votre token'
    });
  }

  try {
    // Génération d'un nouveau token
    const newToken = generateToken({
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      organizationId: req.user.organizationId,
      permissions: req.user.permissions
    });

    logger.info('Token refreshed', {
      userId: req.user.id,
      email: req.user.email,
      ip: req.ip
    });

    res.json({
      token: newToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      message: 'Token rafraîchi avec succès'
    });

  } catch (error) {
    logger.error('Token refresh error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors du rafraîchissement du token',
      message: 'Impossible de rafraîchir votre token'
    });
  }
}; 