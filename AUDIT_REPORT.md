# Rapport d'Audit - Phase 13

## 1. Frontend
- Architecture : React + Vite + Tailwind CSS.
- Build : Produit `dist/`. Configuration propre, avec un `.env.example` et la variable `VITE_API_URL`.
- Déploiement : Actuellement servi via `nginx` dans un conteneur Docker. Doit migrer vers Firebase Hosting.

## 2. Backend
- Architecture : FastAPI + Uvicorn + Python 3.10.
- Dépendances actuelles : `fastapi`, `uvicorn`, `librosa`, etc. **Attention**, `essentia` n'est pas encore explicitement dans le `requirements.txt`.
- Dockerfile : Existe (`backend/Dockerfile`), installe `libsndfile1` mais **pas `ffmpeg`**.
- Endpoints : `GET /health` et `POST /analyze` fonctionnels et sécurisés (vérification taille et durée, UUID pour les fichiers, etc.).
- Configuration CORS : Configure avec `FRONTEND_URL`.

## 3. Déploiement et Environnement (Migration)
- Les fichiers `firebase.json` et `.firebaserc` n'existent pas encore.
- L'URL du backend en dur (localhost) doit être remplacée par l'URL Cloud Run finale via la configuration `.env`.
- Le backend actuel est configuré pour écouter sur `0.0.0.0` et le port `8000` via une variable d'environnement, mais Cloud Run imposera dynamiquement la variable `PORT`.

## Actions requises :
1. Générer `.firebaserc` et `firebase.json` pour déployer le dossier `dist/` sur Firebase Hosting avec rewrite SPA.
2. Ajouter `essentia` dans `backend/requirements.txt`.
3. Modifier le `backend/Dockerfile` pour installer `ffmpeg` (nécessaire pour la lecture MP3 stable avec Essentia/Librosa sous Linux).
4. S'assurer que la commande FastAPI de démarrage (dans Dockerfile) utilise la variable système `${PORT}` imposée par Cloud Run.
5. Produire la documentation Firebase / Cloud Run dans le README.
