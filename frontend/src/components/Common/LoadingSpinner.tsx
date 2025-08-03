/**
 * COMPOSANT LOADING SPINNER - SOCIALCARE HUB FRONTEND
 * ==================================================
 * 
 * Composant de spinner de chargement réutilisable.
 * Affiche un indicateur de chargement avec différentes tailles
 * et couleurs personnalisables.
 * 
 * FONCTIONNALITÉS :
 * - Différentes tailles de spinner
 * - Couleurs personnalisables
 * - Animation fluide
 * - Accessibilité
 * - Responsive design
 * 
 * UTILITÉ :
 * - Indication de chargement
 * - États de traitement
 * - Feedback utilisateur
 * - Amélioration de l'UX
 */

import React from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface pour les props du composant LoadingSpinner
 */
interface LoadingSpinnerProps {
  /** Taille du spinner (small, medium, large) */
  size?: 'small' | 'medium' | 'large'
  /** Couleur du spinner */
  color?: 'primary' | 'secondary' | 'inherit'
  /** Texte à afficher sous le spinner */
  text?: string
  /** Centrer le spinner dans son conteneur */
  centered?: boolean
  /** Hauteur minimale du conteneur */
  minHeight?: string | number
  /** Afficher le spinner en mode overlay */
  overlay?: boolean
  /** Couleur de fond pour l'overlay */
  overlayColor?: string
}

// ========================================
// CONFIGURATION DES TAILLES
// ========================================

/**
 * Configuration des tailles de spinner
 */
const sizeConfig = {
  small: {
    spinner: 20,
    text: 'body2'
  },
  medium: {
    spinner: 40,
    text: 'body1'
  },
  large: {
    spinner: 60,
    text: 'h6'
  }
}

// ========================================
// COMPOSANT LOADING SPINNER
// ========================================

/**
 * Composant LoadingSpinner
 * 
 * @param props - Propriétés du composant
 * @returns Élément JSX du spinner
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color = 'primary',
  text,
  centered = true,
  minHeight = '200px',
  overlay = false,
  overlayColor = 'rgba(255, 255, 255, 0.8)'
}) => {
  // Configuration de la taille
  const config = sizeConfig[size]
  
  // Styles de base
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: centered ? minHeight : 'auto',
    gap: 2,
    ...(overlay && {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: overlayColor,
      zIndex: 1000
    })
  }

  return (
    <Box sx={containerStyle}>
      {/* Spinner principal */}
      <CircularProgress
        size={config.spinner}
        color={color}
        aria-label="Chargement en cours"
      />
      
      {/* Texte optionnel */}
      {text && (
        <Typography
          variant={config.text as any}
          color="text.secondary"
          textAlign="center"
          sx={{ mt: 1 }}
        >
          {text}
        </Typography>
      )}
    </Box>
  )
}

export default LoadingSpinner 