import os
import secrets

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
REPORT_FOLDER = os.path.join(BASE_DIR, "reports")
MODEL_FOLDER  = os.path.join(BASE_DIR, "models")
DB_PATH       = os.path.join(BASE_DIR, "database", "compliance.db")

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB
AUTH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7  # 7 days

# Ensure directories exist
for _dir in (UPLOAD_FOLDER, REPORT_FOLDER, MODEL_FOLDER,
             os.path.dirname(DB_PATH)):
    os.makedirs(_dir, exist_ok=True)


def _load_or_create_secret_key() -> str:
    env_key = os.environ.get("SECRET_KEY", "").strip()
    if env_key:
        return env_key
    secret_file = os.path.join(BASE_DIR, "database", ".secret_key")
    if os.path.exists(secret_file):
        with open(secret_file, "r", encoding="utf-8") as f:
            stored = f.read().strip()
            if stored:
                return stored
    generated = secrets.token_hex(32)
    try:
        with open(secret_file, "w", encoding="utf-8") as f:
            f.write(generated)
    except OSError:
        pass
    return generated


SECRET_KEY = _load_or_create_secret_key()
