/**
 * POINT D'ENTRÉE PRINCIPAL - SOCIALCARE HUB FRONTEND
 * ===================================================
 * 
 * Ce fichier est le point d'entrée principal de l'application React.
 * Il configure les providers globaux et monte l'application.
 * 
 * PROVIDERS CONFIGURÉS :
 * - QueryClient : Gestion des requêtes API
 * - ThemeProvider : Thème Material-UI
 * - Router : Navigation entre les pages
 * - Toast : Notifications utilisateur
 * - AuthProvider : Gestion de l'authentification
 * 
 * ARCHITECTURE :
 * main.tsx → App.tsx → Router → Pages → Components
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Toaster } from 'react-hot-toast'

// Import de l'application principale
import App from './App'

// Import des providers
import { AuthProvider } from './contexts/AuthContext'
import { OrganizationProvider } from './contexts/OrganizationContext'

// Import des styles globaux
import './index.css'

// ========================================
// CONFIGURATION DU CLIENT QUERY
// ========================================

/**
 * Configuration de React Query pour la gestion des requêtes API
 * 
 * FONCTIONNALITÉS :
 * - Cache intelligent des requêtes
 * - Synchronisation automatique
 * - Gestion des erreurs globale
 * - Optimistic updates
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Configuration par défaut des requêtes
      retry: 3,                    // Nombre de tentatives en cas d'échec
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000,    // Données considérées fraîches pendant 5 minutes
      cacheTime: 10 * 60 * 1000,   // Cache conservé pendant 10 minutes
      refetchOnWindowFocus: false,  // Pas de refetch automatique
      refetchOnReconnect: true,     // Refetch lors de la reconnexion
    },
    mutations: {
      // Configuration par défaut des mutations
      retry: 1,                    // Une seule tentative pour les mutations
      onError: (error) => {
        console.error('Mutation error:', error)
      }
    }
  }
})

// ========================================
// CONFIGURATION DU THÈME MATERIAL-UI
// ========================================

/**
 * Thème personnalisé pour SocialCare Hub
 * 
 * CARACTÉRISTIQUES :
 * - Couleurs adaptées au secteur social
 * - Typographie accessible
 * - Composants personnalisés
 * - Mode sombre/clair
 */
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',      // Bleu principal
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#dc004e',      // Rose secondaire
      light: '#ff5983',
      dark: '#9a0036',
      contrastText: '#ffffff'
    },
    success: {
      main: '#2e7d32',      // Vert pour les succès
      light: '#4caf50',
      dark: '#1b5e20'
    },
    warning: {
      main: '#ed6c02',      // Orange pour les avertissements
      light: '#ff9800',
      dark: '#e65100'
    },
    error: {
      main: '#d32f2f',      // Rouge pour les erreurs
      light: '#ef5350',
      dark: '#c62828'
    },
    background: {
      default: '#f5f5f5',   // Fond gris clair
      paper: '#ffffff'       // Fond blanc pour les cartes
    },
    text: {
      primary: '#212121',    // Texte principal
      secondary: '#757575'   // Texte secondaire
    }
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 300,
      lineHeight: 1.2
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 400,
      lineHeight: 1.3
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 400,
      lineHeight: 1.4
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 400,
      lineHeight: 1.4
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 400,
      lineHeight: 1.5
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.6
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43
    }
  },
  shape: {
    borderRadius: 8          // Coins arrondis par défaut
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',  // Pas de majuscules automatiques
          borderRadius: 8
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    }
  }
})

// ========================================
// CONFIGURATION DES TOASTS
// ========================================

/**
 * Configuration des notifications toast
 * 
 * POSITIONS DISPONIBLES :
 * - top-right (par défaut)
 * - top-center
 * - top-left
 * - bottom-right
 * - bottom-center
 * - bottom-left
 */
const toastConfig = {
  position: 'top-right' as const,
  duration: 4000,
  style: {
    background: '#363636',
    color: '#fff',
    borderRadius: '8px',
    fontSize: '14px'
  }
}

// ========================================
// RENDU DE L'APPLICATION
// ========================================

/**
 * Point d'entrée principal de l'application
 * 
 * HIÉRARCHIE DES PROVIDERS :
 * 1. QueryClientProvider - Gestion des requêtes
 * 2. ThemeProvider - Thème Material-UI
 * 3. BrowserRouter - Navigation
 * 4. AuthProvider - Authentification
 * 5. OrganizationProvider - Contexte organisation
 * 6. Toaster - Notifications
 */
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Provider pour la gestion des requêtes API */}
    <QueryClientProvider client={queryClient}>
      {/* Provider pour le thème Material-UI */}
      <ThemeProvider theme={theme}>
        {/* Reset CSS et styles de base */}
        <CssBaseline />
        
        {/* Provider pour la navigation */}
        <BrowserRouter>
          {/* Provider pour l'authentification */}
          <AuthProvider>
            {/* Provider pour le contexte organisation */}
            <OrganizationProvider>
              {/* Application principale */}
              <App />
              
              {/* Configuration des notifications toast */}
              <Toaster {...toastConfig} />
            </OrganizationProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
) 