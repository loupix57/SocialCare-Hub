# Architecture SocialCare Hub

## Vue d'ensemble

SocialCare Hub est une plateforme SaaS microservices conçue pour digitaliser le travail social.

## Architecture Globale

```
Frontend (React) → API Gateway → Microservices → Base de données
```

## Composants Principaux

### 1. API Gateway (Port 3000)
- Point d'entrée unique
- Authentification centralisée
- Rate limiting
- Routing vers microservices

### 2. Service Utilisateur (Port 3001)
- Gestion des utilisateurs
- Authentification
- Organisations
- Permissions

### 3. Service Client (Port 3002)
- Dossiers clients
- Profils
- Documents
- Historique

Ce service gère tout ce qui touche aux clients : création, recherche, profils, documents, historique, stats, exports CSV/PDF, actions en lot, etc. Il intègre aussi la gestion des membres de famille, objectifs, notes, interventions, finances, et orientations. Authentification JWT, validation des données, logs, sécurité, tout est déjà prêt. (Service déjà en place)

### 4. Service Planification (Port 3003)
- Calendrier
- Rendez-vous
- Objectifs
- Rappels

Ce service s’occupe de tout ce qui est planning : calendriers multiples, événements (rendez-vous, réunions, interventions), rappels automatiques, notifications multi-canal (email, SMS, push, in-app), gestion des tâches, objectifs, horaires, disponibilités, modèles de planification, détection de conflits, synchronisation, etc. Il tourne avec des tâches cron pour les rappels et la maintenance. (Service déjà en place)

### 5. Service Évaluation (Port 3004)
- Questionnaires
- Diagnostic IA
- Rapports
- Indicateurs

### 6. Service Collaboration (Port 3005)
- Partage inter-services
- Workflows0387662020
- Messagerie
- Tableaux de bord

### 7. Service Ressources (Port 3006)
- Inventaire services
- Matching besoins/ressources
- Listes d'attente
- Optimisation

### 8. Service Communication (Port 3007)
- Portail client
- Prise de RDV
- Notifications
- Multilingue

### 9. Service Finance (Port 3008)
- Budgets
- Facturation
- Reporting
- Dons

### 10. Service Analytics (Port 3009)
- Tableaux de bord
- Analyses prédictives
- Mesure d'impact
- Rapports

### 11. Service Formation (Port 3010)
- Parcours formation
- Certifications
- Base connaissances
- Compétences

### 12. Service Mobile (Port 3011)
- API mobile
- Synchronisation hors ligne
- Géolocalisation
- Alertes

## Base de Données

### PostgreSQL
- ACID compliance
- Support JSON
- Performance optimale
- Conformité RGPD

### Redis
- Cache sessions
- Rate limiting
- Queue tâches
- Stockage temporaire

## Sécurité

- JWT authentication
- RBAC autorisation
- Chiffrement données
- Conformité RGPD/HIPAA
- Audit trails

## Déploiement

### Environnements
- Development : Docker Compose
- Staging : AWS ECS
- Production : AWS ECS + RDS

### Infrastructure AWS
- ECS : Conteneurs
- RDS : PostgreSQL
- ElastiCache : Redis
- S3 : Fichiers
- CloudFront : CDN

## Performance

- Cache Redis
- Pagination
- Compression
- CDN
- Auto-scaling

## Roadmap

### Phase 1 (6 mois)
- ✅ API Gateway
- ✅ Service Utilisateur
- 🔄 Service Client
- 🔄 Service Planification

### Phase 2 (6 mois)
- 🔄 Service Évaluation
- 🔄 Service Collaboration
- 🔄 Service Ressources

### Phase 3 (6 mois)
- 🔄 Service Analytics
- 🔄 Service Formation
- 🔄 Service Mobile

### Phase 4 (6 mois)
- 🔄 Optimisations
- 🔄 IA/ML
- 🔄 Mobile app

## Métriques Objectifs

- Temps de réponse : < 200ms
- Disponibilité : 99.9%
- Throughput : 1000 req/s
- Erreurs : < 0.1% 