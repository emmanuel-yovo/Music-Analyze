# Music Analyzer

Music Analyzer est une application full-stack permettant l'analyse avancée de fichiers audio (MP3/WAV). Elle détecte automatiquement la tonalité, la gamme, le tempo, les mesures, les accords et la structure musicale (sections), et affiche ces informations via une interface interactive avec WaveSurfer.js.

## 1. Fonctionnalités
- **Analyse Tonalité & Gamme** : Détection du Key et des modulations potentielles.
- **Analyse Temporelle** : Tempo (BPM), Signature (ex: 4/4), Beats et Downbeats.
- **Analyse Harmonique** : Identification des accords pour chaque mesure.
- **Analyse Structurelle** : Segmentation en différentes parties (Section A, B, etc.).
- **Visualisation Interactive** : Lecteur audio avec 4 timelines synchronisées (Sections, Mesures, Accords, Waveform).
- **Export** : Sauvegarde des résultats aux formats JSON et CSV.
- **Mode Démo** : Possibilité de tester l'interface avec un fichier audio simulé (sans backend).

## 2. Architecture Finale (Cloud Run & Firebase)
L'application fonctionne selon le flux de production suivant :
```
                   Firebase Hosting
                       │
                       ▼
                 React + Vite
                       │
                       │ HTTPS
                       ▼
         Cloud Run (FastAPI Backend)
                       │
              ┌────────┴────────┐
              ▼                 ▼
          Essentia           Librosa
```
Les fichiers audios sont directement envoyés au conteneur Cloud Run, traités en RAM (ou via le stockage temporaire Cloud Run), puis immédiatement supprimés.

## 3. Technologies
- **Frontend** : React 18, Vite, Tailwind CSS, Lucide React, WaveSurfer.js.
- **Backend** : FastAPI, Python 3.10+, Librosa, Essentia, NumPy, Scikit-learn.
- **Déploiement** : Firebase Hosting (Frontend), Google Cloud Run (Backend).

## 4. Installation
### Pré-requis
- Node.js 18+
- Python 3.10+
- Docker
- Firebase CLI (`npm install -g firebase-tools`)
- Google Cloud CLI (`gcloud`)

### Clonage
```bash
git clone https://github.com/votrenom/music-analyzer.git
cd music-analyzer
```

## 5. Variables d'environnement
Copiez le fichier d'exemple et configurez-le selon l'environnement :
```bash
cp .env.example .env
```
- **VITE_API_URL** : Doit pointer vers votre service Cloud Run pour la production (ex: `https://music-analyzer-api-xxxxx.run.app`).
- **FRONTEND_URL** : Utilisé dans Cloud Run pour configurer le CORS. Supporte plusieurs domaines séparés par des virgules (ex: `http://localhost:5173,https://music-analyzer-project.web.app`).

## 6. Lancement (Local)
**Backend :**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```
**Frontend :**
```bash
npm install
npm run dev
```

## 7. Déploiement Cloud Run (Backend)
1. Assurez-vous d'être connecté à votre projet Google Cloud : `gcloud auth login` et `gcloud config set project VOTRE_PROJET`.
2. Déployez directement le conteneur en utilisant Cloud Build et Cloud Run :
```bash
gcloud run deploy music-analyzer-api \
  --source ./backend \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --timeout 300 \
  --set-env-vars FRONTEND_URL="https://VOTRE_PROJET.web.app,http://localhost:5173"
```
*(Le moteur Essentia+Librosa peut consommer beaucoup de RAM. Commencez avec 2Gi de RAM et adaptez selon vos tests de performance).*

## 8. Déploiement Firebase Hosting (Frontend)
1. Configurez `VITE_API_URL` dans un fichier `.env.production` avec l'URL Cloud Run générée précédemment.
2. Compilez le projet React :
```bash
npm run build
```
3. Déployez avec Firebase CLI :
```bash
firebase login
firebase init hosting # (si ce n'est pas encore fait)
firebase deploy --only hosting
```

## 9. Troubleshooting (Backend inaccessible)
Si l'application n'arrive pas à joindre le backend en production :
1. **Vérifier /health** : Allez sur `https://music-analyzer-api-xxxxx.run.app/health`. Si cela retourne `{"status": "ok"}`, le backend est en vie.
2. **Vérifier VITE_API_URL** : Assurez-vous que le frontend a été buildé avec la bonne URL dans son `.env.production`.
3. **Vérifier CORS** : Vérifiez que `FRONTEND_URL` configurée sur Cloud Run inclut bien l'URL de votre site Firebase Hosting.
4. **Logs Cloud Run** : Allez sur la console Google Cloud > Cloud Run > Logs pour repérer les Memory Limits ou Timeout (OOMKilled).

## 10. API
- **`GET /health`** : Vérifie l'état du serveur.
- **`POST /api/v1/analyze`** : Reçoit un `multipart/form-data` avec le champ `file` (MP3/WAV). Retourne le JSON d'analyse.

## 11. Limitations
- L'analyse harmonique peut être imprécise en cas de forte polyphonie.
- Le backend actuel supprime tous les fichiers après analyse, en attendant une intégration Firebase Storage pour de l'historique complet.
