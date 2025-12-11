# 🎓 Plateforme E-Learning Sécurisée avec OAuth2/OIDC

## 📋 Description du Projet

Application E-Learning moderne sécurisée avec OAuth2 et OpenID Connect (OIDC) utilisant Keycloak comme serveur d'identité. La plateforme permet aux étudiants de consulter les cours disponibles et aux administrateurs de gérer le catalogue de cours.

## 🏗️ Architecture du Projet

### Vue d'ensemble

```
┌─────────────────┐
│   React SPA     │
│  (Port 3000)    │
│                 │
│  - keycloak-js  │
│  - axios        │
└────────┬────────┘
         │
         │ ① Authentification OIDC
         │ ② Authorization: Bearer <token>
         │
         ▼
┌─────────────────┐
│    Keycloak     │
│  (Port 8180)    │
│                 │
│  - Realm        │
│  - Clients      │
│  - Roles        │
│  - Users        │
└────────┬────────┘
         │
         │ ③ JWT Token Validation
         │
         ▼
┌─────────────────┐
│  Spring Boot    │
│  (Port 8080)    │
│                 │
│  - OAuth2       │
│  - Resource     │
│    Server       │
│  - REST API     │
└─────────────────┘
```

### Composants Principaux

#### 1. **Keycloak (Serveur d'Identité)**

- **Port**: 8180
- **Realm**: `elearning-realm`
- **Responsabilités**:
  - Gestion centralisée des utilisateurs
  - Authentification (OIDC)
  - Autorisation (OAuth2)
  - Émission et validation des tokens JWT
  - Single Sign-On (SSO)

#### 2. **Backend Spring Boot (Resource Server)**

- **Port**: 8080
- **Technologies**:
  - Spring Security
  - OAuth2 Resource Server
  - Spring Data JPA
  - H2 Database (en mémoire)
- **Endpoints**:
  - `GET /api/courses` - Liste tous les cours (STUDENT + ADMIN)
  - `POST /api/courses` - Crée un cours (ADMIN uniquement)
  - `GET /api/me` - Informations du profil utilisateur connecté
- **Sécurité**:
  - Validation JWT via Keycloak issuer
  - Extraction des rôles depuis les claims JWT
  - Autorisation basée sur les rôles avec `@PreAuthorize`

#### 3. **Frontend React (Client OIDC)**

- **Port**: 3000
- **Technologies**:
  - React 18
  - keycloak-js
  - axios
- **Fonctionnalités**:
  - Authentification automatique au démarrage
  - Gestion du token et refresh automatique
  - Affichage des cours (tous les utilisateurs authentifiés)
  - Gestion des cours (ADMIN uniquement)
  - Affichage du profil utilisateur
  - Déconnexion

## 🔐 Flux d'Authentification OAuth2/OIDC

### 1. Authentification Initiale

```
User → React App → Keycloak Login
                    ↓
                 Credentials
                    ↓
              JWT Token ← Keycloak
                    ↓
            Store Token (React)
```

### 2. Appel API Sécurisé

```
React App
    ↓
    GET /api/courses
    Header: Authorization: Bearer <JWT>
    ↓
Spring Boot
    ↓
    Validate JWT with Keycloak JWKS
    ↓
    Extract roles from JWT claims
    ↓
    Check @PreAuthorize permissions
    ↓
    Return data or 403 Forbidden
```

### 3. Gestion du Token

```
React App (every 60s)
    ↓
    Check token expiration
    ↓
    If expires in < 70s
    ↓
    keycloak.updateToken(70)
    ↓
    New JWT ← Keycloak
    ↓
    Update axios interceptor
```

## 📁 Structure du Projet

```
tp/
├── src/main/java/org/example/tp/
│   ├── TpApplication.java              # Application principale
│   ├── config/
│   │   ├── SecurityConfig.java         # Configuration OAuth2/JWT
│   │   └── DataInitializer.java        # Données de démonstration
│   ├── controller/
│   │   └── CourseController.java       # Endpoints REST
│   ├── model/
│   │   └── Course.java                 # Entité JPA
│   ├── repository/
│   │   └── CourseRepository.java       # Repository JPA
│   └── dto/
│       └── CourseRequest.java          # DTO pour création
│
├── src/main/resources/
│   └── application.properties          # Configuration Spring Boot
│
├── frontend/
│   ├── src/
│   │   ├── App.js                      # Composant principal
│   │   ├── App.css                     # Styles
│   │   ├── keycloak.js                 # Configuration Keycloak
│   │   ├── api.js                      # Client API avec interceptors
│   │   └── components/
│   │       ├── CourseList.js           # Liste des cours
│   │       ├── CourseManagement.js     # Gestion cours (admin)
│   │       └── UserProfile.js          # Profil utilisateur
│   ├── public/
│   │   └── index.html
│   └── package.json
│
├── pom.xml                              # Dépendances Maven
├── README.md                            # Ce fichier
└── KEYCLOAK_SETUP.md                   # Guide configuration Keycloak
```

## 🚀 Installation et Démarrage

### Prérequis

