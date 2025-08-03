# Service Évaluation - SocialCare Hub

## 🎯 Description

Le Service Évaluation est un microservice spécialisé dans la gestion des évaluations, diagnostics IA, rapports et indicateurs pour le travail social. Il fournit des outils avancés d'analyse et de suivi des progrès des clients.

## 🚀 Fonctionnalités

### 📋 Questionnaires
- Création et gestion de questionnaires personnalisés
- Types de questions variés (choix multiples, texte, échelle, etc.)
- Validation et règles de scoring configurables
- Templates réutilisables
- Versioning des questionnaires

### 🔍 Évaluations
- Création et suivi d'évaluations client
- Calcul automatique des scores
- Gestion des statuts (brouillon, en cours, terminé, etc.)
- Historique des évaluations
- Export des données

### 🤖 Diagnostic IA
- Analyse de sentiment des réponses textuelles
- Évaluation automatique des risques
- Prédiction des progrès
- Détection de mots-clés à risque
- Recommandations générées par IA

### 📊 Rapports
- Génération automatique de rapports
- Export PDF avec graphiques
- Rapports hebdomadaires/mensuels
- Indicateurs de performance
- Tableaux de bord personnalisés

### 📈 Analytics
- Métriques de performance
- Analyse des tendances
- Statistiques par catégorie
- Suivi des progrès
- Alertes automatiques

## 🏗️ Architecture

### Modèles de données
- **Questionnaire**: Définition des questionnaires
- **Question**: Questions individuelles avec types et règles
- **Evaluation**: Évaluations client avec scores et statuts
- **Answer**: Réponses aux questions
- **AIDiagnostic**: Résultats des analyses IA
- **Report**: Rapports générés
- **Indicator**: Indicateurs de performance

### Services
- **AIService**: Analyse IA et diagnostics
- **ReportService**: Génération de rapports
- **AnalyticsService**: Calcul des métriques

## 🛠️ Installation

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- OpenAI API Key (optionnel)

### Installation
```bash
# Cloner le service
cd backend/evaluation-service

# Installer les dépendances
npm install

# Configurer l'environnement
cp env.example .env
# Éditer .env avec vos configurations

# Générer le client Prisma
npm run db:generate

# Migrer la base de données
npm run db:migrate

# Démarrer en développement
npm run dev
```

## 🔧 Configuration

