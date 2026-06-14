"""
MRI Scan model — stores each uploaded scan and its prediction result.
Chat History model — stores per-user AI chat messages.
"""

from datetime import datetime
from app.extensions import db


class MRIScan(db.Model):
    __tablename__ = "mri_scans"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    image_path = db.Column(db.String(500), nullable=False)
    prediction = db.Column(db.String(100), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    patient_name = db.Column(db.String(255), nullable=True)
    patient_age = db.Column(db.Integer, nullable=True)
    patient_gender = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    # Relationship to report (one-to-one, optional)
    report = db.relationship("Report", backref="scan", uselist=False, cascade="all, delete-orphan")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "user_id": self.user_id,
            "image_path": self.image_path,
            "prediction": self.prediction,
            "confidence": round(self.confidence, 2),
            "patientName": self.patient_name,
            "patientAge": self.patient_age,
            "patientGender": self.patient_gender,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self) -> str:
        return f"<MRIScan id={self.id} prediction={self.prediction} confidence={self.confidence}>"


class ChatHistory(db.Model):
    __tablename__ = "chat_history"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    message = db.Column(db.Text, nullable=False)
    response = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "user_id": self.user_id,
            "message": self.message,
            "response": self.response,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self) -> str:
        return f"<ChatHistory id={self.id} user_id={self.user_id}>"
