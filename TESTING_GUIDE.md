# 🧪 Guide de Test - VitaSOS

## 📋 Checklist de Test

### ✅ Étape 1: Vérification de l'Installation

- [ ] **Dépendances installées** : `npm install` exécuté avec succès
- [ ] **Serveur de développement** : `npx expo start --web` fonctionne
- [ ] **Application accessible** : Interface web s'affiche dans le navigateur

### ✅ Étape 2: Test des Écrans Principaux

#### 🏠 Écran d'Accueil (HomeScreen)
- [ ] Bouton SOS rouge visible et centré
- [ ] Interface sobre et intuitive
- [ ] Couleurs respectent la charte graphique (Bleu #0077B6, Rouge #E63946, Blanc #FFFFFF)

#### 🔐 Écrans d'Authentification
- [ ] **LoginScreen** : Formulaire de connexion avec email/téléphone et mot de passe
- [ ] **RegisterScreen** : Formulaire d'inscription avec 3 types d'utilisateurs
- [ ] **VerifyOTPScreen** : Interface de vérification OTP à 6 chiffres

#### 📱 Écrans Principaux
- [ ] **ProfileScreen** : Affichage du profil utilisateur avec paramètres
- [ ] **AlertsScreen** : Liste des alertes avec filtres et actions
- [ ] **ChatScreen** : Interface de chat temps réel

### ✅ Étape 3: Test des Fonctionnalités

#### 🔐 Authentification
- [ ] Navigation entre Login et Register
- [ ] Validation des formulaires
- [ ] Gestion des erreurs d'authentification
- [ ] Persistance de la session

#### 🚨 Système d'Alerte
- [ ] Bouton SOS réactif
- [ ] Demande de permissions de géolocalisation
- [ ] Création d'alerte avec coordonnées
- [ ] Notifications locales

#### 💬 Chat Temps Réel
- [ ] Connexion Socket.io
- [ ] Envoi et réception de messages
- [ ] Messages système (utilisateur rejoint/quitte)
- [ ] Interface intuitive

#### 📍 Géolocalisation
- [ ] Demande de permissions
- [ ] Récupération de la position
- [ ] Affichage des coordonnées
- [ ] Gestion des erreurs de localisation

### ✅ Étape 4: Test de la Navigation

#### 🔄 Navigation Stack
- [ ] Navigation entre écrans d'authentification
- [ ] Navigation vers les écrans principaux après connexion
- [ ] Boutons de retour fonctionnels
- [ ] Transitions fluides

#### 📱 Navigation Tabs
- [ ] Onglets Home, Alerts, Profile visibles
- [ ] Changement d'onglet fonctionnel
- [ ] État actif correctement affiché

### ✅ Étape 5: Test de l'Interface

#### 🎨 Design System
- [ ] Couleurs respectent la charte graphique
- [ ] Typographie cohérente
- [ ] Espacement et padding uniformes
- [ ] Composants réutilisables

#### 📱 Responsive Design
- [ ] Interface adaptée aux différentes tailles d'écran
- [ ] Éléments correctement positionnés
- [ ] Textes lisibles sur tous les appareils

### ✅ Étape 6: Test des Services

#### 🔌 API Service
- [ ] Configuration Axios correcte
- [ ] Intercepteurs d'authentification
- [ ] Gestion des erreurs 401
- [ ] Timeout configuré

#### 🔌 Socket Service
- [ ] Connexion WebSocket
- [ ] Authentification Socket
- [ ] Gestion des événements
- [ ] Reconnexion automatique

#### 📍 Location Service
- [ ] Permissions Expo Location
- [ ] Récupération de la position
- [ ] Suivi en arrière-plan
- [ ] Gestion des erreurs

#### 🔔 Notification Service
- [ ] Permissions Expo Notifications
- [ ] Création de canaux Android
- [ ] Notifications locales
- [ ] Notifications push (prêt pour Firebase)

### ✅ Étape 7: Test de l'État Global

#### 🗃️ Zustand Stores
- [ ] **AuthStore** : Gestion de l'authentification
- [ ] **AlertStore** : Gestion des alertes
- [ ] **LocationStore** : Gestion de la localisation
- [ ] **NotificationStore** : Gestion des notifications

#### 💾 Persistance
- [ ] Données persistées avec expo-secure-store
- [ ] Restauration de l'état au redémarrage
- [ ] Synchronisation entre les stores

## 🚀 Instructions de Test

### 1. Démarrer l'Application
```bash
cd frontend
npm install
npx expo start --web
```

### 2. Ouvrir dans le Navigateur
- Aller sur `http://localhost:19006`
- Vérifier que l'interface s'affiche correctement

### 3. Tester les Fonctionnalités
- Naviguer entre les écrans
- Tester les formulaires
- Vérifier les interactions
- Contrôler les erreurs

### 4. Vérifier les Services
- Ouvrir la console du navigateur
- Vérifier les logs de connexion
- Contrôler les erreurs réseau

## 📊 Métriques de Test

### Performance
- [ ] Temps de chargement < 3 secondes
- [ ] Transitions fluides entre écrans
- [ ] Pas de blocage de l'interface

### Fonctionnalité
- [ ] 100% des écrans accessibles
- [ ] 100% des formulaires fonctionnels
- [ ] 100% des navigations opérationnelles

### Compatibilité
- [ ] Chrome/Edge/Firefox
- [ ] Mobile (responsive)
- [ ] Tablette (responsive)

## 🐛 Gestion des Erreurs

### Erreurs Courantes
1. **Dépendances manquantes** : `npm install`
2. **Serveur non démarré** : `npx expo start --web`
3. **Port occupé** : Changer le port ou fermer les autres processus
4. **Erreurs TypeScript** : Vérifier les types et imports

### Solutions
- Redémarrer le serveur de développement
- Nettoyer le cache : `npm cache clean --force`
- Réinstaller les dépendances : `rm -rf node_modules && npm install`

## ✅ Validation Finale

Une fois tous les tests passés, l'application est prête pour :
- [ ] Intégration avec le backend NestJS
- [ ] Configuration Firebase
- [ ] Tests sur appareils physiques
- [ ] Optimisation des performances
- [ ] Déploiement sur les stores

---

**🎉 Félicitations ! L'application VitaSOS est prête pour la prochaine étape !**

