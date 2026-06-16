"""
Prediction Service — Singleton model loader & inference engine.

The Keras model is loaded ONCE at startup via get_model() and reused
for every subsequent prediction request (singleton pattern).
"""

import logging
import os
import uuid
from pathlib import Path

import numpy as np
from flask import current_app

from app.utils.preprocessing import preprocess_image_bytes, decode_prediction
from app.extensions import db
from app.models.scan import MRIScan

logger = logging.getLogger(__name__)

# ── Module-level singleton ─────────────────────────────────────────────────
_model = None


def get_model():
    """
    Return the loaded Keras model (singleton).
    Loads from disk on first call, returns the cached instance thereafter.
    """
    global _model
    if _model is None:
        model_path = current_app.config["MODEL_PATH"]
        if not os.path.exists(model_path):
            raise FileNotFoundError(
                f"Model file not found at '{model_path}'. "
                "Please ensure model/model.keras is present in the backend directory."
            )
        logger.info("Loading Keras model from: %s", model_path)
        # Import Keras lazily to speed up startup if model not yet needed.
        # Model was saved with Keras 3.13.2 — requires matching Keras 3.13+ to load.
        import keras  # type: ignore
        _model = keras.models.load_model(model_path)
        logger.info("Model loaded successfully. Input shape: %s", _model.input_shape)
    return _model


def predict_from_bytes(
    image_bytes: bytes,
    user_id: int,
    patient_name: str = None,
    patient_age: int = None,
    patient_gender: str = None,
) -> dict:
    """
    Run inference on raw image bytes and persist the scan record.

    Args:
        image_bytes:    Raw bytes of the uploaded image.
        user_id:        ID of the authenticated user making the request.
        patient_name:   Optional patient name.
        patient_age:    Optional patient age.
        patient_gender: Optional patient gender.

    Returns:
        dict with keys: prediction, confidence, scan_id.

    Raises:
        ValueError: If preprocessing fails.
        RuntimeError: If model inference fails.
    """
    # 1. Preprocess
    img_array = preprocess_image_bytes(image_bytes)

    # 2. Inference
    try:
        model = get_model()
        raw_predictions = model.predict(img_array, verbose=0)
        logger.debug("Raw predictions: %s", raw_predictions)
    except Exception as exc:
        logger.error("Model inference failed: %s", exc)
        raise RuntimeError(f"Model inference failed: {exc}") from exc

    # 3. Decode
    label, confidence = decode_prediction(raw_predictions)
    logger.info("Prediction → %s (%.2f%%)", label, confidence)

    # 4. Save image to disk
    upload_folder = current_app.config["UPLOAD_FOLDER"]
    filename = f"{uuid.uuid4().hex}.png"
    image_path = os.path.join(upload_folder, filename)

    # Save raw bytes as-is (already a valid image)
    with open(image_path, "wb") as f:
        f.write(image_bytes)

    # Store a relative path for portability
    relative_path = os.path.join("uploads", filename)

    # 5. Persist to DB
    scan = MRIScan(
        user_id=user_id,
        image_path=relative_path,
        prediction=label,
        confidence=confidence,
        patient_name=patient_name,
        patient_age=patient_age,
        patient_gender=patient_gender,
    )
    db.session.add(scan)
    db.session.commit()

    logger.info("Scan saved — id=%d user=%d prediction=%s", scan.id, user_id, label)

    return {
        "prediction": label,
        "confidence": confidence,
        "scan_id": scan.id,
    }
