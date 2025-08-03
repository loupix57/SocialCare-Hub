# Service Client - SocialCare Hub

Service de gestion des clients pour la plateforme SocialCare Hub.

## 🚀 Fonctionnalités

### Gestion des Clients
- ✅ CRUD complet des clients
- ✅ Recherche et filtrage avancés
- ✅ Pagination et tri
- ✅ Gestion des statuts et priorités
- ✅ Export CSV/PDF
- ✅ Actions en lot

### Documents
- 📄 Upload et gestion de documents
- 📄 Catégorisation (identité, médical, légal, etc.)
- 📄 Contrôle d'accès privé/public
- 📄 Historique des versions

### Évaluations
- 📊 Création d'évaluations personnalisées
- 📊 Questionnaires dynamiques
- 📊 Scores et résultats
- 📊 Historique des évaluations

### Rendez-vous
- 📅 Planification de rendez-vous
- 📅 Gestion des conflits
- 📅 Rappels automatiques
- 📅 Types multiples (visite, téléphone, vidéo)

### Interventions
- 🎯 Suivi des interventions
- 🎯 Types d'interventions
- 🎯 Résultats et outcomes
- 🎯 Planification temporelle

### Notes et Observations
- 📝 Notes privées et publiques
- 📝 Catégorisation des notes
- 📝 Historique chronologique
- 📝 Recherche dans les notes

### Famille et Relations
- 👨‍👩‍👧‍👦 Gestion des membres de famille
- 👨‍👩‍👧‍👦 Relations et contacts d'urgence
- 👨‍👩‍👧‍👦 Informations de contact

### Objectifs et Suivi
- 🎯 Définition d'objectifs
- 🎯 Suivi des progrès
- 🎯 Échéances et rappels
- 🎯 Évaluation des résultats

### Orientations
- 🔄 Gestion des orientations
- 🔄 Suivi des réponses
- 🔄 Services externes
- 🔄 Historique des orientations

### Dossiers Financiers
- 💰 Suivi financier
- 💰 Revenus et dépenses
- 💰 Aides et subventions
- 💰 Rapports financiers

## 🏗️ Architecture

```
Service Client (Port 3002)
├── Controllers/
│   ├── ClientController.ts
│   ├── DocumentController.ts
│   ├── AssessmentController.ts
│   └── ...
├── Routes/
│   ├── clientRoutes.ts
│   ├── documentRoutes.ts
│   └── ...
├── Middleware/
│   ├── auth.ts
│   ├── validation.ts
│   └── errorHandler.ts
├── Models/
│   └── (Prisma Schema)
├── Services/
│   └── (Business Logic)
└── Utils/
    └── logger.ts
```

## 🛠️ Technologies

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Base de données**: PostgreSQL + Prisma ORM
- **Authentification**: JWT
- **Validation**: Joi
- **Logging**: Winston
- **Sécurité**: Helmet, CORS, Rate Limiting
- **Containerisation**: Docker

## 📋 Prérequis

- Node.js 18+
- PostgreSQL 15+
- Redis (optionnel)
- Docker & Docker Compose

## 🚀 Installation

### 1. Cloner le projet
```bash
git clone <repository-url>
cd SocialCare_Hub/backend/client-service
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration de l'environnement
```bash
cp env.example .env
# Éditer le fichier .env avec vos configurations
```

### 4. Configuration de la base de données
```bash
# Générer le client Prisma
npx prisma generate

# Créer les migrations
npx prisma migrate dev

# (Optionnel) Ouvrir Prisma Studio
npx prisma studio
```

### 5. Démarrage
```bash
# Mode développement
npm run dev

