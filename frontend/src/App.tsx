/**
 * COMPOSANT APP PRINCIPAL - SOCIALCARE HUB FRONTEND
 * ================================================
 * 
 * Ce composant est le cœur de l'application React.
 * Il gère le routing et la structure générale de l'interface.
 * 
 * FONCTIONNALITÉS :
 * - Routing entre les pages
 * - Gestion de l'authentification
 * - Layout principal avec sidebar
 * - Protection des routes
 * - Gestion des erreurs globales
 * 
 * ARCHITECTURE :
 * App → Layout → Sidebar + Content → Pages → Components
 */

import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box, CircularProgress, Alert } from '@mui/material'
import { useAuth } from './hooks/useAuth'

// Import des composants de layout
import Layout from './components/Layout/Layout'
import LoadingSpinner from './components/Common/LoadingSpinner'

// Import des pages (lazy loading pour optimiser les performances)
const Login = React.lazy(() => import('./pages/Auth/Login'))
const Register = React.lazy(() => import('./pages/Auth/Register'))
const Dashboard = React.lazy(() => import('./pages/Dashboard/Dashboard'))
const Clients = React.lazy(() => import('./pages/Clients/Clients'))
const ClientDetail = React.lazy(() => import('./pages/Clients/ClientDetail'))
const Plans = React.lazy(() => import('./pages/Plans/Plans'))
const Evaluations = React.lazy(() => import('./pages/Evaluations/Evaluations'))
const Resources = React.lazy(() => import('./pages/Resources/Resources'))
const Users = React.lazy(() => import('./pages/Users/Users'))
const Settings = React.lazy(() => import('./pages/Settings/Settings'))
const Profile = React.lazy(() => import('./pages/Profile/Profile'))
const NotFound = React.lazy(() => import('./pages/NotFound/NotFound'))

// ========================================
// COMPOSANT DE CHARGEMENT
// ========================================

/**
 * Composant de chargement pour le lazy loading
 * Affiche un spinner pendant le chargement des pages
 */
const PageLoader: React.FC = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="400px"
  >
    <CircularProgress size={40} />
  </Box>
)

// ========================================
// COMPOSANT DE PROTECTION DES ROUTES
// ========================================

/**
 * Composant pour protéger les routes nécessitant une authentification
 * Redirige vers la page de connexion si l'utilisateur n'est pas connecté
 */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()

  // Affichage du loader pendant la vérification d'authentification
  if (isLoading) {
    return <LoadingSpinner />
  }

  // Redirection vers la page de connexion si non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

// ========================================
// COMPOSANT APP PRINCIPAL
// ========================================

/**
 * Composant App principal
 * 
 * GÈRE :
 * - Le routing de l'application
 * - La protection des routes
 * - Le layout principal
 * - Les erreurs globales
 */
const App: React.FC = () => {
  const { isAuthenticated } = useAuth()

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      {/* Suspense pour le lazy loading des pages */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ======================================== */}
          {/* ROUTES PUBLIQUES (NON AUTHENTIFIÉES) */}
          {/* ======================================== */}
          
          {/* Page de connexion */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            } 
          />
          
          {/* Page d'inscription */}
          <Route 
            path="/register" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
            } 
          />

          {/* ======================================== */}
          {/* ROUTES PROTÉGÉES (AUTHENTIFIÉES) */}
          {/* ======================================== */}
          
          {/* Layout principal avec sidebar */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            {/* Redirection par défaut vers le dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            {/* Dashboard principal */}
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Gestion des clients */}
            <Route path="clients" element={<Clients />} />
            <Route path="clients/:id" element={<ClientDetail />} />
            
            {/* Gestion des plans d'intervention */}
            <Route path="plans" element={<Plans />} />
            
            {/* Gestion des évaluations */}
            <Route path="evaluations" element={<Evaluations />} />
            
            {/* Gestion des ressources */}
            <Route path="resources" element={<Resources />} />
            
            {/* Gestion des utilisateurs (admin seulement) */}
            <Route path="users" element={<Users />} />
            
            {/* Paramètres et profil */}
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* ======================================== */}
          {/* ROUTES D'ERREUR */}
          {/* ======================================== */}
          
          {/* Page 404 - Route non trouvée */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      {/* ======================================== */}
      {/* GESTIONNAIRE D'ERREURS GLOBAL */}
      {/* ======================================== */}
      
      {/* Ici on pourrait ajouter un ErrorBoundary pour capturer les erreurs */}
      {/* et afficher une page d'erreur appropriée */}
    </Box>
  )
}

export default App 