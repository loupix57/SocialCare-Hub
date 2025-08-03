/**
 * CONTEXTE D'ORGANISATION - SOCIALCARE HUB FRONTEND
 * ================================================
 * 
 * Ce contexte gère les informations de l'organisation actuelle
 * et fournit des méthodes pour accéder aux données organisationnelles.
 * 
 * FONCTIONNALITÉS :
 * - Informations de l'organisation
 * - Configuration organisationnelle
 * - Gestion des permissions par organisation
 * - Cache des données organisationnelles
 * 
 * UTILITÉ :
 * - Affichage du nom de l'organisation
 * - Configuration spécifique par organisation
 * - Gestion des thèmes par organisation
 * - Permissions basées sur l'organisation
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { organizationService } from '../services/organizationService'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour les informations d'organisation
 */
export interface Organization {
  id: string
  name: string
  type: string
  address?: string
  city?: string
  postalCode?: string
  country: string
  phone?: string
  email?: string
  website?: string
  taxNumber?: string
  license?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  // Configuration spécifique
  settings?: {
    theme?: {
      primaryColor?: string
      secondaryColor?: string
      logo?: string
    }
    features?: {
      enableNotifications?: boolean
      enableAnalytics?: boolean
      enableMobileApp?: boolean
    }
    permissions?: {
      allowClientExport?: boolean
      allowDataSharing?: boolean
      requireApproval?: boolean
    }
  }
}

/**
 * Interface pour le contexte d'organisation
 */
interface OrganizationContextType {
  // État de l'organisation
  organization: Organization | null
  isLoading: boolean
  error: string | null
  
  // Méthodes
  loadOrganization: (organizationId: string) => Promise<void>
  updateOrganization: (data: Partial<Organization>) => Promise<void>
  clearOrganization: () => void
  
  // Méthodes utilitaires
  getSetting: (key: string) => any
  hasFeature: (feature: string) => boolean
  hasPermission: (permission: string) => boolean
}

// ========================================
// CONTEXTE D'ORGANISATION
// ========================================

/**
 * Contexte d'organisation
 * Fournit les informations et méthodes liées à l'organisation
 */
const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

// ========================================
// PROVIDER D'ORGANISATION
// ========================================

/**
 * Provider pour le contexte d'organisation
 * 
 * GÈRE :
 * - Le chargement des informations d'organisation
 * - La mise à jour des données
 * - La gestion du cache
 * - Les erreurs de chargement
 */
interface OrganizationProviderProps {
  children: ReactNode
}

export const OrganizationProvider: React.FC<OrganizationProviderProps> = ({ children }) => {
  // État local
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Hook d'authentification pour récupérer l'organisation de l'utilisateur
  const { user, isAuthenticated } = useAuth()

  // ========================================
  // CHARGEMENT AUTOMATIQUE DE L'ORGANISATION
  // ========================================

  /**
   * Charge automatiquement les informations de l'organisation
   * quand l'utilisateur se connecte
   */
  useEffect(() => {
    if (isAuthenticated && user?.organizationId && !organization) {
      loadOrganization(user.organizationId)
    }
  }, [isAuthenticated, user?.organizationId])

  // ========================================
  // MÉTHODES PRINCIPALES
  // ========================================

  /**
   * Charge les informations d'une organisation
   * 
   * @param organizationId - ID de l'organisation à charger
   */
  const loadOrganization = async (organizationId: string): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Appel au service d'organisation
      const orgData = await organizationService.getOrganization(organizationId)
      
      // Mise à jour de l'état
      setOrganization(orgData)
      
    } catch (error) {
      console.error('Erreur lors du chargement de l\'organisation:', error)
      
      const errorMessage = error instanceof Error ? error.message : 'Erreur de chargement'
      setError(errorMessage)
      
      // Fallback avec des données de base
      setOrganization({
        id: organizationId,
        name: 'Organisation',
        type: 'unknown',
        country: 'France',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Met à jour les informations de l'organisation
   * 
   * @param data - Données à mettre à jour
   */
  const updateOrganization = async (data: Partial<Organization>): Promise<void> => {
    if (!organization) {
      throw new Error('Aucune organisation chargée')
    }

    try {
      setIsLoading(true)
      setError(null)
      
      // Appel au service d'organisation
      const updatedOrg = await organizationService.updateOrganization(organization.id, data)
      
      // Mise à jour de l'état
      setOrganization(updatedOrg)
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'organisation:', error)
      
      const errorMessage = error instanceof Error ? error.message : 'Erreur de mise à jour'
      setError(errorMessage)
      
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Nettoie les données d'organisation
   * Utilisé lors de la déconnexion
   */
  const clearOrganization = (): void => {
    setOrganization(null)
    setError(null)
  }

  // ========================================
  // MÉTHODES UTILITAIRES
  // ========================================

  /**
   * Récupère un paramètre de configuration
   * 
   * @param key - Clé du paramètre
   * @returns La valeur du paramètre ou null
   */
  const getSetting = (key: string): any => {
    if (!organization?.settings) return null
    
    // Navigation dans l'objet settings avec notation pointée
    const keys = key.split('.')
    let value: any = organization.settings
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return null
      }
    }
    
    return value
  }

  /**
   * Vérifie si une fonctionnalité est activée
   * 
   * @param feature - Nom de la fonctionnalité
   * @returns true si la fonctionnalité est activée
   */
  const hasFeature = (feature: string): boolean => {
    if (!organization?.settings?.features) return false
    return organization.settings.features[feature as keyof typeof organization.settings.features] === true
  }

  /**
   * Vérifie si l'organisation a une permission spécifique
   * 
   * @param permission - Permission à vérifier
   * @returns true si l'organisation a la permission
   */
  const hasPermission = (permission: string): boolean => {
    if (!organization?.settings?.permissions) return false
    return organization.settings.permissions[permission as keyof typeof organization.settings.permissions] === true
  }

  // ========================================
  // NETTOYAGE AUTOMATIQUE
  // ========================================

  /**
   * Nettoie les données quand l'utilisateur se déconnecte
   */
  useEffect(() => {
    if (!isAuthenticated) {
      clearOrganization()
    }
  }, [isAuthenticated])

  // ========================================
  // VALEUR DU CONTEXTE
  // ========================================

  const contextValue: OrganizationContextType = {
    organization,
    isLoading,
    error,
    loadOrganization,
    updateOrganization,
    clearOrganization,
    getSetting,
    hasFeature,
    hasPermission
  }

  return (
    <OrganizationContext.Provider value={contextValue}>
      {children}
    </OrganizationContext.Provider>
  )
}

// ========================================
// HOOK PERSONNALISÉ
// ========================================

/**
 * Hook personnalisé pour utiliser le contexte d'organisation
 * 
 * @returns Le contexte d'organisation
 * @throws Error si utilisé en dehors du provider
 */
export const useOrganization = (): OrganizationContextType => {
  const context = useContext(OrganizationContext)
  
  if (context === undefined) {
    throw new Error('useOrganization doit être utilisé à l\'intérieur d\'un OrganizationProvider')
  }
  
  return context
} 