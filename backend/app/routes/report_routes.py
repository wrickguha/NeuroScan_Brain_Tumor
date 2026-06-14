"""
Report Routes — /api/report/<scan_id>
"""

import logging
import os
from flask import Blueprint, jsonify, send_file, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.models.scan import MRIScan
from app.services.report_service import generate_report

logger = logging.getLogger(__name__)
report_bp = Blueprint("report", __name__)


def _error(message: str, status: int = 400):
    return jsonify({"success": False, "message": message}), status


# ── GET /api/report/<scan_id> ──────────────────────────────────────────────
@report_bp.route("/report/<int:scan_id>", methods=["GET"])
@jwt_required()
def download_report(scan_id: int):
    """
    Generate (or retrieve cached) a PDF report for a scan and return it
    as a downloadable file.
    """
    user_id = int(get_jwt_identity())

    # Verify the scan belongs to the authenticated user
    scan = MRIScan.query.filter_by(id=scan_id, user_id=user_id).first()
    if not scan:
        return _error("Scan not found.", 404)

    try:
        pdf_path = generate_report(scan_id)
    except ValueError as exc:
        return _error(str(exc), 404)
    except RuntimeError as exc:
        logger.error("Report generation error: %s", exc)
        return _error("Failed to generate report. Please try again.", 500)

    if not os.path.exists(pdf_path):
        return _error("Generated report file not found on server.", 500)

    logger.info("Sending report PDF for scan_id=%d to user_id=%d", scan_id, user_id)

    return send_file(
        pdf_path,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=f"NeuroScan_Report_Scan_{scan_id}.pdf",
    )