### Variables d'environnement
```env
# Service
PORT=3004
NODE_ENV=development

# Base de données
DATABASE_URL="postgresql://user:password@localhost:5432/socialcare_hub_evaluation"
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# OpenAI (pour l'IA)
OPENAI_API_KEY=your-openai-api-key

# Origines autorisées
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 📡 API Endpoints

### Questionnaires
- `GET /api/questionnaires` - Liste des questionnaires
- `GET /api/questionnaires/:id` - Détails d'un questionnaire
- `POST /api/questionnaires` - Créer un questionnaire
- `PUT /api/questionnaires/:id` - Modifier un questionnaire
- `DELETE /api/questionnaires/:id` - Supprimer un questionnaire
- `GET /api/questionnaires/:id/statistics` - Statistiques

### Évaluations
- `GET /api/evaluations` - Liste des évaluations
- `GET /api/evaluations/:id` - Détails d'une évaluation
- `POST /api/evaluations` - Créer une évaluation
- `PUT /api/evaluations/:id` - Modifier une évaluation
- `POST /api/evaluations/:id/answers` - Soumettre des réponses
- `DELETE /api/evaluations/:id` - Supprimer une évaluation

### Diagnostics IA
- `GET /api/ai-diagnostics` - Liste des diagnostics
- `POST /api/ai-diagnostics` - Lancer un diagnostic
- `GET /api/ai-diagnostics/:id` - Résultats d'un diagnostic

### Rapports
- `GET /api/reports` - Liste des rapports
- `POST /api/reports` - Générer un rapport
- `GET /api/reports/:id` - Détails d'un rapport
- `GET /api/reports/:id/download` - Télécharger un rapport

### Indicateurs
- `GET /api/indicators` - Liste des indicateurs
- `POST /api/indicators` - Créer un indicateur
- `GET /api/indicators/:id` - Détails d'un indicateur

### Analytics
- `GET /api/analytics/trends` - Analyse des tendances
- `GET /api/analytics/metrics` - Métriques globales
- `GET /api/analytics/dashboard` - Tableau de bord

## 🤖 Intelligence Artificielle

### Analyse de sentiment
- Analyse automatique des réponses textuelles
- Détection d'émotions et de signaux d'alerte
- Scoring de sentiment (-5 à +5)

### Évaluation des risques
- Détection automatique des niveaux de risque
- Analyse des mots-clés à risque
- Recommandations personnalisées
- Niveaux: LOW, MEDIUM, HIGH, CRITICAL

### Prédiction des progrès
- Analyse des tendances historiques
- Prédiction des scores futurs
- Estimation des délais d'amélioration
- Facteurs influençant les prédictions

## 📊 Rapports et Analytics

### Types de rapports
- **Résumé d'évaluation**: Synthèse complète
- **Évaluation des risques**: Analyse détaillée des risques
- **Rapport de progrès**: Suivi des améliorations
- **Plan d'intervention**: Recommandations d'actions
- **Rapport de conformité**: Vérification des standards

### Indicateurs
- **Numériques**: Scores, durées, compteurs
- **Pourcentages**: Taux de complétion, réussite
- **Évaluations**: Notes, ratings
- **Tendances**: Évolution dans le temps

## ⏰ Tâches automatiques

### Tâches cron
- **Quotidienne (2h)**: Analyse des évaluations en attente
- **Hebdomadaire (3h lundi)**: Génération des rapports hebdomadaires
- **Mensuelle (4h 1er du mois)**: Calcul des métriques mensuelles

### Notifications
- Alertes de risques élevés
- Rappels d'évaluations en retard
- Notifications de nouveaux rapports
- Résumés périodiques

## 🔒 Sécurité

- Authentification JWT obligatoire
- Autorisation basée sur les rôles
- Isolation par organisation
- Validation des données d'entrée
- Logs de sécurité
- Chiffrement des données sensibles

## 📈 Performance

- Cache Redis pour les données fréquentes
- Pagination des résultats
- Compression des réponses
- Optimisation des requêtes Prisma
- Monitoring des performances

## 🧪 Tests

```bash
# Tests unitaires
npm run test

# Tests en mode watch
npm run test:watch

# Couverture de code
npm run test:coverage
```

## 📝 Logs

- Logs structurés avec Winston
- Niveaux: error, warn, info, debug
- Rotation automatique des fichiers
- Logs de requêtes HTTP
- Logs de sécurité

## 🚀 Déploiement

### Docker
```bash
# Build de l'image
docker build -t evaluation-service .

# Exécution
docker run -p 3004:3004 evaluation-service
```

### Docker Compose
```yaml
evaluation-service:
  build: ./backend/evaluation-service
  ports:
    - "3004:3004"
  environment:
    - DATABASE_URL=postgresql://user:password@postgres:5432/socialcare_hub_evaluation
    - REDIS_URL=redis://redis:6379
  depends_on:
    - postgres
    - redis
```

## 🤝 Intégration

### Services connectés
- **API Gateway**: Point d'entrée
- **User Service**: Authentification
- **Client Service**: Données clients
- **Planning Service**: Suivi des objectifs

### APIs externes
- **OpenAI**: Analyse IA
- **S3**: Stockage des rapports
- **Email**: Notifications
- **SMS**: Alertes urgentes

## 📚 Documentation

- [Architecture détaillée](./docs/architecture.md)
- [Guide d'utilisation](./docs/user-guide.md)
- [API Reference](./docs/api.md)
- [Guide de développement](./docs/development.md)

## 🐛 Support

- Issues: GitHub Issues
- Documentation: `/docs`
- Logs: `logs/` directory
- Monitoring: Health check `/health`

---

**Service Évaluation** - Intelligence artificielle au service du travail social 🤖 