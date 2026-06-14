"""
Models package — re-export all models so SQLAlchemy metadata is populated
when create_app() initialises the database.
"""

from app.models.user import User
from app.models.scan import MRIScan, ChatHistory
from app.models.report import Report

__all__ = ["User", "MRIScan", "ChatHistory", "Report"]
