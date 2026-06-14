"""
Database Schema Reset Utility
Drops all existing tables in MySQL and recreates them using current models.
"""

import os
from app import create_app
from app.extensions import db

config_name = os.getenv("FLASK_ENV", "development")
app = create_app(config_name)

with app.app_context():
    # Import all models to register with SQLAlchemy metadata
    from app.models import User, MRIScan, ChatHistory, Report # noqa: F401
    
    print("Dropping all database tables...")
    try:
        db.drop_all()
        print("Creating new database tables...")
        db.create_all()
        print("Database schema successfully recreated!")
    except Exception as exc:
        print(f"Error resetting database: {exc}")
