"""
NeuroScan - AI-Powered Brain Tumor Detection System
Flask Application Factory
"""

import logging
import os
from flask import Flask, jsonify
from flask_cors import CORS

from app.extensions import db, jwt, migrate
from app.config import config_by_name

# Configure root logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


def create_app(config_name: str = "development") -> Flask:
    """Application factory — creates and configures the Flask app."""

    app = Flask(__name__)

    # ── Load Configuration ──────────────────────────────────────────────────
    app.config.from_object(config_by_name[config_name])

    # ── Ensure upload & report directories exist ────────────────────────────
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(app.config["REPORT_FOLDER"], exist_ok=True)

    # ── Extensions ──────────────────────────────────────────────────────────
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    # ── CORS ────────────────────────────────────────────────────────────────
    CORS(
        app,
        resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", "*")}},
        supports_credentials=True,
    )

    # ── Register Blueprints ─────────────────────────────────────────────────
    from app.routes.auth_routes import auth_bp
    from app.routes.prediction_routes import prediction_bp
    from app.routes.history_routes import history_bp
    from app.routes.report_routes import report_bp
    from app.routes.dashboard_routes import dashboard_bp
    from app.routes.chat_routes import chat_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(prediction_bp, url_prefix="/api")
    app.register_blueprint(history_bp, url_prefix="/api")
    app.register_blueprint(report_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")
    app.register_blueprint(chat_bp, url_prefix="/api")

    # ── Global Error Handlers ───────────────────────────────────────────────
    register_error_handlers(app)

    # ── Static file serving for uploaded MRI images ──────────────────────────
    # Allows frontend to load images via: GET /uploads/<filename>
    from flask import send_from_directory

    @app.route("/uploads/<path:filename>", methods=["GET"])
    def serve_upload(filename):
        """Serve uploaded MRI image files to authenticated frontend clients."""
        upload_dir = os.path.abspath(app.config["UPLOAD_FOLDER"])
        return send_from_directory(upload_dir, filename)

    # ── Health Check ────────────────────────────────────────────────────────
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({"status": "ok", "message": "NeuroScan API is running"}), 200

    # ── Root URL ────────────────────────────────────────────────────────────
    @app.route("/", methods=["GET"])
    def index():
        return jsonify({"status": "ok", "message": "NeuroScan Backend is running successfully"}), 200

    logger.info("NeuroScan Flask app created with config: %s", config_name)
    return app


def register_error_handlers(app: Flask) -> None:
    """Register global JSON error handlers."""

    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"success": False, "message": "Bad request", "error": str(e)}), 400

    @app.errorhandler(401)
    def unauthorized(e):
        return jsonify({"success": False, "message": "Unauthorized", "error": str(e)}), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({"success": False, "message": "Forbidden", "error": str(e)}), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "message": "Resource not found", "error": str(e)}), 404

    @app.errorhandler(413)
    def payload_too_large(e):
        return (
            jsonify({"success": False, "message": "File too large. Maximum size is 10 MB."}),
            413,
        )

    @app.errorhandler(500)
    def internal_server_error(e):
        logger.error("Internal server error: %s", e)
        return (
            jsonify({"success": False, "message": "Internal server error", "error": str(e)}),
            500,
        )
