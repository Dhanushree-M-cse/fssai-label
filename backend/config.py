import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
REPORT_FOLDER = os.path.join(BASE_DIR, "reports")
MODEL_FOLDER  = os.path.join(BASE_DIR, "models")
DB_PATH       = os.path.join(BASE_DIR, "database", "compliance.db")

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB

# Ensure directories exist
for _dir in (UPLOAD_FOLDER, REPORT_FOLDER, MODEL_FOLDER,
             os.path.dirname(DB_PATH)):
    os.makedirs(_dir, exist_ok=True)