- **Java 17+**
- **Node.js 16+** et npm
- **Maven 3.6+**
- **Keycloak 23+** (télécharger depuis [keycloak.org](https://www.keycloak.org/downloads))

### Étape 1: Configuration de Keycloak

Voir le fichier détaillé **[KEYCLOAK_SETUP.md](./KEYCLOAK_SETUP.md)** pour les instructions complètes.

**Résumé rapide:**

```bash
# Démarrer Keycloak
cd keycloak-23.0.0
bin/kc.sh start-dev --http-port=8180

# Créer realm, client, rôles et utilisateurs selon KEYCLOAK_SETUP.md
```

### Étape 2: Démarrer le Backend Spring Boot

```bash
# À la racine du projet
./mvnw clean install
./mvnw spring-boot:run

# Le backend démarre sur http://localhost:8080
```

### Étape 3: Démarrer le Frontend React

```bash
cd frontend
npm install
npm start

# Le frontend démarre sur http://localhost:3000
```

### Étape 4: Tester l'Application

1. Accéder à **http://localhost:3000**
2. Redirection automatique vers Keycloak
3. Se connecter avec:
   - **Étudiant**: `user1` / `password123`
   - **Admin**: `admin1` / `password123`

## 🔑 Rôles et Permissions

| Rôle             | Accès Cours      | Gestion Cours            | Description                               |
| ---------------- | ---------------- | ------------------------ | ----------------------------------------- |
| **ROLE_STUDENT** | ✅ Lecture seule | ❌ Non                   | Peut consulter tous les cours disponibles |
| **ROLE_ADMIN**   | ✅ Lecture       | ✅ Création/Modification | Peut gérer le catalogue complet           |

## 🧪 Tests avec Postman

### 1. Obtenir un Token

**POST** `http://localhost:8180/realms/elearning-realm/protocol/openid-connect/token`

**Body** (x-www-form-urlencoded):

```
grant_type: password
client_id: react-client
username: user1
password: password123
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 300
}
```

### 2. Appeler l'API avec le Token

**GET** `http://localhost:8080/api/courses`

**Headers:**

```
Authorization: Bearer <access_token>
```

### 3. Tester les Permissions

- **STUDENT** + POST `/api/courses` → **403 Forbidden** ❌
- **ADMIN** + POST `/api/courses` → **201 Created** ✅

## 🔧 Configuration

### Backend (application.properties)

```properties
# Keycloak OAuth2 Configuration
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8180/realms/elearning-realm

# CORS pour React
spring.web.cors.allowed-origins=http://localhost:3000

# H2 Database
spring.datasource.url=jdbc:h2:mem:elearning
```

### Frontend (keycloak.js)

```javascript
const keycloakConfig = {
  url: "http://localhost:8180/",
  realm: "elearning-realm",
  clientId: "react-client",
};
```

## 🛡️ Sécurité

### Points Clés

1. **Tokens JWT**: Signés par Keycloak avec algorithme RS256
2. **Validation côté serveur**: Chaque requête API valide le token
3. **Stateless**: Aucune session serveur, tout dans le JWT
4. **CORS**: Configuré pour accepter uniquement le frontend
5. **Token Refresh**: Automatique toutes les 60 secondes
6. **HTTPS**: À activer en production

### Claims JWT Utilisés

```json
{
  "sub": "user-id",
  "name": "John Doe",
  "email": "john@example.com",
  "realm_access": {
    "roles": ["STUDENT"]
  },
  "resource_access": {
    "react-client": {
      "roles": ["user"]
    }
  }
}
```

## 🚨 Gestion des Erreurs

| Code    | Signification             | Action Frontend                 |
| ------- | ------------------------- | ------------------------------- |
| **401** | Token invalide/expiré     | Redirection vers login Keycloak |
| **403** | Permissions insuffisantes | Message d'erreur + blocage UI   |
| **500** | Erreur serveur            | Message d'erreur générique      |

## 📊 Fonctionnalités Implémentées

- ✅ Authentification OIDC avec Keycloak
- ✅ Autorisation basée sur les rôles (RBAC)
- ✅ Validation JWT côté backend
- ✅ Token refresh automatique
- ✅ Affichage du profil utilisateur
- ✅ Liste des cours (tous utilisateurs)
- ✅ Gestion des cours (admin uniquement)
- ✅ Gestion des erreurs (401/403)
- ✅ Interface responsive
- ✅ Déconnexion avec redirection Keycloak

## 🔄 Améliorations Possibles

- [ ] Protection des routes React avec react-router
- [ ] Modification et suppression de cours
- [ ] Upload de fichiers (supports de cours)
- [ ] Système de commentaires/évaluations
- [ ] Notifications en temps réel
- [ ] Dashboard analytics pour admin
- [ ] Support multi-langues (i18n)
- [ ] Tests unitaires et d'intégration
- [ ] Déploiement Docker/Kubernetes
- [ ] CI/CD Pipeline

## 📚 Ressources

- [Keycloak Documentation](https://www.keycloak.org/documentation)
- [Spring Security OAuth2](https://spring.io/guides/tutorials/spring-boot-oauth2)
- [keycloak-js Documentation](https://www.keycloak.org/docs/latest/securing_apps/#_javascript_adapter)
- [OAuth2 RFC](https://datatracker.ietf.org/doc/html/rfc6749)
- [OpenID Connect Spec](https://openid.net/connect/)
