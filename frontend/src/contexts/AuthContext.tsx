/**
 * CONTEXTE D'AUTHENTIFICATION - SOCIALCARE HUB FRONTEND
 * ====================================================
 * 
 * Ce contexte gère l'état d'authentification de l'utilisateur
 * et fournit les méthodes pour se connecter, se déconnecter,
 * et vérifier l'état de l'authentification.
 * 
 * FONCTIONNALITÉS :
 * - Gestion du token JWT
 * - État de connexion utilisateur
 * - Méthodes de login/logout
 * - Persistance de l'authentification
 * - Rafraîchissement automatique du token
 * 
 * SÉCURITÉ :
 * - Stockage sécurisé du token
 * - Vérification de l'expiration
 * - Nettoyage automatique
 * - Protection contre les attaques XSS
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../services/authService'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour les informations utilisateur
 */
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  organizationId: string
  permissions: string[]
  avatar?: string
}

/**
 * Interface pour le contexte d'authentification
 */
interface AuthContextType {
  // État de l'authentification
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Méthodes d'authentification
  login: (email: string, password: string) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<void>
  
  // Méthodes utilitaires
  hasPermission: (permission: string) => boolean
  hasRole: (role: string) => boolean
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

// ========================================
// CONTEXTE D'AUTHENTIFICATION
// ========================================

/**
 * Contexte d'authentification
 * Fournit l'état et les méthodes d'authentification à toute l'application
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ========================================
// PROVIDER D'AUTHENTIFICATION
// ========================================

/**
 * Provider pour le contexte d'authentification
 * 
 * GÈRE :
 * - L'initialisation de l'état d'authentification
 * - La persistance du token
 * - Le rafraîchissement automatique
 * - La gestion des erreurs
 */
interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // État local
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  
  // Hook de navigation
  const navigate = useNavigate()

  // ========================================
  // INITIALISATION ET VÉRIFICATION DU TOKEN
  // ========================================

  /**
   * Vérifie et restaure l'authentification au démarrage
   * Vérifie si un token valide existe en localStorage
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true)
        
        // Récupération du token depuis localStorage
        const token = localStorage.getItem('authToken')
        
        if (token) {
          // Vérification de la validité du token
          const userData = await authService.verifyToken(token)
          
          if (userData) {
            setUser(userData)
            setIsAuthenticated(true)
            authService.setToken(token)
          } else {
            // Token invalide, nettoyage
            handleLogout()
          }
        }
      } catch (error) {
        console.error('Erreur lors de l\'initialisation de l\'authentification:', error)
        handleLogout()
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // ========================================
  // MÉTHODES D'AUTHENTIFICATION
  // ========================================

  /**
   * Méthode de connexion
   * 
   * @param email - Email de l'utilisateur
   * @param password - Mot de passe de l'utilisateur
   */
  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true)
      
      // Appel au service d'authentification
      const { token, user: userData } = await authService.login(email, password)
      
      // Stockage du token
      localStorage.setItem('authToken', token)
      authService.setToken(token)
      
      // Mise à jour de l'état
      setUser(userData)
      setIsAuthenticated(true)
      
      // Notification de succès
      toast.success('Connexion réussie !')
      
      // Redirection vers le dashboard
      navigate('/dashboard')
      
    } catch (error) {
      console.error('Erreur de connexion:', error)
      
      // Notification d'erreur
      const errorMessage = error instanceof Error ? error.message : 'Erreur de connexion'
      toast.error(errorMessage)
      
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Méthode d'inscription
   * 
   * @param userData - Données d'inscription
   */
  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setIsLoading(true)
      
      // Appel au service d'authentification
      const { token, user: newUser } = await authService.register(userData)
      
      // Stockage du token
      localStorage.setItem('authToken', token)
      authService.setToken(token)
      
      // Mise à jour de l'état
      setUser(newUser)
      setIsAuthenticated(true)
      
      // Notification de succès
      toast.success('Inscription réussie !')
      
      // Redirection vers le dashboard
      navigate('/dashboard')
      
    } catch (error) {
      console.error('Erreur d\'inscription:', error)
      
      // Notification d'erreur
      const errorMessage = error instanceof Error ? error.message : 'Erreur d\'inscription'
      toast.error(errorMessage)
      
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Méthode de déconnexion
   * Nettoie l'état et redirige vers la page de connexion
   */
  const handleLogout = () => {
    // Nettoyage de l'état
    setUser(null)
    setIsAuthenticated(false)
    
    // Suppression du token
    localStorage.removeItem('authToken')
    authService.clearToken()
    
    // Notification
    toast.success('Déconnexion réussie')
    
    // Redirection vers la page de connexion
    navigate('/login')
  }

  /**
   * Méthode de rafraîchissement du token
   * Génère un nouveau token sans déconnecter l'utilisateur
   */
  const refreshToken = async (): Promise<void> => {
    try {
      const newToken = await authService.refreshToken()
      
      if (newToken) {
        localStorage.setItem('authToken', newToken)
        authService.setToken(newToken)
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement du token:', error)
      handleLogout()
    }
  }

  // ========================================
  // MÉTHODES UTILITAIRES
  // ========================================

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   * 
   * @param permission - Permission à vérifier
   * @returns true si l'utilisateur a la permission
   */
  const hasPermission = (permission: string): boolean => {
    if (!user) return false
    return user.permissions.includes(permission)
  }

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   * 
   * @param role - Rôle à vérifier
   * @returns true si l'utilisateur a le rôle
   */
  const hasRole = (role: string): boolean => {
    if (!user) return false
    return user.role === role
  }

  // ========================================
  // RAFRAÎCHISSEMENT AUTOMATIQUE DU TOKEN
  // ========================================

  /**
   * Rafraîchissement automatique du token
   * Vérifie et rafraîchit le token toutes les 5 minutes
   */
  useEffect(() => {
    if (!isAuthenticated) return

    const tokenRefreshInterval = setInterval(() => {
      refreshToken()
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(tokenRefreshInterval)
  }, [isAuthenticated])

  // ========================================
  // VALEUR DU CONTEXTE
  // ========================================

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout: handleLogout,
    refreshToken,
    hasPermission,
    hasRole
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// ========================================
// HOOK PERSONNALISÉ
// ========================================

/**
 * Hook personnalisé pour utiliser le contexte d'authentification
 * 
 * @returns Le contexte d'authentification
 * @throws Error si utilisé en dehors du provider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider')
  }
  
  return context
} 