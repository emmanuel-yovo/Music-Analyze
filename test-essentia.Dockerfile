FROM python:3.10-slim
RUN apt-get update && apt-get install -y libsndfile1 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir essentia librosa
RUN python -c "import essentia; import librosa; print('SUCCESS')"
