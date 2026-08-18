FROM python:3.10-slim

# Install system dependencies required for audio processing
RUN apt-get update && apt-get install -y \
    libsndfile1 \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Set working directory to /app/backend so we can copy files into it
WORKDIR /app/backend

# Copy requirements first to leverage Docker cache
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code into /app/backend
COPY . .

# Change working directory to /app so python recognizes 'backend' as a package
WORKDIR /app

# Expose the port
EXPOSE 10000

# Start the FastAPI app using Uvicorn (pointing to backend.main:app)
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
