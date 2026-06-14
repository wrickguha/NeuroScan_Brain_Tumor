"""
run.py — Application entry point.

Usage:
    python run.py                     # development (default)
    FLASK_ENV=production python run.py
"""

import os
from app import create_app
from app.extensions import db

config_name = os.getenv("FLASK_ENV", "development")
app = create_app(config_name)


if __name__ == "__main__":
    with app.app_context():
        # Import all models so their tables are registered with SQLAlchemy metadata
        from app.models import User, MRIScan, ChatHistory, Report  # noqa: F401
        try:
            db.create_all()
            print("✅  Database tables ensured.")
        except Exception as db_err:
            print("⚠️  WARNING: Could not connect to MySQL database.")
            print(f"   Error: {db_err}")
            print()
            print("   To fix this, ensure MySQL is running and your .env has correct credentials:")
            print("     DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD")
            print()
            print("   Then run:  mysql -u root -p < setup_db.sql")
            print("   API will still start but DB operations will fail until MySQL is available.")
            print()

    host = os.getenv("FLASK_HOST", "0.0.0.0")
    port = int(os.getenv("FLASK_PORT", 5000))
    debug = config_name != "production"

    print(f"🚀  NeuroScan API running on http://{host}:{port}")
    app.run(host=host, port=port, debug=debug)
