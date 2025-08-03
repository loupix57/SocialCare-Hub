/**
 * PAGE DE CONNEXION - SOCIALCARE HUB FRONTEND
 * ==========================================
 * 
 * Page de connexion avec formulaire d'authentification.
 * Gère la connexion des utilisateurs avec validation
 * et gestion des erreurs.
 * 
 * FONCTIONNALITÉS :
 * - Formulaire de connexion
 * - Validation des champs
 * - Gestion des erreurs
 * - Design responsive
 * - Accessibilité
 * 
 * SÉCURITÉ :
 * - Validation côté client
 * - Protection contre les attaques
 * - Messages d'erreur sécurisés
 */

import React, { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Container
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Login as LoginIcon
} from '@mui/icons-material'
import { useAuth } from '../../hooks/useAuth'

// ========================================
// COMPOSANT PAGE DE CONNEXION
// ========================================

/**
 * Page de connexion principale
 * 
 * @returns Élément JSX de la page de connexion
 */
const Login: React.FC = () => {
  const { login, isLoading } = useAuth()
  
  // État local
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string>('')

  // ========================================
  // GESTION DES ÉVÉNEMENTS
  // ========================================

  /**
   * Gère les changements dans les champs du formulaire
   * 
   * @param e - Événement de changement
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
    
    // Effacer l'erreur de soumission
    if (submitError) {
      setSubmitError('')
    }
  }

  /**
   * Valide les champs du formulaire
   * 
   * @returns true si le formulaire est valide
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Validation email
    if (!formData.email) {
      newErrors.email = 'L\'email est requis'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide'
    }

    // Validation mot de passe
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Gère la soumission du formulaire
   * 
   * @param e - Événement de soumission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation du formulaire
    if (!validateForm()) {
      return
    }

    try {
      // Tentative de connexion
      await login(formData.email, formData.password)
    } catch (error) {
      // Gestion des erreurs de connexion
      const errorMessage = error instanceof Error ? error.message : 'Erreur de connexion'
      setSubmitError(errorMessage)
    }
  }

  /**
   * Bascule l'affichage du mot de passe
   */
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  // ========================================
  // RENDU DE LA PAGE
  // ========================================

  return (
    <Container maxWidth="sm">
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
            p: 4,
            width: '100%',
            maxWidth: 400,
            borderRadius: 2
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="primary">
              SocialCare Hub
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Connectez-vous à votre compte
            </Typography>
          </Box>

          {/* Formulaire */}
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            {/* Erreur générale */}
            {submitError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {submitError}
              </Alert>
            )}

            {/* Champ email */}
            <TextField
              fullWidth
              name="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              error={!!errors.email}
              helperText={errors.email}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                )
              }}
              disabled={isLoading}
            />

            {/* Champ mot de passe */}
            <TextField
              fullWidth
              name="password"
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange}
              error={!!errors.password}
              helperText={errors.password}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      disabled={isLoading}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              disabled={isLoading}
            />

            {/* Bouton de connexion */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              startIcon={<LoginIcon />}
              sx={{ mt: 3, mb: 2, py: 1.5 }}
            >
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </Button>

            {/* Liens utiles */}
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                variant="body2"
                color="primary"
                sx={{ textDecoration: 'none' }}
              >
                Mot de passe oublié ?
              </Link>
            </Box>

            <Divider sx={{ my: 3 }}>
              <Typography variant="body2" color="text.secondary">
                ou
              </Typography>
            </Divider>

            {/* Lien d'inscription */}
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Pas encore de compte ?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
                  color="primary"
                  sx={{ textDecoration: 'none', fontWeight: 'medium' }}
                >
                  S'inscrire
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}

export default Login 