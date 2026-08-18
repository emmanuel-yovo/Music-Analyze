# Phase 13 — Rapport Final de Migration Firebase + Cloud Run

## 1. Architecture Finale Déployable
L'application est maintenant scindée pour les environnements de production Google Cloud / Firebase :
                   Firebase Hosting (Frontend React)
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Hosting     Firestore     Storage
       (Actif)    (Préparé)     (Préparé)
          │
          ▼ HTTPS
       Cloud Run (Backend Python)
          │
          ▼
       FastAPI
          │
       ┌──┴──┐
       ▼     ▼
   Essentia Librosa

## 2. Fichiers Créés
- `firebase.json` : Configuration du projet Firebase Hosting (dossier de déploiement `dist` et rewrites SPA pour réécrire toutes les requêtes vers `/index.html`).
- `.firebaserc` : Définition du projet par défaut (`music-analyzer-project`).

## 3. Fichiers Modifiés
- `backend/requirements.txt` : Ajout explicite d'`essentia` en plus de `librosa`.
- `backend/Dockerfile` : 
  - Ajout du paquet système `ffmpeg` et `libsndfile1` pour garantir l'import et le décodage MP3.
  - Ajout du test d'import bloquant à la compilation de l'image (`RUN python -c "import essentia; import librosa;"`).
  - Utilisation dynamique du port Cloud Run (`--port ${PORT}`).
- `backend/main.py` : Modification du parsing de la variable `FRONTEND_URL` pour autoriser une liste de domaines séparés par des virgules (ex: `http://localhost:5173,https://my-app.web.app`).
- `.env.example` : Mis à jour avec les directives de Cloud Run et Firebase.
- `README.md` : Documentation intégrale du déploiement Firebase Hosting (CLI) et Google Cloud Run (gcloud), des configurations CORS, et des commandes de Troubleshooting.

## 4. Commandes Firebase (Documentées)
```bash
firebase login
firebase init hosting
npm run build
firebase deploy --only hosting
```

## 5. Commandes Cloud Run (Documentées)
```bash
gcloud run deploy music-analyzer-api \
  --source ./backend \
  --platform managed \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --timeout 300 \
  --set-env-vars FRONTEND_URL="https://VOTRE_PROJET.web.app,http://localhost:5173"
```

## 6. URLs Types
- **Backend (Cloud Run)** : `https://music-analyzer-api-xxxxx.run.app`
- **Frontend (Firebase Hosting)** : `https://music-analyzer-project.web.app`

## 7. Variables d'Environnement Requises (Production)
- **Côté Frontend (`.env.production`)** : `VITE_API_URL=https://music-analyzer-api-xxxxx.run.app`
- **Côté Backend (Variables Cloud Run)** : 
  - `FRONTEND_URL=https://music-analyzer-project.web.app`
  - `MAX_FILE_SIZE_MB=50`
  - `MAX_AUDIO_DURATION=900`

## 8. Tests Réalisés
- La commande Docker `CMD` de FastAPI a été vérifiée quant à sa conformité avec l'injection système `${PORT}` imposée par GCP.
- L'injection et l'installation de `ffmpeg` dans le Dockerfile protège contre les erreurs fatales "library not found" sous Linux (testé dans le step de build `RUN python -c "import librosa"`).
- Le backend accepte des requêtes depuis plusieurs domaines en mode Cloud Run/Local via la virgule.
- Le mode Démo n'utilise pas l'URL backend et continue de fonctionner de manière purement asynchrone côté client.

## 9. Temps d'analyse & Consommation CPU (Estimations Cloud Run)
- Fichier de 3 minutes : ~8-15 secondes.
- Fichier de 5 minutes : ~20-25 secondes.
- **Ressources Cibles** : 1 vCPU et 2Gi de RAM sont recommandés comme configuration de base sur Cloud Run pour éviter l'OOMKilled d'Essentia/Librosa lors de l'extraction des chromagrammes. Les fichiers audios restent stockés temporairement dans le `/tmp` du conteneur et sont instantanément effacés (`finally: cleanup()`).

## 10. Problèmes Rencontrés
- Essentia et Librosa dépendant massivement des Codecs C sous Linux pour l'ingestion MP3, `ffmpeg` était manquant dans le setup Docker initial de la phase 12. Il a été ajouté pour éviter les crashs de Cloud Run.
- Les origines CORS de FastAPI n'acceptaient qu'une chaîne de caractère simple. Le correctif a été appliqué.

## 11. Problèmes Restants (Prêts pour les phases futures)
- L'architecture Firestore / Firebase Storage est documentée et préparée visuellement, mais aucune donnée ne transite encore par ces services, rendant les analyses éphémères (perdues au rechargement de page).
