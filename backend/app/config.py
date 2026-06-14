"""
Configuration classes for the NeuroScan Flask application.
Values are loaded from environment variables via python-dotenv.
"""

import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env from backend root (one level up from app/)
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
load_dotenv(os.path.join(BASE_DIR, ".env"))


class BaseConfig:
    """Shared base configuration."""

    # ── Flask Core ─────────────────────────────────────────────────────────
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-in-production")
    JSON_SORT_KEYS: bool = False

    # ── JWT ────────────────────────────────────────────────────────────────
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "jwt-change-this-in-production")
    JWT_ACCESS_TOKEN_EXPIRES: timedelta = timedelta(hours=24)
    JWT_REFRESH_TOKEN_EXPIRES: timedelta = timedelta(days=30)
    JWT_TOKEN_LOCATION: list = ["headers"]
    JWT_HEADER_NAME: str = "Authorization"
    JWT_HEADER_TYPE: str = "Bearer"

    # ── Database ───────────────────────────────────────────────────────────
    DB_HOST: str = os.getenv("DB_HOST", "localhost")
    DB_PORT: str = os.getenv("DB_PORT", "3306")
    DB_NAME: str = os.getenv("DB_NAME", "neuroscan")
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")

    SQLALCHEMY_DATABASE_URI: str = (
        f"mysql+pymysql://{os.getenv('DB_USER', 'root')}:{os.getenv('DB_PASSWORD', '')}"
        f"@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', '3306')}"
        f"/{os.getenv('DB_NAME', 'neuroscan')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    SQLALCHEMY_POOL_RECYCLE: int = 280  # recycle connections before MySQL timeout (< 5 min)
    SQLALCHEMY_POOL_PRE_PING: bool = True  # detect stale connections

    # ── File Uploads ───────────────────────────────────────────────────────
    UPLOAD_FOLDER: str = os.path.join(BASE_DIR, os.getenv("UPLOAD_FOLDER", "uploads"))
    REPORT_FOLDER: str = os.path.join(BASE_DIR, os.getenv("REPORT_FOLDER", "reports"))
    MAX_CONTENT_LENGTH: int = 10 * 1024 * 1024  # 10 MB
    ALLOWED_EXTENSIONS: set = {"jpg", "jpeg", "png"}

    # ── Model ──────────────────────────────────────────────────────────────
    MODEL_PATH: str = os.path.join(BASE_DIR, os.getenv("MODEL_PATH", "model/model.keras"))

    # ── CORS ───────────────────────────────────────────────────────────────
    CORS_ORIGINS: str = os.getenv("CORS_ORIGINS", "*")

    # ── AI Chat ────────────────────────────────────────────────────────────
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    CHAT_PROVIDER: str = os.getenv("CHAT_PROVIDER", "gemini")  # "gemini" | "openai" | "mock"


class DevelopmentConfig(BaseConfig):
    DEBUG: bool = True
    SQLALCHEMY_ECHO: bool = False  # Set True to log SQL queries


class ProductionConfig(BaseConfig):
    DEBUG: bool = False
    SQLALCHEMY_ECHO: bool = False
    # Override CORS in production to your React domain
    CORS_ORIGINS: str = os.getenv("CORS_ORIGINS", "http://localhost:5173")


class TestingConfig(BaseConfig):
    TESTING: bool = True
    DEBUG: bool = True
    SQLALCHEMY_DATABASE_URI: str = "sqlite:///:memory:"
    JWT_ACCESS_TOKEN_EXPIRES: timedelta = timedelta(minutes=5)


config_by_name: dict = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
    "default": DevelopmentConfig,
}
