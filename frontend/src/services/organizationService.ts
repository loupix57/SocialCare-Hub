/**
 * SERVICE D'ORGANISATION - SOCIALCARE HUB FRONTEND
 * ===============================================
 * 
 * Service pour gérer toutes les opérations liées aux organisations
 * via l'API backend. Inclut la récupération, mise à jour et gestion
 * des configurations d'organisation.
 * 
 * FONCTIONNALITÉS :
 * - Récupération des informations d'organisation
 * - Mise à jour des données d'organisation
 * - Gestion des configurations
 * - Gestion des permissions
 * - Gestion des thèmes
 * 
 * UTILITÉ :
 * - Affichage des informations organisationnelles
 * - Configuration spécifique par organisation
 * - Gestion des droits d'accès
 * - Personnalisation de l'interface
 */

import { get, post, put, patch, del } from './api'
import { Organization } from '../contexts/OrganizationContext'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour la création d'une organisation
 */
interface CreateOrganizationData {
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
}

/**
 * Interface pour la mise à jour d'une organisation
 */
interface UpdateOrganizationData extends Partial<CreateOrganizationData> {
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
 * Interface pour la réponse de liste d'organisations
 */
interface OrganizationsListResponse {
  organizations: Organization[]
  total: number
  page: number
  limit: number
}

/**
 * Interface pour les paramètres de recherche
 */
interface SearchParams {
  page?: number
  limit?: number
  search?: string
  type?: string
  isActive?: boolean
}

// ========================================
// SERVICE D'ORGANISATION
// ========================================

/**
 * Service d'organisation
 * Contient toutes les méthodes pour gérer les organisations
 */
class OrganizationService {
  private baseUrl = '/api/organizations'

  /**
   * Récupère les informations d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @returns Promise avec les données de l'organisation
   */
  async getOrganization(organizationId: string): Promise<Organization> {
    try {
      const response = await get<Organization>(`${this.baseUrl}/${organizationId}`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'organisation:', error)
      throw error
    }
  }

  /**
   * Crée une nouvelle organisation
   * 
   * @param organizationData - Données de l'organisation à créer
   * @returns Promise avec les données de l'organisation créée
   */
  async createOrganization(organizationData: CreateOrganizationData): Promise<Organization> {
    try {
      const response = await post<Organization>(this.baseUrl, organizationData)
      return response
    } catch (error) {
      console.error('Erreur lors de la création de l\'organisation:', error)
      throw error
    }
  }

  /**
   * Met à jour une organisation existante
   * 
   * @param organizationId - ID de l'organisation
   * @param organizationData - Données à mettre à jour
   * @returns Promise avec les données de l'organisation mise à jour
   */
  async updateOrganization(organizationId: string, organizationData: UpdateOrganizationData): Promise<Organization> {
    try {
      const response = await put<Organization>(`${this.baseUrl}/${organizationId}`, organizationData)
      return response
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'organisation:', error)
      throw error
    }
  }

