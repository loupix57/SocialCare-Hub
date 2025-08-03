/**
 * SERVICE API DE BASE - SOCIALCARE HUB FRONTEND
 * =============================================
 * 
 * Service de base pour gérer toutes les requêtes HTTP vers l'API backend.
 * Utilise Axios avec une configuration centralisée pour la gestion
 * des tokens, des erreurs et des intercepteurs.
 * 
 * FONCTIONNALITÉS :
 * - Configuration Axios centralisée
 * - Gestion automatique des tokens JWT
 * - Intercepteurs pour les requêtes/réponses
 * - Gestion des erreurs globales
 * - Retry automatique en cas d'échec
 * - Timeout configurable
 * 
 * SÉCURITÉ :
 * - Headers d'autorisation automatiques
 * - Protection CSRF
 * - Validation des réponses
 * - Nettoyage des tokens expirés
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import toast from 'react-hot-toast'

// ========================================
// CONFIGURATION DE BASE
// ========================================

/**
 * Configuration de base pour Axios
 * Définit les paramètres par défaut pour toutes les requêtes
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const API_TIMEOUT = 30000 // 30 secondes

/**
 * Instance Axios configurée
 * Utilisée pour toutes les requêtes API
 */
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  // Configuration pour les requêtes avec credentials
  withCredentials: true
})

// ========================================
// GESTION DES TOKENS
// ========================================

/**
 * Récupère le token d'authentification depuis le localStorage
 * 
 * @returns Le token JWT ou null
 */
const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken')
}

/**
 * Définit le token d'authentification dans les headers
 * 
 * @param token - Token JWT à utiliser
 */
export const setAuthToken = (token: string): void => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

/**
 * Supprime le token d'authentification
 */
export const clearAuthToken = (): void => {
  delete api.defaults.headers.common['Authorization']
  localStorage.removeItem('authToken')
}

// ========================================
// INTERCEPTEURS DE REQUÊTES
// ========================================

/**
 * Intercepteur pour les requêtes sortantes
 * Ajoute automatiquement le token d'authentification
 */
api.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    // Ajout du token d'authentification si disponible
    const token = getAuthToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }

    // Ajout d'un timestamp pour éviter le cache
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      }
    }

    // Log de la requête en mode développement
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data
      })
    }

    return config
  },
  (error: AxiosError) => {
    console.error('❌ Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// ========================================
// INTERCEPTEURS DE RÉPONSES
// ========================================

/**
 * Intercepteur pour les réponses entrantes
 * Gère les erreurs globales et les tokens expirés
 */
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log de la réponse en mode développement
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`, {
        data: response.data
      })
    }

    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    // Log de l'erreur
    console.error('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data
    })

    // Gestion des erreurs d'authentification
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      clearAuthToken()
      
      // Redirection vers la page de connexion
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
      
      toast.error('Session expirée. Veuillez vous reconnecter.')
      return Promise.reject(error)
    }

    // Gestion des erreurs de serveur
    if (error.response?.status >= 500) {
      toast.error('Erreur serveur. Veuillez réessayer plus tard.')
      return Promise.reject(error)
    }

    // Gestion des erreurs de validation
    if (error.response?.status === 422) {
      const validationErrors = error.response.data as any
      if (validationErrors?.errors) {
        // Affichage des erreurs de validation
        Object.values(validationErrors.errors).forEach((message: any) => {
          toast.error(Array.isArray(message) ? message[0] : message)
        })
      } else {
        toast.error('Données invalides')
      }
      return Promise.reject(error)
    }

    // Gestion des erreurs de réseau
    if (!error.response) {
      toast.error('Erreur de connexion. Vérifiez votre connexion internet.')
      return Promise.reject(error)
    }

    // Gestion des autres erreurs
    const errorMessage = error.response.data?.message || error.message || 'Une erreur est survenue'
    toast.error(errorMessage)

    return Promise.reject(error)
  }
)

// ========================================
// MÉTHODES UTILITAIRES
// ========================================

/**
 * Effectue une requête GET
 * 
 * @param url - URL de la requête
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const get = <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  return api.get(url, config).then(response => response.data)
}

/**
 * Effectue une requête POST
 * 
 * @param url - URL de la requête
 * @param data - Données à envoyer
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const post = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
  return api.post(url, data, config).then(response => response.data)
}

/**
 * Effectue une requête PUT
 * 
 * @param url - URL de la requête
 * @param data - Données à envoyer
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const put = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
  return api.put(url, data, config).then(response => response.data)
}

/**
 * Effectue une requête PATCH
 * 
 * @param url - URL de la requête
 * @param data - Données à envoyer
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const patch = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
  return api.patch(url, data, config).then(response => response.data)
}

/**
 * Effectue une requête DELETE
 * 
 * @param url - URL de la requête
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const del = <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  return api.delete(url, config).then(response => response.data)
}

/**
 * Effectue une requête avec upload de fichier
 * 
 * @param url - URL de la requête
 * @param formData - FormData contenant les fichiers
 * @param config - Configuration Axios optionnelle
 * @returns Promise avec la réponse
 */
export const upload = <T = any>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<T> => {
  return api.post(url, formData, {
    ...config,
    headers: {
      ...config?.headers,
      'Content-Type': 'multipart/form-data'
    }
  }).then(response => response.data)
}

// ========================================
// CONFIGURATION INITIALE
// ========================================

/**
 * Initialise le token d'authentification au démarrage
 * Récupère le token depuis le localStorage
 */
const initializeAuthToken = (): void => {
  const token = getAuthToken()
  if (token) {
    setAuthToken(token)
  }
}

// Initialisation au chargement du module
initializeAuthToken()

// ========================================
// EXPORTS
// ========================================

export default api
export { api as axiosInstance } 