"""
db_manager.py — SQLite database operations for verification history.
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
    """Create tables if they don't exist."""
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS verifications (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                product_name  TEXT,
                image_path    TEXT,
                report_path   TEXT,
                ocr_text      TEXT,
                compliance_data TEXT,
                compliance_pct  REAL,
                status        TEXT,
                created_at    TEXT
            )
        """)
        conn.commit()
    logger.info("Database initialised at %s", DB_PATH)


def save_verification(product_name, image_path, report_path,
                      ocr_text, compliance_data, compliance_pct, status):
    """Insert a new verification record; returns the row id."""
    with get_connection() as conn:
        cur = conn.execute(
            """INSERT INTO verifications
               (product_name, image_path, report_path, ocr_text,
                compliance_data, compliance_pct, status, created_at)
               VALUES (?,?,?,?,?,?,?,?)""",
            (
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


def get_all_verifications():
    """Return list of all verification records (summary)."""
    with get_connection() as conn:
        rows = conn.execute(
            """SELECT id, product_name, compliance_pct, status, created_at, report_path
               FROM verifications ORDER BY id DESC"""
        ).fetchall()
    return [dict(r) for r in rows]


def get_verification_by_id(vid):
    """Return a single verification record by id."""
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM verifications WHERE id=?", (vid,)
        ).fetchone()
    if row is None:
        return None
    d = dict(row)
    d["compliance_data"] = json.loads(d["compliance_data"])
    return d


def delete_verification(vid):
    """Delete a verification record. Returns True if a row was deleted."""
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM verifications WHERE id=?", (vid,))
        conn.commit()
        return cur.rowcount > 0
