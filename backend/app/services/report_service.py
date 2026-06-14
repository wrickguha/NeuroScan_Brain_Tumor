"""
Report Service — generates professional PDF reports using ReportLab.

Each report includes:
  • NeuroScan header with branding
  • Patient information section
  • MRI scan image
  • Prediction result with confidence score
  • Disclaimer footer
"""

import logging
import os
import uuid
from datetime import datetime
from pathlib import Path

from flask import current_app
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, cm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Image as RLImage,
    Table,
    TableStyle,
    HRFlowable,
)
from reportlab.lib.utils import ImageReader

from app.extensions import db
from app.models.scan import MRIScan
from app.models.report import Report
from app.models.user import User

logger = logging.getLogger(__name__)

# ── Color Palette ──────────────────────────────────────────────────────────
PRIMARY = colors.HexColor("#1A2B6D")       # Deep navy
ACCENT = colors.HexColor("#3B82F6")        # Bright blue
DANGER = colors.HexColor("#EF4444")        # Red (Tumor detected)
SUCCESS = colors.HexColor("#10B981")       # Green (No Tumor)
WARNING = colors.HexColor("#F59E0B")       # Amber
LIGHT_BG = colors.HexColor("#F0F4FF")     # Light blue background
TEXT_DARK = colors.HexColor("#1E293B")
TEXT_MUTED = colors.HexColor("#64748B")

# Confidence-to-color map
CONFIDENCE_COLORS = {
    "high": SUCCESS,      # ≥ 80%
    "medium": WARNING,    # 50–80%
    "low": DANGER,        # < 50%
}


def _confidence_color(confidence: float) -> colors.HexColor:
    if confidence >= 80:
        return CONFIDENCE_COLORS["high"]
    elif confidence >= 50:
        return CONFIDENCE_COLORS["medium"]
    return CONFIDENCE_COLORS["low"]


def _prediction_color(prediction: str) -> colors.HexColor:
    return SUCCESS if prediction.lower() == "no tumor" else DANGER


def generate_report(scan_id: int) -> str:
    """
    Generate a PDF report for a given scan ID.

    Args:
        scan_id: Primary key of the MRIScan record.

    Returns:
        Absolute path to the generated PDF file.

    Raises:
        ValueError: If the scan or user is not found.
        RuntimeError: If PDF generation fails.
    """
    # ── Fetch records ──────────────────────────────────────────────────────
    scan: MRIScan = db.session.get(MRIScan, scan_id)
    if not scan:
        raise ValueError(f"Scan with id={scan_id} not found.")

    user: User = db.session.get(User, scan.user_id)
    if not user:
        raise ValueError(f"User with id={scan.user_id} not found.")

    # ── Check if report already exists ────────────────────────────────────
    if scan.report and os.path.exists(
        os.path.join(os.path.abspath(os.path.join(current_app.config["REPORT_FOLDER"], "..")), scan.report.report_path)
    ):
        logger.info("Returning existing report for scan_id=%d", scan_id)
        return os.path.join(
            os.path.abspath(os.path.join(current_app.config["REPORT_FOLDER"], "..")),
            scan.report.report_path,
        )

    # ── Prepare paths ──────────────────────────────────────────────────────
    report_folder = current_app.config["REPORT_FOLDER"]
    base_dir = os.path.abspath(os.path.join(report_folder, ".."))
    pdf_filename = f"report_{scan_id}_{uuid.uuid4().hex[:8]}.pdf"
    pdf_path = os.path.join(report_folder, pdf_filename)
    relative_report_path = os.path.join("reports", pdf_filename)

    # Resolve image path
    image_abs_path = os.path.join(base_dir, scan.image_path)

    # ── Build PDF ──────────────────────────────────────────────────────────
    try:
        doc = SimpleDocTemplate(
            pdf_path,
            pagesize=A4,
            rightMargin=2 * cm,
            leftMargin=2 * cm,
            topMargin=2 * cm,
            bottomMargin=2 * cm,
            title=f"NeuroScan Report — {user.name}",
            author="NeuroScan AI System",
        )

        styles = getSampleStyleSheet()
        story = _build_story(styles, scan, user, image_abs_path)
        doc.build(story)
        logger.info("PDF generated at: %s", pdf_path)

    except Exception as exc:
        logger.error("PDF generation failed: %s", exc)
        raise RuntimeError(f"PDF generation failed: {exc}") from exc

    # ── Persist report record ──────────────────────────────────────────────
    if scan.report:
        scan.report.report_path = relative_report_path
        scan.report.created_at = datetime.utcnow()
    else:
        report = Report(scan_id=scan_id, report_path=relative_report_path)
        db.session.add(report)

    db.session.commit()

    return pdf_path


