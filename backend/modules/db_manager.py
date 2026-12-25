"""
db_manager.py — SQLite database operations for users and verification history.
"""
import sqlite3
import json
import logging
from datetime import datetime
from config import DB_PATH

logger = logging.getLogger(__name__)


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create tables if they don't exist and apply lightweight column migrations."""
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name     TEXT NOT NULL,
                email         TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at    TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS verifications (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id         INTEGER,
                product_name    TEXT,
                image_path      TEXT,
                report_path     TEXT,
                ocr_text        TEXT,
                compliance_data TEXT,
                compliance_pct  REAL,
                status          TEXT,
                created_at      TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        """)
        # Lightweight migration for existing databases created before user accounts
        cols = [r["name"] for r in conn.execute("PRAGMA table_info(verifications)").fetchall()]
        if "user_id" not in cols:
            conn.execute("ALTER TABLE verifications ADD COLUMN user_id INTEGER")
        conn.commit()
    logger.info("Database initialised at %s", DB_PATH)


# ─────────────────────────────────────────────────────────────────────────────
# User Accounts
# ─────────────────────────────────────────────────────────────────────────────

def _serialize_user(row):
    if row is None:
        return None
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "created_at": row["created_at"],
    }


def create_user(full_name: str, email: str, password_hash: str):
    """Create a new user account. Returns serialized user dict or None on duplicate email."""
    normalized_email = email.strip().lower()
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    try:
        with get_connection() as conn:
            cur = conn.execute(
                """INSERT INTO users (full_name, email, password_hash, created_at)
                   VALUES (?, ?, ?, ?)""",
                (full_name.strip(), normalized_email, password_hash, created_at),
            )
            conn.commit()
            row = conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()
            return _serialize_user(row)
    except sqlite3.IntegrityError:
        return None


def get_user_by_email(email: str, include_password: bool = False):
    """Lookup user by normalized email."""
    normalized_email = email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (normalized_email,)).fetchone()
    if row is None:
        return None
    return dict(row) if include_password else _serialize_user(row)


def get_user_by_id(user_id: int):
    """Lookup public user fields by id."""
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return _serialize_user(row)


# ─────────────────────────────────────────────────────────────────────────────
# Verifications
# ─────────────────────────────────────────────────────────────────────────────

def save_verification(product_name, image_path, report_path,
                      ocr_text, compliance_data, compliance_pct, status, user_id=None):
    """Insert a new verification record; returns the row id."""
    with get_connection() as conn:
        cur = conn.execute(
            """INSERT INTO verifications
               (user_id, product_name, image_path, report_path, ocr_text,
                compliance_data, compliance_pct, status, created_at)
               VALUES (?,?,?,?,?,?,?,?,?)""",
            (
                user_id,
                product_name,
                image_path,
                report_path,
                ocr_text,
                json.dumps(compliance_data),
                round(compliance_pct, 2),
                status,
                datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            ),
        )
        conn.commit()
        return cur.lastrowid


def get_all_verifications(user_id=None):
    """Return list of verification records (summary), scoped to user_id when provided."""
    with get_connection() as conn:
        if user_id is not None:
            rows = conn.execute(
                """SELECT id, user_id, product_name, compliance_pct, status, created_at, report_path
                   FROM verifications WHERE user_id = ? ORDER BY id DESC""",
                (user_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                """SELECT id, user_id, product_name, compliance_pct, status, created_at, report_path
                   FROM verifications ORDER BY id DESC"""
            ).fetchall()
    return [dict(r) for r in rows]


def get_verification_by_id(vid, user_id=None):
    """Return a single verification record by id (optionally scoped to user_id)."""
    with get_connection() as conn:
        if user_id is not None:
            row = conn.execute(
                "SELECT * FROM verifications WHERE id = ? AND user_id = ?",
                (vid, user_id),
            ).fetchone()
        else:
            row = conn.execute(
                "SELECT * FROM verifications WHERE id = ?",
                (vid,),
            ).fetchone()
    if row is None:
        return None
    d = dict(row)
    d["compliance_data"] = json.loads(d["compliance_data"])
    return d


def delete_verification(vid, user_id=None):
    """Delete a verification record. Returns True if a row was deleted."""
    with get_connection() as conn:
        if user_id is not None:
            cur = conn.execute(
                "DELETE FROM verifications WHERE id = ? AND user_id = ?",
                (vid, user_id),
            )
        else:
            cur = conn.execute("DELETE FROM verifications WHERE id = ?", (vid,))
        conn.commit()
        return cur.rowcount > 0
