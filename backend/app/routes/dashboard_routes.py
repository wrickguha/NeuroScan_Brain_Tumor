"""
Dashboard Routes — /api/dashboard
"""

import logging
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

from app.extensions import db
from app.models.scan import MRIScan
from app.models.report import Report

logger = logging.getLogger(__name__)
dashboard_bp = Blueprint("dashboard", __name__)


def _success(data: dict, message: str = "Success", status: int = 200):
    return jsonify({"success": True, "message": message, "data": data}), status


def _error(message: str, status: int = 400):
    return jsonify({"success": False, "message": message}), status


# ── GET /api/dashboard ─────────────────────────────────────────────────────
@dashboard_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def get_dashboard():
    """
    Return an aggregated summary for the patient dashboard.

    Response:
        {
            "total_scans": 18,
            "last_prediction": "Glioma",
            "reports_generated": 15,
            "recent_scans": [...],
            "prediction_breakdown": {
                "Glioma": 5,
                "Meningioma": 3,
                "Pituitary": 4,
                "No Tumor": 6
            }
        }
    """
    user_id = int(get_jwt_identity())

    # Total scan count
    total_scans = MRIScan.query.filter_by(user_id=user_id).count()

    # Most recent scan
    latest_scan = (
        MRIScan.query.filter_by(user_id=user_id)
        .order_by(MRIScan.created_at.desc())
        .first()
    )
    last_prediction = latest_scan.prediction if latest_scan else None

    # Reports generated count (join scans → reports for this user)
    reports_count = (
        db.session.query(func.count(Report.id))
        .join(MRIScan, Report.scan_id == MRIScan.id)
        .filter(MRIScan.user_id == user_id)
        .scalar()
        or 0
    )

    # Recent scans (last 5)
    recent_scans = (
        MRIScan.query.filter_by(user_id=user_id)
        .order_by(MRIScan.created_at.desc())
        .limit(5)
        .all()
    )

    # Prediction breakdown
    breakdown_rows = (
        db.session.query(MRIScan.prediction, func.count(MRIScan.id))
        .filter(MRIScan.user_id == user_id)
        .group_by(MRIScan.prediction)
        .all()
    )
    prediction_breakdown = {row[0]: row[1] for row in breakdown_rows}

    return _success(
        {
            "total_scans": total_scans,
            "last_prediction": last_prediction,
            "reports_generated": reports_count,
            "recent_scans": [s.to_dict() for s in recent_scans],
            "prediction_breakdown": prediction_breakdown,
        },
        "Dashboard data retrieved.",
    )