def _build_story(styles, scan: MRIScan, user: User, image_path: str) -> list:
    """Assemble the PDF flowable story."""

    story = []

    # ── Custom styles ──────────────────────────────────────────────────────
    title_style = ParagraphStyle(
        "TitleStyle",
        parent=styles["Title"],
        fontSize=26,
        textColor=PRIMARY,
        spaceAfter=4,
        fontName="Helvetica-Bold",
        alignment=TA_CENTER,
    )
    subtitle_style = ParagraphStyle(
        "SubtitleStyle",
        fontSize=11,
        textColor=TEXT_MUTED,
        spaceAfter=2,
        fontName="Helvetica",
        alignment=TA_CENTER,
    )
    section_header_style = ParagraphStyle(
        "SectionHeader",
        fontSize=13,
        textColor=PRIMARY,
        spaceBefore=12,
        spaceAfter=6,
        fontName="Helvetica-Bold",
    )
    body_style = ParagraphStyle(
        "Body",
        fontSize=10,
        textColor=TEXT_DARK,
        spaceAfter=4,
        fontName="Helvetica",
        leading=16,
    )
    muted_style = ParagraphStyle(
        "Muted",
        fontSize=9,
        textColor=TEXT_MUTED,
        spaceAfter=4,
        fontName="Helvetica",
        alignment=TA_CENTER,
    )
    prediction_style = ParagraphStyle(
        "PredictionStyle",
        fontSize=20,
        fontName="Helvetica-Bold",
        textColor=_prediction_color(scan.prediction),
        alignment=TA_CENTER,
        spaceBefore=6,
        spaceAfter=6,
    )

    # ── Header ─────────────────────────────────────────────────────────────
    story.append(Paragraph("🧠 NeuroScan", title_style))
    story.append(Paragraph("AI-Powered Brain Tumor Detection System", subtitle_style))
    story.append(Spacer(1, 4 * mm))
    story.append(HRFlowable(width="100%", thickness=2, color=PRIMARY))
    story.append(Spacer(1, 6 * mm))

    # ── Report metadata ────────────────────────────────────────────────────
    report_date = datetime.utcnow().strftime("%B %d, %Y  •  %H:%M UTC")
    report_id = f"NSR-{scan.id:06d}"
    meta_data = [
        ["Report ID:", report_id, "Generated:", report_date],
    ]
    meta_table = Table(meta_data, colWidths=[3 * cm, 7 * cm, 3 * cm, 6 * cm])
    meta_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTNAME", (0, 0), (0, 0), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("TEXTCOLOR", (0, 0), (-1, -1), TEXT_DARK),
                ("TEXTCOLOR", (1, 0), (1, 0), ACCENT),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 6 * mm))

    # ── Patient Information ────────────────────────────────────────────────
    story.append(Paragraph("Patient Information", section_header_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=LIGHT_BG))
    story.append(Spacer(1, 3 * mm))

    scan_date = scan.created_at.strftime("%B %d, %Y at %H:%M UTC")
    patient_data = [
        ["Patient Name:", scan.patient_name or "Anonymous"],
        ["Age / Gender:", f"{scan.patient_age or '—'} yrs / {scan.patient_gender or '—'}"],
        ["Referral Doctor:", user.name],
        ["Clinic Site:", getattr(user, "institution", "Metro General Hospital") or "Metro General Hospital"],
        ["Scan Date:", scan_date],
        ["Scan ID:", f"#{scan.id}"],
    ]
    patient_table = Table(patient_data, colWidths=[5 * cm, 13 * cm])
    patient_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("TEXTCOLOR", (0, 0), (0, -1), TEXT_MUTED),
                ("TEXTCOLOR", (1, 0), (1, -1), TEXT_DARK),
                ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, LIGHT_BG]),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(patient_table)
    story.append(Spacer(1, 8 * mm))

    # ── MRI Image ─────────────────────────────────────────────────────────
    story.append(Paragraph("MRI Scan Image", section_header_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=LIGHT_BG))
    story.append(Spacer(1, 3 * mm))

    if os.path.exists(image_path):
        img = RLImage(image_path, width=8 * cm, height=8 * cm, kind="proportional")
        # Center the image using a 1-column table
        img_table = Table([[img]], colWidths=[17 * cm])
        img_table.setStyle(
            TableStyle(
                [
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#E2E8F0")),
                    ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
                    ("TOPPADDING", (0, 0), (-1, -1), 10),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ]
            )
        )
        story.append(img_table)
    else:
        story.append(Paragraph("⚠️ MRI image file not found.", body_style))

    story.append(Spacer(1, 8 * mm))

    # ── Prediction Result ──────────────────────────────────────────────────
    story.append(Paragraph("Diagnosis Result", section_header_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=LIGHT_BG))
    story.append(Spacer(1, 4 * mm))

    story.append(Paragraph(f"Predicted Condition: {scan.prediction}", prediction_style))

    conf_color = _confidence_color(scan.confidence)
    conf_text = (
        f'<font color="#{conf_color.hexval()[2:]}"><b>{scan.confidence:.2f}%</b></font>'
    )
    story.append(
        Paragraph(
            f"Confidence Score: {conf_text}",
            ParagraphStyle(
                "ConfStyle",
                fontSize=12,
                fontName="Helvetica",
                textColor=TEXT_DARK,
                alignment=TA_CENTER,
                spaceAfter=6,
            ),
        )
    )

    # Confidence bar (visual)
    bar_width = 14 * cm
    filled = bar_width * (scan.confidence / 100.0)
    bar_data = [["", ""]]
    bar_table = Table(bar_data, colWidths=[filled, bar_width - filled], rowHeights=[10])
    bar_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, 0), conf_color),
                ("BACKGROUND", (1, 0), (1, 0), colors.HexColor("#E2E8F0")),
                ("ROUNDEDCORNERS", [5, 5, 5, 5]),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    outer = Table([[bar_table]], colWidths=[17 * cm])
    outer.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER")]))
    story.append(outer)
    story.append(Spacer(1, 8 * mm))

    # ── Clinical Note ──────────────────────────────────────────────────────
    story.append(Paragraph("Clinical Notes", section_header_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=LIGHT_BG))
    story.append(Spacer(1, 3 * mm))

    notes = _get_clinical_note(scan.prediction)
    story.append(Paragraph(notes, body_style))
    story.append(Spacer(1, 10 * mm))

    # ── Disclaimer ────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#E2E8F0")))
    story.append(Spacer(1, 4 * mm))
    disclaimer = (
        "<b>⚠️ Disclaimer:</b> This report is generated by an AI model and is intended for "
        "informational purposes only. It should NOT be used as a substitute for professional "
        "medical diagnosis, advice, or treatment. Always consult a qualified medical professional "
        "for clinical decisions."
    )
    story.append(Paragraph(disclaimer, muted_style))
    story.append(Spacer(1, 2 * mm))
    story.append(
        Paragraph(
            f"Generated by NeuroScan AI System • {datetime.utcnow().strftime('%Y')}",
            muted_style,
        )
    )

    return story


