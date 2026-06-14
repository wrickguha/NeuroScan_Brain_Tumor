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
        db.create_all()
        print("✅  Database tables ensured.")

    host = os.getenv("FLASK_HOST", "0.0.0.0")
    port = int(os.getenv("FLASK_PORT", 5000))
    debug = config_name != "production"

    print(f"🚀  NeuroScan API running on http://{host}:{port}")
    app.run(host=host, port=port, debug=debug)
