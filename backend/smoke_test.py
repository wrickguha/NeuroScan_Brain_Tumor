"""
Quick smoke test — verifies imports and config load without a running DB.
Run: python smoke_test.py
"""

import sys
import os

print("Python:", sys.version)

# ── 1. Test imports ──────────────────────────────────────────────────────────
try:
    from app import create_app
    from app.config import config_by_name
    print("✅  app imports OK")
except Exception as e:
    print(f"❌  Import error: {e}")
    sys.exit(1)

# ── 2. Create app in test mode ───────────────────────────────────────────────
try:
    app = create_app("testing")
    print("✅  App factory OK (testing config)")
except Exception as e:
    print(f"❌  App factory error: {e}")
    sys.exit(1)

# ── 3. Test config values ────────────────────────────────────────────────────
with app.app_context():
    assert app.config["TESTING"] is True, "TESTING should be True"
    print("✅  Config values OK")

    # ── 4. Test preprocessing import ─────────────────────────────────────────
    try:
        from app.utils.preprocessing import preprocess_image_bytes, decode_prediction, TUMOR_CLASSES
        assert len(TUMOR_CLASSES) == 4, "Should have 4 classes"
        print("✅  Preprocessing module OK. Classes:", TUMOR_CLASSES)
    except Exception as e:
        print(f"❌  Preprocessing error: {e}")

    # ── 5. Test validators ────────────────────────────────────────────────────
    try:
        from app.utils.validators import validate_email, validate_password
        assert validate_email("test@example.com") is None
        assert validate_email("not-an-email") is not None
        assert validate_password("short") is not None
        assert validate_password("longpassword123") is None
        print("✅  Validators OK")
    except Exception as e:
        print(f"❌  Validators error: {e}")

    # ── 6. Test model file exists check ──────────────────────────────────────
    model_path = os.path.join(os.path.abspath("."), "model", "model.keras")
    if os.path.exists(model_path):
        print(f"✅  model.keras found at: {model_path}")
    else:
        print(f"⚠️  model.keras NOT found at: {model_path}")
        print("   → Please copy your model.keras file to backend/model/")

print("\n🎉  Smoke test complete!")
