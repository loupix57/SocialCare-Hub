import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { logger, logSecurityEvent } from '../utils/logger';
import { generateToken, authMiddleware } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Validation des données de connexion
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères')
];

// Validation des données d'inscription
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial'),
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le prénom doit contenir entre 2 et 50 caractères'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères'),
  body('organizationId')
    .optional()
    .isUUID()
    .withMessage('ID d\'organisation invalide')
];

// Route de connexion
router.post('/login', loginValidation, asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Données de validation invalides',
      details: errors.array()
    });
  }

  const { email, password } = req.body;

  try {
    // Ici, on ferait normalement un appel au service utilisateur
    // Pour l'instant, on simule une authentification
    const userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${userServiceUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      logSecurityEvent('login_failed', {
        email,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(401).json({
        error: 'Email ou mot de passe incorrect'
      });
    }

    const userData = await response.json();

    // Générer le token JWT
    const token = generateToken({
      id: userData.user.id,
      email: userData.user.email,
      role: userData.user.role,
      organizationId: userData.user.organizationId,
      permissions: userData.user.permissions || []
    });

    logSecurityEvent('login_success', {
      userId: userData.user.id,
      email,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      token,
      user: {
        id: userData.user.id,
        email: userData.user.email,
        firstName: userData.user.firstName,
        lastName: userData.user.lastName,
        role: userData.user.role,
        organizationId: userData.user.organizationId,
        permissions: userData.user.permissions || []
      },
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

  } catch (error) {
    logger.error('Login error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      email,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors de la connexion'
    });
  }
}));

// Route d'inscription
router.post('/register', registerValidation, asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Données de validation invalides',
      details: errors.array()
    });
  }

  const { email, password, firstName, lastName, organizationId } = req.body;

  try {
    const userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${userServiceUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        password,
        firstName,
        lastName,
        organizationId
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(400).json({
        error: errorData.error || 'Erreur lors de l\'inscription'
      });
    }

    const userData = await response.json();

    // Générer le token JWT
    const token = generateToken({
      id: userData.user.id,
      email: userData.user.email,
      role: userData.user.role,
      organizationId: userData.user.organizationId,
      permissions: userData.user.permissions || []
    });

    logSecurityEvent('register_success', {
      userId: userData.user.id,
      email,
      ip: req.ip
    });

    res.status(201).json({
      token,
      user: {
        id: userData.user.id,
        email: userData.user.email,
        firstName: userData.user.firstName,
        lastName: userData.user.lastName,
        role: userData.user.role,
        organizationId: userData.user.organizationId,
        permissions: userData.user.permissions || []
      },
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

  } catch (error) {
    logger.error('Register error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      email,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors de l\'inscription'
    });
  }
}));

// Route de rafraîchissement de token
router.post('/refresh', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Token invalide'
    });
  }

  try {
    const newToken = generateToken({
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      organizationId: req.user.organizationId,
      permissions: req.user.permissions
    });

    logger.info('Token refreshed', {
      userId: req.user.id,
      ip: req.ip
    });

    res.json({
      token: newToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

  } catch (error) {
    logger.error('Token refresh error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors du rafraîchissement du token'
    });
  }
}));

// Route de déconnexion
router.post('/logout', authMiddleware, asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Token invalide'
    });
  }

  try {
    // Ici, on pourrait invalider le token côté serveur
    // Pour l'instant, on se contente de logger la déconnexion
    
    logSecurityEvent('logout_success', {
      userId: req.user.id,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      message: 'Déconnexion réussie'
    });

  } catch (error) {
    logger.error('Logout error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors de la déconnexion'
    });
  }
}));

// Route pour vérifier le token
router.get('/verify', authMiddleware, (req: Request, res: Response) => {
  res.json({
    valid: true,
    user: {
      id: req.user?.id,
      email: req.user?.email,
      role: req.user?.role,
      organizationId: req.user?.organizationId,
      permissions: req.user?.permissions
    }
  });
});

// Route pour réinitialiser le mot de passe
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Email invalide')
], asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Email invalide',
      details: errors.array()
    });
  }

  const { email } = req.body;

  try {
    const userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${userServiceUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      return res.status(400).json({
        error: 'Erreur lors de la réinitialisation du mot de passe'
      });
    }

    logger.info('Password reset requested', {
      email,
      ip: req.ip
    });

    res.json({
      message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé'
    });

  } catch (error) {
    logger.error('Forgot password error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      email,
      ip: req.ip
    });

    res.status(500).json({
      error: 'Erreur lors de la réinitialisation du mot de passe'
    });
  }
}));

export { router as authRoutes }; 