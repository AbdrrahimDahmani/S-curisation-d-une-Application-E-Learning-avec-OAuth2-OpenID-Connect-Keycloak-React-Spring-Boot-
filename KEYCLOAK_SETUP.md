# 🔐 Guide de Configuration Keycloak

Ce document fournit les instructions détaillées pour configurer Keycloak en tant que serveur d'identité pour la plateforme E-Learning.

## 📋 Table des Matières

1. [Installation de Keycloak](#1-installation-de-keycloak)
2. [Création du Realm](#2-création-du-realm)
3. [Configuration du Client](#3-configuration-du-client)
4. [Création des Rôles](#4-création-des-rôles)
5. [Création des Utilisateurs](#5-création-des-utilisateurs)
6. [Vérification de la Configuration](#6-vérification-de-la-configuration)
7. [Dépannage](#7-dépannage)

---

## 1. Installation de Keycloak

### Option A: Téléchargement Standard

1. **Télécharger Keycloak**

   ```bash
   # Aller sur https://www.keycloak.org/downloads
   # Télécharger Keycloak 23.0.0 ou supérieur (ZIP)

   wget https://github.com/keycloak/keycloak/releases/download/23.0.0/keycloak-23.0.0.zip
   unzip keycloak-23.0.0.zip
   cd keycloak-23.0.0
   ```

2. **Démarrer Keycloak en mode développement**

   ```bash
   # Linux/Mac
   bin/kc.sh start-dev --http-port=8180

   # Windows
   bin\kc.bat start-dev --http-port=8180
   ```

   > **Note**: Nous utilisons le port 8180 pour éviter les conflits avec Spring Boot (8080)

3. **Accéder à Keycloak**
   - URL: **http://localhost:8180**
   - Au premier lancement, créer un compte administrateur:
     - Username: `admin`
     - Password: `admin` (ou votre choix)

### Option B: Docker (Alternative)

```bash
docker run -d \
  --name keycloak \
  -p 8180:8080 \
  -e KEYCLOAK_ADMIN=admin \
  -e KEYCLOAK_ADMIN_PASSWORD=admin \
  quay.io/keycloak/keycloak:23.0.0 \
  start-dev
```

---

## 2. Création du Realm

Un **Realm** est un espace isolé qui gère un ensemble d'utilisateurs, de clients, de rôles et de sessions.

### Étapes:

1. **Connexion à la Console Admin**

   - Aller sur http://localhost:8180
   - Cliquer sur **Administration Console**
   - Se connecter avec: `admin` / `admin`

2. **Créer un nouveau Realm**

   - Survoler **Master** (en haut à gauche)
   - Cliquer sur **Create Realm**
   - Remplir les informations:
     - **Realm name**: `elearning-realm`
     - **Enabled**: ✅ ON
   - Cliquer sur **Create**

3. **Vérification**
   - Le realm `elearning-realm` apparaît dans la liste déroulante
   - Sélectionner `elearning-realm` pour toutes les opérations suivantes

### 📸 Capture d'écran attendue:

```
┌─────────────────────────────────┐
│  Master ▼                       │
│  ├── Master                     │
│  └── elearning-realm ✓         │
└─────────────────────────────────┘
```

---

## 3. Configuration du Client

Un **Client** représente l'application qui souhaite utiliser Keycloak pour l'authentification.

### Étapes:

1. **Créer le Client**

   - Dans le realm `elearning-realm`, aller sur **Clients** (menu gauche)
   - Cliquer sur **Create client**
   - **Étape 1 - General Settings:**
     - **Client type**: `OpenID Connect`
     - **Client ID**: `react-client`
   - Cliquer sur **Next**

2. **Capability config (Étape 2)**

   - **Client authentication**: `OFF` (Public client)
   - **Authorization**: `OFF`
   - **Authentication flow**:
     - ✅ Standard flow (Authorization Code Flow)
     - ✅ Direct access grants (pour Postman/tests)
     - ❌ Implicit flow
   - Cliquer sur **Next**

3. **Login settings (Étape 3)**

   - **Root URL**: `http://localhost:3000`
   - **Home URL**: `http://localhost:3000`
   - **Valid redirect URIs**:
     ```
     http://localhost:3000/*
     ```
   - **Valid post logout redirect URIs**:
     ```
     http://localhost:3000/*
     ```
   - **Web origins**:
     ```
     http://localhost:3000
     ```
   - Cliquer sur **Save**

4. **Configuration supplémentaire**
   - Aller dans l'onglet **Settings** du client
   - Scroller vers **Advanced settings**
   - **Proof Key for Code Exchange Code Challenge Method**: `S256`
   - Cliquer sur **Save**

### 📋 Résumé de la Configuration:

| Paramètre           | Valeur                    |
| ------------------- | ------------------------- |
| Client ID           | `react-client`            |
| Client type         | Public                    |
| Standard Flow       | Enabled                   |
| Valid Redirect URIs | `http://localhost:3000/*` |
| Web Origins         | `http://localhost:3000`   |
| PKCE                | S256                      |

---

## 4. Création des Rôles

Les **Rôles** définissent les permissions des utilisateurs dans l'application.

### Étapes:

1. **Accéder aux Realm Roles**

   - Dans le menu gauche, cliquer sur **Realm roles**
   - Cliquer sur **Create role**

2. **Créer le rôle ADMIN**

   - **Role name**: `ADMIN`
   - **Description**: `Administrator role for managing courses`
   - Cliquer sur **Save**

3. **Créer le rôle STUDENT**
   - Cliquer sur **Create role**
   - **Role name**: `STUDENT`
   - **Description**: `Student role for viewing courses`
   - Cliquer sur **Save**

### 📸 Résultat attendu:

```
Realm Roles:
├── ADMIN       (Administrator role)
└── STUDENT     (Student role)
```

---

## 5. Création des Utilisateurs

Créer deux utilisateurs de test: un étudiant et un administrateur.

### 5.1. Créer l'utilisateur STUDENT

1. **Accéder aux Users**

   - Menu gauche → **Users**
   - Cliquer sur **Add user**

2. **Informations de base**

   - **Username**: `user1`
   - **Email**: `user1@elearning.com`
   - **Email verified**: ✅ ON
   - **First name**: `John`
   - **Last name**: `Student`
   - Cliquer sur **Create**

3. **Définir le mot de passe**

   - Onglet **Credentials**
   - Cliquer sur **Set password**
   - **Password**: `password123`
   - **Password confirmation**: `password123`
   - **Temporary**: ❌ OFF (pour éviter le changement au premier login)
   - Cliquer sur **Save**
   - Confirmer dans le popup

4. **Assigner le rôle STUDENT**
   - Onglet **Role mappings**
   - Cliquer sur **Assign role**
   - Rechercher et sélectionner `STUDENT`
   - Cliquer sur **Assign**

### 5.2. Créer l'utilisateur ADMIN

1. **Créer l'utilisateur**

   - Retourner à **Users** → **Add user**
   - **Username**: `admin1`
   - **Email**: `admin1@elearning.com`
   - **Email verified**: ✅ ON
   - **First name**: `Alice`
   - **Last name**: `Admin`
   - Cliquer sur **Create**

2. **Définir le mot de passe**

   - Onglet **Credentials**
   - Cliquer sur **Set password**
   - **Password**: `password123`
   - **Password confirmation**: `password123`
   - **Temporary**: ❌ OFF
   - Cliquer sur **Save**

3. **Assigner les rôles ADMIN et STUDENT**
   - Onglet **Role mappings**
   - Cliquer sur **Assign role**
   - Sélectionner `ADMIN` et `STUDENT` (l'admin peut aussi voir les cours)
   - Cliquer sur **Assign**

### 📋 Résumé des Utilisateurs:

| Username | Password      | Nom          | Rôles          | Email                |
| -------- | ------------- | ------------ | -------------- | -------------------- |
| `user1`  | `password123` | John Student | STUDENT        | user1@elearning.com  |
| `admin1` | `password123` | Alice Admin  | ADMIN, STUDENT | admin1@elearning.com |

---

## 6. Vérification de la Configuration

### 6.1. Vérifier les Endpoints Keycloak

1. **OpenID Configuration**

   ```bash
   curl http://localhost:8180/realms/elearning-realm/.well-known/openid-configuration
   ```

   Devrait retourner un JSON avec:

   - `issuer`: `http://localhost:8180/realms/elearning-realm`
   - `authorization_endpoint`
   - `token_endpoint`
   - `userinfo_endpoint`

2. **JWKS Endpoint**

   ```bash
   curl http://localhost:8180/realms/elearning-realm/protocol/openid-connect/certs
   ```

   Devrait retourner les clés publiques pour valider les JWT.

### 6.2. Tester l'Authentification avec Postman

1. **Obtenir un token pour user1 (STUDENT)**

   **POST** `http://localhost:8180/realms/elearning-realm/protocol/openid-connect/token`

   **Headers:**

   ```
   Content-Type: application/x-www-form-urlencoded
   ```

   **Body (x-www-form-urlencoded):**

   ```
   grant_type=password
   client_id=react-client
   username=user1
   password=password123
   ```

   **Réponse attendue:**

   ```json
   {
     "access_token": "eyJhbGciOiJSUzI1NiIsInR5cC...",
     "expires_in": 300,
     "refresh_expires_in": 1800,
     "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cC...",
     "token_type": "Bearer",
     "scope": "profile email"
   }
   ```

2. **Décoder le token JWT**

   - Copier l'`access_token`
   - Aller sur https://jwt.io
   - Coller le token
   - Vérifier la présence de:
     ```json
     {
       "realm_access": {
         "roles": ["STUDENT"]
       },
       "name": "John Student",
       "email": "user1@elearning.com"
     }
     ```

3. **Tester le endpoint /userinfo**

   **GET** `http://localhost:8180/realms/elearning-realm/protocol/openid-connect/userinfo`

   **Headers:**

   ```
   Authorization: Bearer <access_token>
   ```

   **Réponse attendue:**

   ```json
   {
     "sub": "...",
     "email_verified": true,
     "name": "John Student",
     "preferred_username": "user1",
     "given_name": "John",
     "family_name": "Student",
     "email": "user1@elearning.com"
   }
   ```

### 6.3. Tester avec admin1

Répéter les mêmes tests avec `admin1` / `password123` et vérifier que le token contient:

```json
{
  "realm_access": {
    "roles": ["ADMIN", "STUDENT"]
  }
}
```

---

## 7. Dépannage

### Problème 1: Keycloak ne démarre pas sur le port 8180

**Solution:**

```bash
# Vérifier si le port est utilisé
lsof -i :8180  # Linux/Mac
netstat -ano | findstr :8180  # Windows

# Utiliser un autre port
bin/kc.sh start-dev --http-port=8280
```

### Problème 2: "Invalid redirect URI"

**Symptôme**: Erreur après le login Keycloak

**Solution:**

- Vérifier que `http://localhost:3000/*` est bien dans **Valid redirect URIs**
- Vérifier que `http://localhost:3000` est bien dans **Web origins**
- Sauvegarder les changements

### Problème 3: "CORS error" depuis React

**Solution:**
Dans le client `react-client` → Settings:

- **Web origins**: `http://localhost:3000` ou `*` pour les tests

### Problème 4: Token ne contient pas les rôles

**Symptôme**: `realm_access` ou `roles` absents du JWT

**Solution:**

1. Aller dans le client `react-client` → **Client scopes**
2. Vérifier que `roles` est dans les **Assigned default client scopes**
3. Aller dans **Client scopes** → `roles` → **Mappers**
4. Vérifier la présence de `realm roles`

### Problème 5: "User not found" lors du login

**Solution:**

- Vérifier que l'utilisateur existe dans **Users**
- Vérifier que **Email verified** est ON
- Vérifier que le mot de passe est correctement défini (Temporary OFF)

### Problème 6: Backend ne valide pas le token

**Symptôme**: Erreur 401 même avec un token valide

**Solution:**
Vérifier `application.properties`:

```properties
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8180/realms/elearning-realm
```

L'issuer doit correspondre exactement au `issuer` dans le token JWT.

---

## 🔍 Commandes Utiles

### Vérifier la configuration Keycloak

```bash
# OpenID Configuration
curl http://localhost:8180/realms/elearning-realm/.well-known/openid-configuration | jq

# JWKS (clés publiques)
curl http://localhost:8180/realms/elearning-realm/protocol/openid-connect/certs | jq

# Obtenir un token
curl -X POST http://localhost:8180/realms/elearning-realm/protocol/openid-connect/token \
  -d "grant_type=password" \
  -d "client_id=react-client" \
  -d "username=user1" \
  -d "password=password123" | jq

# Vérifier un token
curl http://localhost:8180/realms/elearning-realm/protocol/openid-connect/userinfo \
  -H "Authorization: Bearer <token>" | jq
```
