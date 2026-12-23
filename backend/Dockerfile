FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7860

# System libraries required by OpenCV and PyTorch/EasyOCR on CPU
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 \
    libgl1 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Create non-root user (UID 1000 for Hugging Face Spaces compatibility)
RUN useradd -m -u 1000 appuser

# Install CPU-only PyTorch first to avoid downloading large CUDA packages
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu torch torchvision \
    && pip install --no-cache-dir -r requirements.txt

# Copy backend code, sample images, and pre-downloaded EasyOCR/ML models
COPY --chown=appuser:appuser . .

# Ensure writable runtime directories exist
RUN mkdir -p uploads reports database models \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 7860

# Single worker keeps EasyOCR/PyTorch loaded once in RAM; threads handle concurrent light requests
CMD ["sh", "-c", "gunicorn --bind 0.0.0.0:${PORT:-7860} --workers 1 --threads 4 --timeout 180 app:app"]
