"""
Prediction Routes — /api/predict
"""

import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.prediction_service import predict_from_bytes
from app.utils.validators import validate_image_file

logger = logging.getLogger(__name__)
prediction_bp = Blueprint("prediction", __name__)


def _success(data: dict, message: str = "Success", status: int = 200):
    return jsonify({"success": True, "message": message, "data": data}), status


def _error(message: str, status: int = 400):
    return jsonify({"success": False, "message": message}), status


# ── POST /api/predict ──────────────────────────────────────────────────────
@prediction_bp.route("/predict", methods=["POST"])
@jwt_required()
def predict():
    """
    Upload an MRI image and return the brain tumor prediction.

    Request:
        multipart/form-data with field 'image'

    Response:
        {
            "prediction": "Pituitary",
            "confidence": 96.8,
            "scan_id": 12
        }
    """
    user_id = int(get_jwt_identity())

    # Validate file presence
    if "image" not in request.files:
        return _error("No image field in the request. Please upload an MRI image.", 400)

    file = request.files["image"]
    validation_error = validate_image_file(file)
    if validation_error:
        return _error(validation_error, 422)

    # Read patient details from form
    patient_name = request.form.get("patientName")
    patient_age_str = request.form.get("patientAge")
    patient_age = None
    if patient_age_str:
        try:
            patient_age = int(patient_age_str)
        except ValueError:
            pass
    patient_gender = request.form.get("patientGender")

    # Read file bytes once (avoid multiple reads)
    image_bytes = file.read()

    try:
        result = predict_from_bytes(
            image_bytes,
            user_id,
            patient_name=patient_name,
            patient_age=patient_age,
            patient_gender=patient_gender,
        )
    except ValueError as exc:
        logger.warning("Prediction validation error: %s", exc)
        return _error(str(exc), 422)
    except FileNotFoundError as exc:
        logger.error("Model file missing: %s", exc)
        return _error(str(exc), 503)
    except RuntimeError as exc:
        logger.error("Prediction runtime error: %s", exc)
        return _error("Prediction failed. Please try again.", 500)

    return _success(result, "Prediction completed successfully.")