  /**
   * Supprime une organisation
   * 
   * @param organizationId - ID de l'organisation à supprimer
   * @returns Promise résolue après la suppression
   */
  async deleteOrganization(organizationId: string): Promise<void> {
    try {
      await del(`${this.baseUrl}/${organizationId}`)
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'organisation:', error)
      throw error
    }
  }

  /**
   * Récupère la liste des organisations avec pagination
   * 
   * @param params - Paramètres de recherche et pagination
   * @returns Promise avec la liste des organisations
   */
  async getOrganizations(params: SearchParams = {}): Promise<OrganizationsListResponse> {
    try {
      const queryParams = new URLSearchParams()
      
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.search) queryParams.append('search', params.search)
      if (params.type) queryParams.append('type', params.type)
      if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString())

      const response = await get<OrganizationsListResponse>(`${this.baseUrl}?${queryParams.toString()}`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération des organisations:', error)
      throw error
    }
  }

  /**
   * Met à jour les paramètres d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @param settings - Nouveaux paramètres
   * @returns Promise avec les données mises à jour
   */
  async updateOrganizationSettings(organizationId: string, settings: UpdateOrganizationData['settings']): Promise<Organization> {
    try {
      const response = await patch<Organization>(`${this.baseUrl}/${organizationId}/settings`, { settings })
      return response
    } catch (error) {
      console.error('Erreur lors de la mise à jour des paramètres:', error)
      throw error
    }
  }

  /**
   * Récupère les statistiques d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @returns Promise avec les statistiques
   */
  async getOrganizationStats(organizationId: string): Promise<any> {
    try {
      const response = await get(`${this.baseUrl}/${organizationId}/stats`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error)
      throw error
    }
  }

  /**
   * Active ou désactive une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @param isActive - Nouveau statut
   * @returns Promise avec les données mises à jour
   */
  async toggleOrganizationStatus(organizationId: string, isActive: boolean): Promise<Organization> {
    try {
      const response = await patch<Organization>(`${this.baseUrl}/${organizationId}/status`, { isActive })
      return response
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error)
      throw error
    }
  }

  /**
   * Récupère les utilisateurs d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @param params - Paramètres de pagination
   * @returns Promise avec la liste des utilisateurs
   */
  async getOrganizationUsers(organizationId: string, params: SearchParams = {}): Promise<any> {
    try {
      const queryParams = new URLSearchParams()
      
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.search) queryParams.append('search', params.search)

      const response = await get(`${this.baseUrl}/${organizationId}/users?${queryParams.toString()}`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error)
      throw error
    }
  }

  /**
   * Récupère les clients d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @param params - Paramètres de pagination
   * @returns Promise avec la liste des clients
   */
  async getOrganizationClients(organizationId: string, params: SearchParams = {}): Promise<any> {
    try {
      const queryParams = new URLSearchParams()
      
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.search) queryParams.append('search', params.search)

      const response = await get(`${this.baseUrl}/${organizationId}/clients?${queryParams.toString()}`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération des clients:', error)
      throw error
    }
  }

  /**
   * Exporte les données d'une organisation
   * 
   * @param organizationId - ID de l'organisation
   * @param format - Format d'export (csv, excel, pdf)
   * @returns Promise avec le fichier d'export
   */
  async exportOrganizationData(organizationId: string, format: 'csv' | 'excel' | 'pdf' = 'csv'): Promise<Blob> {
    try {
      const response = await get(`${this.baseUrl}/${organizationId}/export?format=${format}`, {
        responseType: 'blob'
      })
      return response
    } catch (error) {
      console.error('Erreur lors de l\'export des données:', error)
      throw error
    }
  }

  /**
   * Vérifie si une organisation existe
   * 
   * @param organizationId - ID de l'organisation
   * @returns Promise avec true si l'organisation existe
   */
  async organizationExists(organizationId: string): Promise<boolean> {
    try {
      await get(`${this.baseUrl}/${organizationId}/exists`)
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * Récupère les types d'organisations disponibles
   * 
   * @returns Promise avec la liste des types
   */
  async getOrganizationTypes(): Promise<string[]> {
    try {
      const response = await get<string[]>(`${this.baseUrl}/types`)
      return response
    } catch (error) {
      console.error('Erreur lors de la récupération des types d\'organisation:', error)
      throw error
    }
  }

  /**
   * Valide les données d'une organisation
   * 
   * @param organizationData - Données à valider
   * @returns Promise avec les erreurs de validation
   */
  async validateOrganizationData(organizationData: CreateOrganizationData): Promise<any> {
    try {
      const response = await post(`${this.baseUrl}/validate`, organizationData)
      return response
    } catch (error) {
      console.error('Erreur lors de la validation des données:', error)
      throw error
    }
  }
}

// ========================================
// INSTANCE DU SERVICE
// ========================================

/**
 * Instance exportée du service d'organisation
 * Utilisée dans toute l'application
 */
export const organizationService = new OrganizationService() 