"""
Chat Routes — /api/chat
"""

import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.chat_service import chat, get_chat_history

logger = logging.getLogger(__name__)
chat_bp = Blueprint("chat", __name__)


def _success(data: dict, message: str = "Success", status: int = 200):
    return jsonify({"success": True, "message": message, "data": data}), status


def _error(message: str, status: int = 400):
    return jsonify({"success": False, "message": message}), status


# ── POST /api/chat ─────────────────────────────────────────────────────────
@chat_bp.route("/chat", methods=["POST"])
@jwt_required()
def send_message():
    """
    Send a message to the AI chat assistant.

    Request body:
        { "message": "What is Glioma?" }

    Response:
        { "response": "...", "provider": "gemini" }
    """
    user_id = int(get_jwt_identity())

    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return _error("Message cannot be empty.", 422)

    if len(message) > 2000:
        return _error("Message is too long. Maximum 2000 characters allowed.", 422)

    try:
        result = chat(message, user_id)
    except ValueError as exc:
        return _error(str(exc), 422)
    except Exception as exc:
        logger.error("Chat service error: %s", exc)
        return _error("Chat service is temporarily unavailable. Please try again later.", 500)

    return _success(result, "Response generated.")


# ── GET /api/chat/history ──────────────────────────────────────────────────
@chat_bp.route("/chat/history", methods=["GET"])
@jwt_required()
def chat_history():
    """Return the authenticated user's recent chat history."""
    user_id = int(get_jwt_identity())

    try:
        history = get_chat_history(user_id)
    except Exception as exc:
        logger.error("Chat history error: %s", exc)
        return _error("Could not retrieve chat history.", 500)

    return _success({"history": history, "total": len(history)}, "Chat history retrieved.")


# ── DELETE /api/chat/history ───────────────────────────────────────────────
@chat_bp.route("/chat/history", methods=["DELETE"])
@jwt_required()
def clear_chat_history():
    """Clear all chat history for the authenticated user."""
    from app.extensions import db
    from app.models.scan import ChatHistory

    user_id = int(get_jwt_identity())

    try:
        deleted = ChatHistory.query.filter_by(user_id=user_id).delete()
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        logger.error("Clear chat history error: %s", exc)
        return _error("Could not clear chat history.", 500)

    return _success({"deleted_count": deleted}, "Chat history cleared.")
