/**
 * COMPOSANT LAYOUT PRINCIPAL - SOCIALCARE HUB FRONTEND
 * ===================================================
 * 
 * Layout principal de l'application avec sidebar et contenu.
 * Gère la structure générale de l'interface utilisateur.
 * 
 * FONCTIONNALITÉS :
 * - Sidebar de navigation
 * - Zone de contenu principal
 * - Header avec informations utilisateur
 * - Responsive design
 * - Gestion des états de chargement
 * 
 * ARCHITECTURE :
 * Layout → Sidebar + MainContent → Pages
 */

import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material'
import {
  Menu as MenuIcon,
  Dashboard,
  People,
  Assignment,
  Assessment,
  Business,
  Settings,
  AccountCircle,
  Logout,
  Notifications,
  Search
} from '@mui/icons-material'
import { useAuth } from '../../hooks/useAuth'
import { useOrganization } from '../../contexts/OrganizationContext'

// ========================================
// CONFIGURATION DE LA SIDEBAR
// ========================================

/**
 * Configuration des éléments de navigation
 */
const navigationItems = [
  {
    title: 'Tableau de bord',
    path: '/dashboard',
    icon: Dashboard,
    roles: ['ADMIN', 'MANAGER', 'ASSISTANT', 'COORDINATOR', 'SPECIALIST']
  },
  {
    title: 'Clients',
    path: '/clients',
    icon: People,
    roles: ['ADMIN', 'MANAGER', 'ASSISTANT', 'COORDINATOR', 'SPECIALIST']
  },
  {
    title: 'Plans d\'intervention',
    path: '/plans',
    icon: Assignment,
    roles: ['ADMIN', 'MANAGER', 'ASSISTANT', 'COORDINATOR']
  },
  {
    title: 'Évaluations',
    path: '/evaluations',
    icon: Assessment,
    roles: ['ADMIN', 'MANAGER', 'ASSISTANT', 'SPECIALIST']
  },
  {
    title: 'Ressources',
    path: '/resources',
    icon: Business,
    roles: ['ADMIN', 'MANAGER', 'ASSISTANT', 'COORDINATOR']
  },
  {
    title: 'Utilisateurs',
    path: '/users',
    icon: People,
    roles: ['ADMIN', 'MANAGER']
  }
]

// ========================================
// COMPOSANT SIDEBAR
// ========================================

/**
 * Composant Sidebar
 * Affiche la navigation principale de l'application
 */
interface SidebarProps {
  open: boolean
  onClose: () => void
  variant: 'permanent' | 'persistent' | 'temporary'
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose, variant }) => {
  const theme = useTheme()
  const { user, hasRole } = useAuth()
  const { organization } = useOrganization()

  // Filtrer les éléments de navigation selon le rôle
  const filteredItems = navigationItems.filter(item =>
    item.roles.includes(user?.role || '')
  )

  const drawerContent = (
    <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header de la sidebar */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          SocialCare Hub
        </Typography>
        {organization && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {organization.name}
          </Typography>
        )}
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, py: 2 }}>
        {filteredItems.map((item) => {
          const Icon = item.icon
          return (
            <Box
              key={item.path}
              sx={{
                px: 2,
                py: 1,
                mx: 1,
                borderRadius: 1,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Icon color="action" />
                <Typography variant="body2">{item.title}</Typography>
              </Box>
            </Box>
          )
        })}
      </Box>

      {/* Footer de la sidebar */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Avatar sx={{ width: 32, height: 32 }}>
            {user?.firstName?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.role}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  )

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box'
        }
      }}
    >
      {drawerContent}
    </Drawer>
  )
}

// ========================================
// COMPOSANT HEADER
// ========================================

/**
 * Composant Header
 * Affiche la barre supérieure avec les actions utilisateur
 */
interface HeaderProps {
  onMenuClick: () => void
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleProfileMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    logout()
    handleProfileMenuClose()
  }

  return (
    <AppBar position="fixed" sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        {/* Bouton menu pour mobile */}
        <IconButton
          color="inherit"
          aria-label="ouvrir le menu"
          edge="start"
          onClick={onMenuClick}
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        {/* Titre de l'application */}
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          SocialCare Hub
        </Typography>

        {/* Actions utilisateur */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Recherche */}
          <IconButton color="inherit" aria-label="rechercher">
            <Search />
          </IconButton>

          {/* Notifications */}
          <IconButton color="inherit" aria-label="notifications">
            <Notifications />
          </IconButton>

          {/* Menu utilisateur */}
          <IconButton
            color="inherit"
            onClick={handleProfileMenuOpen}
            aria-label="menu utilisateur"
          >
            <AccountCircle />
          </IconButton>

          {/* Menu déroulant utilisateur */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}
          >
            <MenuItem onClick={handleProfileMenuClose}>
              <AccountCircle sx={{ mr: 1 }} />
              Profil
            </MenuItem>
            <MenuItem onClick={handleProfileMenuClose}>
              <Settings sx={{ mr: 1 }} />
              Paramètres
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1 }} />
              Déconnexion
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

// ========================================
// COMPOSANT LAYOUT PRINCIPAL
// ========================================

/**
 * Composant Layout principal
 * Gère la structure générale de l'application
 */
const Layout: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile)

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleSidebarClose = () => {
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  // Déterminer le variant du drawer selon la taille d'écran
  const drawerVariant = isMobile ? 'temporary' : 'permanent'

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* Header */}
      <Header onMenuClick={handleSidebarToggle} />

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={handleSidebarClose}
        variant={drawerVariant}
      />

      {/* Contenu principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        {/* Toolbar pour compenser la hauteur du header */}
        <Toolbar />

        {/* Zone de contenu */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            backgroundColor: 'background.default',
            p: 3
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}

export default Layout 