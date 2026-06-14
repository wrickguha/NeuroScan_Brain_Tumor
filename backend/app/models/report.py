"""
Report model — stores the generated PDF report metadata for each scan.
"""

from datetime import datetime
from app.extensions import db


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    scan_id = db.Column(
        db.Integer,
        db.ForeignKey("mri_scans.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    report_path = db.Column(db.String(500), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "scan_id": self.scan_id,
            "report_path": self.report_path,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self) -> str:
        return f"<Report id={self.id} scan_id={self.scan_id}>"
