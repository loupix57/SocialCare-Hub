# Service Planification - SocialCare Hub

Service de planification et calendrier pour la plateforme SocialCare Hub.

## 🚀 Fonctionnalités

### Calendriers
- ✅ Gestion de multiples calendriers
- ✅ Calendriers publics et privés
- ✅ Couleurs personnalisées
- ✅ Synchronisation

### Événements
- 📅 Création et gestion d'événements
- 📅 Types d'événements (rendez-vous, réunions, interventions, etc.)
- 📅 Récurrence et planification
- 📅 Gestion des participants
- 📅 Conflits et disponibilités

### Rappels et Notifications
- 🔔 Rappels automatiques
- 🔔 Notifications multi-canal (email, SMS, push, in-app)
- 🔔 Rappels personnalisables
- 🔔 Gestion des échéances

### Objectifs et Suivi
- 🎯 Définition d'objectifs
- 🎯 Suivi des progrès
- 🎯 Sous-objectifs
- 🎯 Métriques et évaluations

### Tâches et Actions
- ✅ Gestion des tâches
- ✅ Assignation et suivi
- ✅ Estimation du temps
- ✅ Priorités et échéances

### Horaires et Disponibilités
- ⏰ Gestion des horaires
- ⏰ Créneaux de disponibilité
- ⏰ Planification automatique
- ⏰ Gestion des conflits

### Modèles de Planification
- 📋 Templates réutilisables
- 📋 Workflows standardisés
- 📋 Catégorisation
- 📋 Partage d'organisation

## 🏗️ Architecture

```
Service Planification (Port 3003)
├── Controllers/
│   ├── CalendarController.ts
│   ├── EventController.ts
│   ├── ReminderController.ts
│   └── ...
├── Routes/
│   ├── calendarRoutes.ts
│   ├── eventRoutes.ts
│   └── ...
├── Services/
│   ├── NotificationService.ts
│   ├── ReminderService.ts
│   └── ...
├── Middleware/
│   ├── auth.ts
│   ├── validation.ts
│   └── errorHandler.ts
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
- **Notifications**: Nodemailer, Twilio (optionnel)
- **Planification**: node-cron, moment.js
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
cd SocialCare_Hub/backend/planning-service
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
docker build -t socialcare-planning-service .
```

### Démarrage avec Docker Compose
```bash
# Depuis la racine du projet
docker-compose up planning-service
```

## 📚 API Endpoints

### Calendriers
```
GET    /api/calendars              # Liste des calendriers
GET    /api/calendars/:id          # Détails d'un calendrier
POST   /api/calendars              # Créer un calendrier
PUT    /api/calendars/:id          # Modifier un calendrier
DELETE /api/calendars/:id          # Supprimer un calendrier
```

### Événements
```
GET    /api/events                 # Liste des événements
GET    /api/events/:id             # Détails d'un événement
POST   /api/events                 # Créer un événement
PUT    /api/events/:id             # Modifier un événement
DELETE /api/events/:id             # Supprimer un événement
GET    /api/events/conflicts       # Vérifier les conflits
```

### Rappels
```
GET    /api/reminders              # Liste des rappels
GET    /api/reminders/:id          # Détails d'un rappel
POST   /api/reminders              # Créer un rappel
PUT    /api/reminders/:id          # Modifier un rappel
DELETE /api/reminders/:id          # Supprimer un rappel
```

### Objectifs
```
GET    /api/goals                  # Liste des objectifs
GET    /api/goals/:id              # Détails d'un objectif
POST   /api/goals                  # Créer un objectif
PUT    /api/goals/:id              # Modifier un objectif
DELETE /api/goals/:id              # Supprimer un objectif
PUT    /api/goals/:id/progress     # Mettre à jour le progrès
```

### Tâches
```
GET    /api/tasks                  # Liste des tâches
GET    /api/tasks/:id              # Détails d'une tâche
POST   /api/tasks                  # Créer une tâche
PUT    /api/tasks/:id              # Modifier une tâche
DELETE /api/tasks/:id              # Supprimer une tâche
PUT    /api/tasks/:id/complete     # Marquer comme terminée
```

### Horaires
```
GET    /api/schedules              # Liste des horaires
GET    /api/schedules/:id          # Détails d'un horaire
POST   /api/schedules              # Créer un horaire
PUT    /api/schedules/:id          # Modifier un horaire
DELETE /api/schedules/:id          # Supprimer un horaire
GET    /api/schedules/availability # Vérifier les disponibilités
```

### Modèles
```
GET    /api/templates              # Liste des modèles
GET    /api/templates/:id          # Détails d'un modèle
POST   /api/templates              # Créer un modèle
PUT    /api/templates/:id          # Modifier un modèle
DELETE /api/templates/:id          # Supprimer un modèle
```

## 🔐 Authentification

Toutes les routes nécessitent un token JWT valide dans le header :
```
Authorization: Bearer <token>
```

## 📊 Base de Données

### Modèles Principaux

#### Calendar
- Informations de base (nom, description, couleur)
- Paramètres de visibilité (public/privé)
- Relations avec les événements et autres entités

#### Event
- Planification temporelle (début, fin)
- Type et statut d'événement
- Participants et organisateur
- Récurrence et règles

#### Reminder
- Rappels automatiques
- Canaux de notification
- Types de rappels
- Gestion des échéances

#### Goal
- Objectifs et sous-objectifs
- Suivi des progrès
- Métriques personnalisées
- Échéances et statuts

#### Task
- Tâches assignées
- Estimation du temps
- Priorités et échéances
- Suivi de l'avancement

#### Schedule
- Horaires de travail
- Créneaux de disponibilité
- Gestion des conflits
- Planification automatique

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
| `PORT` | Port du serveur | `3003` |
| `NODE_ENV` | Environnement | `development` |
| `DATABASE_URL` | URL de la base de données | - |
| `JWT_SECRET` | Clé secrète JWT | - |
| `ALLOWED_ORIGINS` | Origines CORS autorisées | - |
| `LOG_LEVEL` | Niveau de log | `info` |
| `SMTP_HOST` | Serveur SMTP | `smtp.gmail.com` |
| `SMTP_PORT` | Port SMTP | `587` |
| `SMTP_USER` | Utilisateur SMTP | - |
| `SMTP_PASS` | Mot de passe SMTP | - |
| `TWILIO_ACCOUNT_SID` | SID Twilio (optionnel) | - |
| `TWILIO_AUTH_TOKEN` | Token Twilio (optionnel) | - |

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
docker build -t socialcare-planning-service:prod .

# Démarrage du conteneur
docker run -d \
  --name planning-service \
  -p 3003:3003 \
  -e NODE_ENV=production \
  -e DATABASE_URL=... \
  socialcare-planning-service:prod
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
- ✅ Modèles de données
- ✅ Services de notification
- ✅ Système de rappels

### Phase 2 (En cours)
- 🔄 Contrôleurs complets
- 🔄 Validation des données
- 🔄 Tests unitaires

### Phase 3 (Prévue)
- 📋 Intégration calendriers externes
- 📋 Notifications push avancées
- 📋 Analytics de planification

### Phase 4 (Prévue)
- 📋 IA pour optimisation
- 📋 Synchronisation temps réel
- 📋 API mobile

### Phase 5 (Prévue)
- 📋 Workflows automatisés
- 📋 Intégration IA/ML
- 📋 Tableaux de bord avancés 