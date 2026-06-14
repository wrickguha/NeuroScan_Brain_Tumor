"""
History Routes — /api/history
"""

import logging
import os
from flask import Blueprint, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.scan import MRIScan

logger = logging.getLogger(__name__)
history_bp = Blueprint("history", __name__)


def _success(data, message: str = "Success", status: int = 200):
    return jsonify({"success": True, "message": message, "data": data}), status


def _error(message: str, status: int = 400):
    return jsonify({"success": False, "message": message}), status


# ── GET /api/history ───────────────────────────────────────────────────────
@history_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    """Return all MRI scan history for the authenticated user."""
    user_id = int(get_jwt_identity())

    scans = (
        MRIScan.query.filter_by(user_id=user_id)
        .order_by(MRIScan.created_at.desc())
        .all()
    )

    return _success(
        {
            "scans": [s.to_dict() for s in scans],
            "total": len(scans),
        },
        "Scan history retrieved.",
    )


# ── GET /api/history/<id> ──────────────────────────────────────────────────
@history_bp.route("/history/<int:scan_id>", methods=["GET"])
@jwt_required()
def get_scan(scan_id: int):
    """Return details of a single MRI scan."""
    user_id = int(get_jwt_identity())

    scan = MRIScan.query.filter_by(id=scan_id, user_id=user_id).first()
    if not scan:
        return _error("Scan not found.", 404)

    return _success({"scan": scan.to_dict()}, "Scan retrieved.")


# ── DELETE /api/history/<id> ───────────────────────────────────────────────
@history_bp.route("/history/<int:scan_id>", methods=["DELETE"])
@jwt_required()
def delete_scan(scan_id: int):
    """Delete an MRI scan and its associated image/report files."""
    user_id = int(get_jwt_identity())

    scan = MRIScan.query.filter_by(id=scan_id, user_id=user_id).first()
    if not scan:
        return _error("Scan not found.", 404)

    base_dir = os.path.abspath(os.path.join(current_app.config["UPLOAD_FOLDER"], ".."))

    # Delete associated image file
    image_abs = os.path.join(base_dir, scan.image_path)
    if os.path.exists(image_abs):
        try:
            os.remove(image_abs)
            logger.info("Deleted image file: %s", image_abs)
        except OSError as exc:
            logger.warning("Could not delete image file: %s", exc)

    # Delete associated report file if exists
    if scan.report:
        report_abs = os.path.join(base_dir, scan.report.report_path)
        if os.path.exists(report_abs):
            try:
                os.remove(report_abs)
                logger.info("Deleted report file: %s", report_abs)
            except OSError as exc:
                logger.warning("Could not delete report file: %s", exc)

    try:
        db.session.delete(scan)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        logger.error("Delete scan DB error: %s", exc)
        return _error("Could not delete scan. Please try again.", 500)

    logger.info("Scan deleted: id=%d user_id=%d", scan_id, user_id)
    return _success({}, "Scan deleted successfully.")


# ── GET /api/compare/<scan1>/<scan2> ──────────────────────────────────────
@history_bp.route("/compare/<int:scan1_id>/<int:scan2_id>", methods=["GET"])
@jwt_required()
def compare_scans(scan1_id: int, scan2_id: int):
    """
    Compare two MRI scans side by side.

    Returns previous (scan1) and current (scan2) predictions with the
    confidence difference.
    """
    user_id = int(get_jwt_identity())

    scan1 = MRIScan.query.filter_by(id=scan1_id, user_id=user_id).first()
    if not scan1:
        return _error(f"Scan {scan1_id} not found.", 404)

    scan2 = MRIScan.query.filter_by(id=scan2_id, user_id=user_id).first()
    if not scan2:
        return _error(f"Scan {scan2_id} not found.", 404)

    difference = round(scan2.confidence - scan1.confidence, 2)

    return _success(
        {
            "scan1": scan1.to_dict(),
            "scan2": scan2.to_dict(),
            "previous_prediction": scan1.prediction,
            "current_prediction": scan2.prediction,
            "previous_confidence": round(scan1.confidence, 2),
            "current_confidence": round(scan2.confidence, 2),
            "difference": difference,
            "same_diagnosis": scan1.prediction == scan2.prediction,
        },
        "Comparison complete.",
    )