def _get_clinical_note(prediction: str) -> str:
    """Return a clinical note based on the predicted tumor type."""
    notes = {
        "Glioma": (
            "Glioma is a type of tumor that occurs in the brain and spinal cord. "
            "Gliomas begin in the gluey supportive cells (glial cells) that surround nerve cells. "
            "The AI model has detected characteristics consistent with Glioma. "
            "Immediate consultation with a neuro-oncologist is strongly recommended. "
            "Further imaging (MRI with contrast) and biopsy may be required for definitive diagnosis."
        ),
        "Meningioma": (
            "Meningioma is a tumor that arises from the meninges — the membranes that surround the "
            "brain and spinal cord. Most meningiomas are noncancerous (benign), although in some "
            "cases they may be malignant. The AI has identified features consistent with Meningioma. "
            "A neurosurgical consultation is recommended to assess treatment options."
        ),
        "Pituitary": (
            "Pituitary tumors are abnormal growths that develop in the pituitary gland. "
            "Most pituitary tumors are benign (noncancerous) adenomas. The AI has detected "
            "patterns suggestive of a Pituitary tumor. Endocrinological evaluation and further "
            "MRI workup with a pituitary specialist are advised."
        ),
        "No Tumor": (
            "The AI model did not detect significant features indicative of a brain tumor in "
            "this MRI scan. However, a normal AI result does not entirely rule out pathology. "
            "Regular follow-up and clinical correlation with a radiologist are recommended."
        ),
    }
    return notes.get(prediction, "No clinical notes available for this prediction.")
