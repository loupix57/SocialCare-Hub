/**
 * HOOK USE AUTH - SOCIALCARE HUB FRONTEND
 * ======================================
 * 
 * Hook personnalisé pour accéder au contexte d'authentification.
 * Fournit une interface simple pour gérer l'état d'authentification
 * et les opérations liées aux utilisateurs.
 * 
 * FONCTIONNALITÉS :
 * - Accès à l'état d'authentification
 * - Méthodes de connexion/déconnexion
 * - Vérification des permissions
 * - Gestion des rôles
 * - État de chargement
 * 
 * UTILITÉ :
 * - Protection des routes
 * - Affichage conditionnel
 * - Gestion des permissions
 * - Navigation automatique
 */

import React, { useContext } from 'react'
import { AuthContext } from '../contexts/AuthContext'

/**
 * Hook personnalisé pour utiliser le contexte d'authentification
 * 
 * @returns Le contexte d'authentification complet
 * @throws Error si utilisé en dehors du provider
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider')
  }
  
  return context
}

/**
 * Hook pour vérifier si l'utilisateur est connecté
 * 
 * @returns true si l'utilisateur est authentifié
 */
export const useIsAuthenticated = () => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated
}

/**
 * Hook pour récupérer les informations de l'utilisateur connecté
 * 
 * @returns Les données utilisateur ou null
 */
export const useUser = () => {
  const { user } = useAuth()
  return user
}

/**
 * Hook pour vérifier si l'utilisateur a un rôle spécifique
 * 
 * @param role - Rôle à vérifier
 * @returns true si l'utilisateur a le rôle
 */
export const useHasRole = (role: string) => {
  const { hasRole } = useAuth()
  return hasRole(role)
}

/**
 * Hook pour vérifier si l'utilisateur a une permission spécifique
 * 
 * @param permission - Permission à vérifier
 * @returns true si l'utilisateur a la permission
 */
export const useHasPermission = (permission: string) => {
  const { hasPermission } = useAuth()
  return hasPermission(permission)
}

/**
 * Hook pour vérifier si l'utilisateur est un administrateur
 * 
 * @returns true si l'utilisateur est admin
 */
export const useIsAdmin = () => {
  const { hasRole } = useAuth()
  return hasRole('ADMIN')
}

/**
 * Hook pour vérifier si l'utilisateur est un manager
 * 
 * @returns true si l'utilisateur est manager
 */
export const useIsManager = () => {
  const { hasRole } = useAuth()
  return hasRole('MANAGER')
}

/**
 * Hook pour récupérer l'ID de l'organisation de l'utilisateur
 * 
 * @returns L'ID de l'organisation ou null
 */
export const useOrganizationId = () => {
  const { user } = useAuth()
  return user?.organizationId || null
}

/**
 * Hook pour vérifier l'état de chargement de l'authentification
 * 
 * @returns true si l'authentification est en cours de chargement
 */
export const useAuthLoading = () => {
  const { isLoading } = useAuth()
  return isLoading
} 