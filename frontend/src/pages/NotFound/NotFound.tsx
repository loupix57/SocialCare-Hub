/**
 * PAGE 404 - SOCIALCARE HUB FRONTEND
 * =================================
 * 
 * Page d'erreur 404 pour les routes non trouvées.
 * Interface utilisateur claire et navigation de retour.
 * 
 * FONCTIONNALITÉS :
 * - Message d'erreur clair
 * - Navigation de retour
 * - Design cohérent
 * - Accessibilité
 */

import React from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Typography,
  Button,
  Container,
  Paper
} from '@mui/material'
import { Home, ArrowBack } from '@mui/icons-material'

// ========================================
// COMPOSANT PAGE 404
// ========================================

/**
 * Page 404 - Route non trouvée
 * 
 * @returns Élément JSX de la page 404
 */
const NotFound: React.FC = () => {
  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 4
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: 2,
            maxWidth: 500
          }}
        >
          {/* Code d'erreur */}
          <Typography variant="h1" component="h1" color="primary" gutterBottom>
            404
          </Typography>

          {/* Titre */}
          <Typography variant="h4" component="h2" gutterBottom>
            Page non trouvée
          </Typography>

          {/* Description */}
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
          </Typography>

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              component={RouterLink}
              to="/"
              variant="contained"
              startIcon={<Home />}
              size="large"
            >
              Accueil
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              size="large"
              onClick={() => window.history.back()}
            >
              Retour
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}

export default NotFound 