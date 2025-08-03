/**
 * SERVICE D'AUTHENTIFICATION - SOCIALCARE HUB FRONTEND
 * ==================================================
 * 
 * Service pour gérer toutes les opérations d'authentification
 * via l'API backend. Inclut login, register, token management,
 * et vérification des tokens.
 * 
 * FONCTIONNALITÉS :
 * - Connexion utilisateur
 * - Inscription utilisateur
 * - Vérification de tokens
 * - Rafraîchissement de tokens
 * - Réinitialisation de mot de passe
 * - Vérification d'email
 * 
 * SÉCURITÉ :
 * - Validation des données
 * - Gestion des erreurs
 * - Protection contre les attaques
 * - Nettoyage automatique
 */

import { post, get, setAuthToken, clearAuthToken } from './api'
import { User } from '../contexts/AuthContext'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour la réponse de connexion
 */
interface LoginResponse {
  token: string
  user: User
  expiresIn: string
}

/**
 * Interface pour la réponse d'inscription
 */
interface RegisterResponse {
  token: string
  user: User
  message: string
}

/**
 * Interface pour la réponse de vérification de token
 */
interface TokenVerificationResponse {
  valid: boolean
  user?: User
  message?: string
}

/**
 * Interface pour les données de connexion
 */
interface LoginData {
  email: string
  password: string
}

/**
 * Interface pour les données d'inscription
 */
interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  organizationId?: string
}

/**
 * Interface pour la demande de réinitialisation de mot de passe
 */
interface ForgotPasswordData {
  email: string
}

/**
 * Interface pour la réinitialisation de mot de passe
 */
interface ResetPasswordData {
  token: string
  password: string
}

// ========================================
// SERVICE D'AUTHENTIFICATION
// ========================================

/**
 * Service d'authentification
 * Contient toutes les méthodes pour gérer l'authentification
 */
class AuthService {
  private baseUrl = '/auth'

  /**
   * Connexion d'un utilisateur
   * 
   * @param email - Email de l'utilisateur
   * @param password - Mot de passe de l'utilisateur
   * @returns Promise avec le token et les données utilisateur
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const data: LoginData = { email, password }
      const response = await post<LoginResponse>(`${this.baseUrl}/login`, data)
      
      // Configuration du token dans les headers
      setAuthToken(response.token)
      
      return response
    } catch (error) {
      console.error('Erreur lors de la connexion:', error)
      throw error
    }
  }

  /**
   * Inscription d'un nouvel utilisateur
   * 
   * @param userData - Données d'inscription
   * @returns Promise avec le token et les données utilisateur
   */
  async register(userData: RegisterData): Promise<RegisterResponse> {
    try {
      const response = await post<RegisterResponse>(`${this.baseUrl}/register`, userData)
      
      // Configuration du token dans les headers
      setAuthToken(response.token)
      
      return response
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error)
      throw error
    }
  }

  /**
   * Vérification de la validité d'un token
   * 
   * @param token - Token JWT à vérifier
   * @returns Promise avec les informations utilisateur si valide
   */
  async verifyToken(token: string): Promise<User | null> {
    try {
      const response = await get<TokenVerificationResponse>(`${this.baseUrl}/verify`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (response.valid && response.user) {
        return response.user
      }
      
      return null
    } catch (error) {
      console.error('Erreur lors de la vérification du token:', error)
      return null
    }
  }

  /**
   * Rafraîchissement d'un token expiré
   * 
   * @returns Promise avec le nouveau token
   */
  async refreshToken(): Promise<string | null> {
    try {
      const response = await post<{ token: string }>(`${this.baseUrl}/refresh`)
      
      // Mise à jour du token dans les headers
      setAuthToken(response.token)
      
      return response.token
    } catch (error) {
      console.error('Erreur lors du rafraîchissement du token:', error)
      return null
    }
  }

  /**
   * Déconnexion de l'utilisateur
   * 
   * @returns Promise résolue après la déconnexion
   */
  async logout(): Promise<void> {
    try {
      // Appel à l'API pour invalider le token côté serveur
      await post(`${this.baseUrl}/logout`)
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    } finally {
      // Nettoyage local du token
      clearAuthToken()
    }
  }

  /**
   * Demande de réinitialisation de mot de passe
   * 
   * @param email - Email de l'utilisateur
   * @returns Promise résolue après l'envoi de l'email
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      const data: ForgotPasswordData = { email }
      await post(`${this.baseUrl}/forgot-password`, data)
    } catch (error) {
      console.error('Erreur lors de la demande de réinitialisation:', error)
      throw error
    }
  }

  /**
   * Réinitialisation du mot de passe avec un token
   * 
   * @param token - Token de réinitialisation
   * @param password - Nouveau mot de passe
   * @returns Promise résolue après la réinitialisation
   */
  async resetPassword(token: string, password: string): Promise<void> {
    try {
      const data: ResetPasswordData = { token, password }
      await post(`${this.baseUrl}/reset-password`, data)
    } catch (error) {
      console.error('Erreur lors de la réinitialisation du mot de passe:', error)
      throw error
    }
  }

  /**
   * Vérification de l'email d'un utilisateur
   * 
   * @param token - Token de vérification d'email
   * @returns Promise résolue après la vérification
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      await post(`${this.baseUrl}/verify-email`, { token })
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'email:', error)
      throw error
    }
  }

  /**
   * Envoi d'un nouvel email de vérification
   * 
   * @param email - Email de l'utilisateur
   * @returns Promise résolue après l'envoi
   */
  async resendVerificationEmail(email: string): Promise<void> {
    try {
      await post(`${this.baseUrl}/resend-verification`, { email })
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email de vérification:', error)
      throw error
    }
  }

  /**
   * Changement de mot de passe pour un utilisateur connecté
   * 
   * @param currentPassword - Mot de passe actuel
   * @param newPassword - Nouveau mot de passe
   * @returns Promise résolue après le changement
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await post(`${this.baseUrl}/change-password`, {
        currentPassword,
        newPassword
      })
    } catch (error) {
      console.error('Erreur lors du changement de mot de passe:', error)
      throw error
    }
  }

  /**
   * Mise à jour du profil utilisateur
   * 
   * @param userData - Données à mettre à jour
   * @returns Promise avec les données utilisateur mises à jour
   */
  async updateProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await post<User>(`${this.baseUrl}/profile`, userData)
      return response
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error)
      throw error
    }
  }

  /**
   * Récupération du profil utilisateur actuel
   * 
   * @returns Promise avec les données utilisateur
   */
  async getProfile(): Promise<User> {
    try {
      const response = await get<User>(`${this.baseUrl}/profile`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error)
      throw error
    }
  }

  /**
   * Définit le token d'authentification
   * 
   * @param token - Token JWT à utiliser
   */
  setToken(token: string): void {
    setAuthToken(token)
  }

  /**
   * Supprime le token d'authentification
   */
  clearToken(): void {
    clearAuthToken()
  }

  /**
   * Vérifie si un token est présent
   * 
   * @returns true si un token est présent
   */
  hasToken(): boolean {
    return !!localStorage.getItem('authToken')
  }
}

// ========================================
// INSTANCE DU SERVICE
// ========================================

/**
 * Instance exportée du service d'authentification
 * Utilisée dans toute l'application
 */
export const authService = new AuthService() 