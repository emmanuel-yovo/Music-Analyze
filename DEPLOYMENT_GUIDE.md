# Guide de Déploiement : Music Analyzer

Ce document décrit exactement les étapes à suivre sur votre ordinateur (dans votre terminal) pour déployer l'application **Music Analyzer** sur Google Cloud Run (Backend) et Firebase Hosting (Frontend), en utilisant le projet exclusif `music-analyzer-91623`.

---

## Prérequis

1. Téléchargez ou clonez le code source de cette application sur votre ordinateur.
2. Installez [Google Cloud CLI (gcloud)](https://cloud.google.com/sdk/docs/install).
3. Installez [Node.js](https://nodejs.org/) et [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`).

---

## Étape 1 : Authentification et sélection du projet

Ouvrez votre terminal à la racine du projet et connectez-vous à vos comptes Google :

```bash
# 1. Connexion à Google Cloud
gcloud auth login
gcloud config set project music-analyzer-91623

# 2. Connexion à Firebase
firebase login
firebase use music-analyzer-91623
```

---

## Étape 2 : Déploiement du Backend sur Render (Gratuit)

Puisque Google Cloud requiert une carte bancaire, nous allons déployer le backend gratuitement sur **Render**. Render est très facile à utiliser et permet d'héberger des conteneurs Docker (nécessaire pour notre backend complexe avec Essentia et Librosa).

**Marche à suivre :**
1. Créez un compte gratuit sur [Render.com](https://render.com/).
2. Publiez le code de votre projet sur un dépôt **GitHub** (ou GitLab).
3. Sur le tableau de bord Render, cliquez sur **"New +"** puis choisissez **"Web Service"**.
4. Connectez votre dépôt GitHub.
5. Dans les paramètres du service :
   - **Name** : `music-analyzer-api` (ou le nom de votre choix)
   - **Environment** : Choisissez `Docker`
   - **Root Directory** : Tapez `backend` (pour que Render trouve le Dockerfile du backend)
   - **Instance Type** : Choisissez le plan gratuit (`Free`)
6. Cliquez sur **"Create Web Service"**.
7. Allez dans l'onglet **"Environment"** sur Render et ajoutez ces variables d'environnement (Environment Variables) :
   - `FRONTEND_URL` : `https://music-analyzer-2.ai.studio,http://localhost:5173`
   - `MAX_FILE_SIZE_MB` : `50`
   - `MAX_AUDIO_DURATION` : `900`

> **⚠️ IMPORTANT** : Le déploiement va prendre quelques minutes (Render va construire l'image Docker). À la fin, Render vous donnera une URL en haut à gauche (ex: `https://music-analyzer-api-xxxx.onrender.com`). **Copiez cette URL**, vous en aurez besoin pour l'étape suivante.

---

## Étape 3 : Configuration du Frontend

Maintenant que le backend est en ligne, il faut indiquer au frontend où envoyer les requêtes audio (MP3/WAV).

1. À la racine du projet, créez un fichier nommé `.env.production`
2. Ajoutez-y la ligne suivante (remplacez `<VOTRE_URL_CLOUD_RUN>` par l'URL copiée à l'étape 2) :

```env
VITE_API_URL=<VOTRE_URL_CLOUD_RUN>
```
*(Exemple : `VITE_API_URL=https://music-analyzer-api-xxxxx-ew.a.run.app` - Ne mettez pas de `/` à la fin de l'URL).*

---

## Étape 4 : Déploiement du Frontend sur Firebase Hosting

Il ne reste plus qu'à compiler l'interface React et la publier sur Firebase. 

Exécutez ces commandes :

```bash
# 1. Installer les dépendances du frontend
npm install

# 2. Compiler l'application (cette étape lira le fichier .env.production)
npm run build

# 3. Publier l'interface sur Firebase Hosting
firebase deploy --only hosting --project music-analyzer-91623
```

---

## Étape 5 : Test Final

Votre application est maintenant en ligne et le frontend est correctement relié au backend Cloud Run distant !

1. Ouvrez votre navigateur sur **[https://music-analyzer-2.ai.studio](https://music-analyzer-2.ai.studio)**
2. Sélectionnez le fichier `Lor - Holy Spirit.mp3`.
3. Cliquez sur "Analyser le morceau".
4. Observez le résultat (Tonalité, Gamme, Tempo, Accords, Waveform...) !

---
*Note de version : Phase 13 terminée. La persistance (Firestore) et les comptes utilisateurs (Auth) ne sont pas encore activés dans cette version, conformément à vos instructions.*