# Mode production
npm run build
npm start
```

## 🐳 Docker

### Construction de l'image
```bash
docker build -t socialcare-client-service .
```

### Démarrage avec Docker Compose
```bash
# Depuis la racine du projet
docker-compose up client-service
```

## 📚 API Endpoints

### Clients
```
GET    /api/clients              # Liste des clients
GET    /api/clients/search       # Recherche de clients
GET    /api/clients/:id          # Détails d'un client
POST   /api/clients              # Créer un client
PUT    /api/clients/:id          # Modifier un client
DELETE /api/clients/:id          # Supprimer un client
```

### Statistiques
```
GET    /api/clients/stats/overview     # Vue d'ensemble
GET    /api/clients/stats/by-status    # Par statut
GET    /api/clients/stats/by-priority  # Par priorité
```

### Exports
```
GET    /api/clients/export/csv   # Export CSV
GET    /api/clients/export/pdf   # Export PDF
```

### Actions en lot
```
POST   /api/clients/bulk/update-status  # Mise à jour statut
POST   /api/clients/bulk/assign-worker  # Attribution travailleur
```

### Documents
```
GET    /api/documents            # Liste des documents
GET    /api/documents/:id        # Détails d'un document
POST   /api/documents            # Upload d'un document
PUT    /api/documents/:id        # Modifier un document
DELETE /api/documents/:id        # Supprimer un document
```

### Évaluations
```
GET    /api/assessments          # Liste des évaluations
GET    /api/assessments/:id      # Détails d'une évaluation
POST   /api/assessments          # Créer une évaluation
PUT    /api/assessments/:id      # Modifier une évaluation
DELETE /api/assessments/:id      # Supprimer une évaluation
```

### Rendez-vous
```
GET    /api/appointments         # Liste des rendez-vous
GET    /api/appointments/:id     # Détails d'un rendez-vous
POST   /api/appointments         # Créer un rendez-vous
PUT    /api/appointments/:id     # Modifier un rendez-vous
DELETE /api/appointments/:id     # Annuler un rendez-vous
```

### Interventions
```
GET    /api/interventions        # Liste des interventions
GET    /api/interventions/:id    # Détails d'une intervention
POST   /api/interventions        # Créer une intervention
PUT    /api/interventions/:id    # Modifier une intervention
DELETE /api/interventions/:id    # Supprimer une intervention
```

### Notes
```
GET    /api/notes                # Liste des notes
GET    /api/notes/:id            # Détails d'une note
POST   /api/notes                # Créer une note
PUT    /api/notes/:id            # Modifier une note
DELETE /api/notes/:id            # Supprimer une note
```

### Famille
```
GET    /api/family               # Liste des membres de famille
GET    /api/family/:id           # Détails d'un membre
POST   /api/family               # Ajouter un membre
PUT    /api/family/:id           # Modifier un membre
DELETE /api/family/:id           # Supprimer un membre
```

### Objectifs
```
GET    /api/goals                # Liste des objectifs
GET    /api/goals/:id            # Détails d'un objectif
POST   /api/goals                # Créer un objectif
PUT    /api/goals/:id            # Modifier un objectif
DELETE /api/goals/:id            # Supprimer un objectif
```

### Orientations
```
GET    /api/referrals            # Liste des orientations
GET    /api/referrals/:id        # Détails d'une orientation
POST   /api/referrals            # Créer une orientation
PUT    /api/referrals/:id        # Modifier une orientation
DELETE /api/referrals/:id        # Supprimer une orientation
```

### Financier
```
GET    /api/financial            # Liste des dossiers financiers
GET    /api/financial/:id        # Détails d'un dossier
POST   /api/financial            # Créer un dossier
PUT    /api/financial/:id        # Modifier un dossier
DELETE /api/financial/:id        # Supprimer un dossier
```

## 🔐 Authentification

Toutes les routes nécessitent un token JWT valide dans le header :
```
Authorization: Bearer <token>
```

## 📊 Base de Données

### Modèles Principaux

#### Client
- Informations personnelles (nom, prénom, date de naissance, etc.)
- Informations sociales (statut marital, logement, revenus, etc.)
- Statut et suivi (actif, inactif, priorité, niveau de risque)
- Relations avec d'autres entités

#### Document
- Métadonnées (titre, description, catégorie)
- Fichier (chemin, type, taille)
- Contrôle d'accès (privé/public)
- Historique des versions

#### Assessment
- Type d'évaluation (psychologique, sociale, médicale, etc.)
- Résultats et scores
- Statut (brouillon, en cours, terminé)
- Notes et observations

#### Appointment
- Planification temporelle (début, fin)
- Type de rendez-vous
- Localisation
- Statut et notes

#### Intervention
- Type d'intervention
- Description et objectifs
- Période d'exécution
- Résultats et outcomes

## 🧪 Tests

```bash
# Tests unitaires
npm test

# Tests avec couverture
npm run test:coverage

# Tests d'intégration
npm run test:integration
```

## 📝 Logs

Les logs sont gérés par Winston avec différents niveaux :
- `error` : Erreurs critiques
- `warn` : Avertissements
- `info` : Informations générales
- `debug` : Informations de débogage

### Configuration des logs
```javascript
// Niveau de log configurable via LOG_LEVEL
LOG_LEVEL=info  // error, warn, info, debug
```

## 🔧 Configuration

### Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| `PORT` | Port du serveur | `3002` |
| `NODE_ENV` | Environnement | `development` |
| `DATABASE_URL` | URL de la base de données | - |
| `JWT_SECRET` | Clé secrète JWT | - |
| `ALLOWED_ORIGINS` | Origines CORS autorisées | - |
| `LOG_LEVEL` | Niveau de log | `info` |
| `REDIS_URL` | URL Redis (optionnel) | - |

## 🚀 Déploiement

### Production
```bash
# Build de production
npm run build

# Démarrage
NODE_ENV=production npm start
```

### Docker Production
```bash
# Build de l'image de production
docker build -t socialcare-client-service:prod .

# Démarrage du conteneur
docker run -d \
  --name client-service \
  -p 3002:3002 \
  -e NODE_ENV=production \
  -e DATABASE_URL=... \
  socialcare-client-service:prod
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Contacter l'équipe de développement
- Consulter la documentation technique

## 🔄 Roadmap

### Phase 1 (Terminée)
- ✅ Architecture de base
- ✅ CRUD clients
- ✅ Authentification
- ✅ Validation des données

### Phase 2 (En cours)
- 🔄 Gestion des documents
- 🔄 Évaluations avancées
- 🔄 Planification des rendez-vous

### Phase 3 (Prévue)
- 📋 Interventions et suivi
- 📋 Notes et observations
- 📋 Gestion familiale

### Phase 4 (Prévue)
- 📋 Objectifs et suivi
- 📋 Orientations
- 📋 Dossiers financiers

### Phase 5 (Prévue)
- 📋 Analytics et rapports
- 📋 Intégration IA/ML
- 📋 API mobile 