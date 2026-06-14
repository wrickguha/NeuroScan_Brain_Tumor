"""
Authentication Routes — /api/auth/*
"""

import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
)

from app.extensions import db
from app.models.user import User
from app.utils.validators import validate_registration_data, validate_login_data

logger = logging.getLogger(__name__)
auth_bp = Blueprint("auth", __name__)


def _success(data: dict, message: str = "Success", status: int = 200):
    return jsonify({"success": True, "message": message, "data": data}), status


def _error(message: str, status: int = 400, errors: list = None):
    payload = {"success": False, "message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status


# ── POST /api/auth/register ────────────────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    """Register a new user account."""
    data = request.get_json(silent=True) or {}

    errors = validate_registration_data(data)
    if errors:
        return _error("Validation failed.", 422, errors)

    email = data["email"].strip().lower()
    if User.query.filter_by(email=email).first():
        return _error("An account with this email already exists.", 409)

    user = User(name=data["name"].strip(), email=email)
    user.set_password(data["password"])

    try:
        db.session.add(user)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        logger.error("Register DB error: %s", exc)
        return _error("Could not create account. Please try again.", 500)

    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    logger.info("New user registered: id=%d email=%s", user.id, user.email)

    return _success(
        {
            "user": user.to_dict(),
            "access_token": access_token,
            "refresh_token": refresh_token,
        },
        "Account created successfully.",
        201,
    )


# ── POST /api/auth/login ───────────────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate user and return JWT tokens."""
    data = request.get_json(silent=True) or {}

    errors = validate_login_data(data)
    if errors:
        return _error("Validation failed.", 422, errors)

    email = data["email"].strip().lower()
    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(data["password"]):
        return _error("Invalid email or password.", 401)

    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    logger.info("User logged in: id=%d email=%s", user.id, user.email)

    return _success(
        {
            "user": user.to_dict(),
            "access_token": access_token,
            "refresh_token": refresh_token,
        },
        "Login successful.",
    )


# ── GET /api/auth/profile ──────────────────────────────────────────────────
@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    """Return the authenticated user's profile."""
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return _error("User not found.", 404)

    return _success({"user": user.to_dict()}, "Profile retrieved.")


# ── PUT /api/auth/profile ──────────────────────────────────────────────────
@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    """Update the authenticated user's name and/or password."""
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return _error("User not found.", 404)

    data = request.get_json(silent=True) or {}
    updated = False

    # Update name
    if "name" in data:
        name = data["name"].strip() if data["name"] else ""
        if not name or len(name) < 2:
            return _error("Name must be at least 2 characters.", 422)
        user.name = name
        updated = True

    # Update password
    if "password" in data:
        new_password = data.get("password", "")
        if len(new_password) < 8:
            return _error("Password must be at least 8 characters.", 422)

        # Require current password for password change
        current_password = data.get("current_password", "")
        if not user.check_password(current_password):
            return _error("Current password is incorrect.", 401)

        user.set_password(new_password)
        updated = True

    if not updated:
        return _error("No valid fields provided for update.", 422)

    try:
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        logger.error("Profile update DB error: %s", exc)
        return _error("Could not update profile. Please try again.", 500)

    logger.info("Profile updated: user_id=%d", user_id)
    return _success({"user": user.to_dict()}, "Profile updated successfully.")


# ── POST /api/auth/refresh ─────────────────────────────────────────────────
@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh_token():
    """Issue a new access token using a valid refresh token."""
    user_id = get_jwt_identity()
    new_token = create_access_token(identity=user_id)
    return _success({"access_token": new_token}, "Token refreshed.")
