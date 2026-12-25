"""
auth_utils.py — Password hashing and signed bearer token helpers.
"""
from functools import wraps
from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

import config
from modules.db_manager import get_user_by_id

_SALT = "fssai-verifier-auth-v1"


def _get_serializer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(config.SECRET_KEY, salt=_SALT)


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    return check_password_hash(password_hash, password)


def create_token(user_id: int, email: str) -> str:
    return _get_serializer().dumps({"uid": user_id, "email": email})


def verify_token(token: str):
    if not token:
        return None
    try:
        return _get_serializer().loads(token, max_age=config.AUTH_TOKEN_MAX_AGE)
    except (BadSignature, SignatureExpired):
        return None


def extract_token_from_request():
    auth_header = request.headers.get("Authorization", "").strip()
    if auth_header.lower().startswith("bearer "):
        return auth_header[7:].strip()
    # Allow query parameter token for direct PDF download links
    query_token = request.args.get("token", "").strip()
    if query_token:
        return query_token
    return None


def get_current_user():
    token = extract_token_from_request()
    payload = verify_token(token)
    if not payload or "uid" not in payload:
        return None
    return get_user_by_id(int(payload["uid"]))


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Authentication required. Please log in."}), 401
        return fn(*args, **kwargs)
    return wrapper
