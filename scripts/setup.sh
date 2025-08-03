#!/bin/bash

# Script de setup pour SocialCare Hub
# Ce script initialise l'environnement de développement

set -e

echo "🚀 Démarrage du setup SocialCare Hub..."

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier les prérequis
check_prerequisites() {
    print_status "Vérification des prérequis..."
    
    # Vérifier Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js n'est pas installé. Veuillez l'installer depuis https://nodejs.org/"
        exit 1
    fi
    
    # Vérifier npm
    if ! command -v npm &> /dev/null; then
        print_error "npm n'est pas installé."
        exit 1
    fi
    
    # Vérifier Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker n'est pas installé. L'installation locale sera utilisée."
        DOCKER_AVAILABLE=false
    else
        DOCKER_AVAILABLE=true
        print_success "Docker est disponible"
    fi
    
    # Vérifier Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_warning "Docker Compose n'est pas installé."
        DOCKER_COMPOSE_AVAILABLE=false
    else
        DOCKER_COMPOSE_AVAILABLE=true
        print_success "Docker Compose est disponible"
    fi
    
    print_success "Prérequis vérifiés"
}

# Installer les dépendances
install_dependencies() {
    print_status "Installation des dépendances..."
    
    # Installer les dépendances principales
    npm install
    
    # Installer les dépendances du backend
    if [ -d "backend/api-gateway" ]; then
        print_status "Installation des dépendances API Gateway..."
        cd backend/api-gateway && npm install && cd ../..
    fi
    
    if [ -d "backend/user-service" ]; then
        print_status "Installation des dépendances User Service..."
        cd backend/user-service && npm install && cd ../..
    fi
    
    print_success "Dépendances installées"
}

# Configurer l'environnement
setup_environment() {
    print_status "Configuration de l'environnement..."
    
    # Créer le fichier .env s'il n'existe pas
    if [ ! -f ".env" ]; then
        print_status "Création du fichier .env..."
        cp backend/api-gateway/env.example .env
        print_warning "Veuillez configurer les variables d'environnement dans le fichier .env"
    fi
    
    # Créer les dossiers nécessaires
    mkdir -p logs
    mkdir -p data/postgres
    mkdir -p data/redis
    
    print_success "Environnement configuré"
}

# Démarrer avec Docker
start_with_docker() {
    if [ "$DOCKER_AVAILABLE" = true ] && [ "$DOCKER_COMPOSE_AVAILABLE" = true ]; then
        print_status "Démarrage avec Docker Compose..."
        
        # Construire les images
        docker-compose build
        
        # Démarrer les services
        docker-compose up -d
        
        print_success "Services démarrés avec Docker"
        print_status "API Gateway: http://localhost:3000"
        print_status "Frontend: http://localhost:5173"
        print_status "Base de données: localhost:5432"
        
    else
        print_warning "Docker non disponible, démarrage en mode local..."
        start_local
    fi
}

# Démarrer en mode local
start_local() {
    print_status "Démarrage en mode local..."
    
    # Démarrer PostgreSQL (si disponible)
    if command -v psql &> /dev/null; then
        print_status "Vérification de PostgreSQL..."
        # Ici on pourrait ajouter la logique pour démarrer PostgreSQL localement
    fi
    
    # Démarrer Redis (si disponible)
    if command -v redis-server &> /dev/null; then
        print_status "Démarrage de Redis..."
        redis-server --daemonize yes
    fi
    
    # Démarrer les services backend
    print_status "Démarrage des services backend..."
    
    # API Gateway
    if [ -d "backend/api-gateway" ]; then
        cd backend/api-gateway
        npm run dev &
        cd ../..
    fi
    
    # User Service
    if [ -d "backend/user-service" ]; then
        cd backend/user-service
        npm run dev &
        cd ../..
    fi
    
    print_success "Services démarrés en mode local"
    print_status "API Gateway: http://localhost:3000"
    print_status "User Service: http://localhost:3001"
}

# Afficher les informations de connexion
show_connection_info() {
    echo ""
    echo "🎉 SocialCare Hub est prêt !"
    echo ""
    echo "📊 Services disponibles :"
    echo "  • API Gateway: http://localhost:3000"
    echo "  • User Service: http://localhost:3001"
    echo "  • Frontend: http://localhost:5173"
    echo "  • Base de données: localhost:5432"
    echo ""
    echo "🔧 Commandes utiles :"
    echo "  • Arrêter les services: docker-compose down"
    echo "  • Voir les logs: docker-compose logs -f"
    echo "  • Redémarrer: docker-compose restart"
    echo ""
    echo "📚 Documentation :"
    echo "  • README.md pour plus d'informations"
    echo "  • /docs pour la documentation technique"
    echo ""
}

# Fonction principale
main() {
    echo "=========================================="
    echo "  SocialCare Hub - Setup Script"
    echo "=========================================="
    echo ""
    
    check_prerequisites
    install_dependencies
    setup_environment
    
    # Demander le mode de démarrage
    echo ""
    echo "Choisissez le mode de démarrage :"
    echo "1. Docker (recommandé)"
    echo "2. Local"
    echo "3. Quitter"
    echo ""
    read -p "Votre choix (1-3): " choice
    
    case $choice in
        1)
            start_with_docker
            ;;
        2)
            start_local
            ;;
        3)
            print_status "Setup annulé"
            exit 0
            ;;
        *)
            print_error "Choix invalide"
            exit 1
            ;;
    esac
    
    show_connection_info
}

# Exécuter le script principal
main "$@" 