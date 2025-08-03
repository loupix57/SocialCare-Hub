/**
 * PAGE DASHBOARD - SOCIALCARE HUB FRONTEND
 * =======================================
 * 
 * Page d'accueil principale avec aperçu des données
 * et accès rapide aux fonctionnalités principales.
 * 
 * FONCTIONNALITÉS :
 * - Vue d'ensemble des statistiques
 * - Accès rapide aux modules
 * - Notifications importantes
 * - Graphiques et métriques
 * 
 * UTILITÉ :
 * - Point d'entrée principal
 * - Vue d'ensemble de l'activité
 * - Navigation rapide
 */

import React from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Avatar
} from '@mui/material'
import {
  People,
  Assignment,
  Assessment,
  Business,
  TrendingUp,
  Notifications,
  Schedule,
  CheckCircle
} from '@mui/icons-material'
import { useAuth } from '../../hooks/useAuth'
import { useOrganization } from '../../contexts/OrganizationContext'

// ========================================
// COMPOSANT DASHBOARD
// ========================================

/**
 * Page Dashboard principale
 * 
 * @returns Élément JSX du dashboard
 */
const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const { organization } = useOrganization()

  // Données de démonstration
  const stats = {
    clients: 156,
    plans: 89,
    evaluations: 234,
    resources: 45
  }

  const recentActivities = [
    {
      id: 1,
      type: 'client',
      title: 'Nouveau client ajouté',
      description: 'Marie Dupont a été ajoutée au système',
      time: 'Il y a 2 heures',
      status: 'success'
    },
    {
      id: 2,
      type: 'plan',
      title: 'Plan d\'intervention mis à jour',
      description: 'Plan pour Jean Martin mis à jour',
      time: 'Il y a 4 heures',
      status: 'info'
    },
    {
      id: 3,
      type: 'evaluation',
      title: 'Évaluation terminée',
      description: 'Évaluation sociale pour Sophie Bernard',
      time: 'Il y a 6 heures',
      status: 'success'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'success'
      case 'warning':
        return 'warning'
      case 'error':
        return 'error'
      default:
        return 'info'
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'client':
        return <People />
      case 'plan':
        return <Assignment />
      case 'evaluation':
        return <Assessment />
      case 'resource':
        return <Business />
      default:
        return <Notifications />
    }
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Tableau de bord
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Bienvenue, {user?.firstName} {user?.lastName}
        </Typography>
      </Box>

      {/* Statistiques */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom variant="body2">
                    Clients
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.clients}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <People />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom variant="body2">
                    Plans d'intervention
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.plans}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'secondary.main' }}>
                  <Assignment />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom variant="body2">
                    Évaluations
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.evaluations}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <Assessment />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom variant="body2">
                    Ressources
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.resources}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <Business />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Contenu principal */}
      <Grid container spacing={3}>
        {/* Activités récentes */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Activités récentes
            </Typography>
            <List>
              {recentActivities.map((activity) => (
                <ListItem key={activity.id} divider>
                  <ListItemIcon>
                    {getActivityIcon(activity.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={activity.title}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {activity.description}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            {activity.time}
                          </Typography>
                          <Chip
                            label={activity.status}
                            size="small"
                            color={getStatusColor(activity.status) as any}
                          />
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Informations rapides */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Informations rapides
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Organisation
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {organization?.name || 'Organisation'}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Rôle utilisateur
              </Typography>
              <Typography variant="body1" fontWeight="medium">
                {user?.role || 'Utilisateur'}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Prochaines actions
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <Schedule color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Rendez-vous client"
                    secondary="Demain à 14h00"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircle color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Évaluation à compléter"
                    secondary="Marie Dupont"
                  />
                </ListItem>
              </List>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard 