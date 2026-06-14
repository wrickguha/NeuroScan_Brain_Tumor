"""
Chat Service — pluggable AI chat assistant.

Architecture designed so that the provider (Gemini, OpenAI, Mock) can be
swapped without touching the route layer. Configure via CHAT_PROVIDER env var.

Supported providers:
  - "gemini"  → Google Gemini API (google-generativeai)
  - "openai"  → OpenAI ChatCompletion API (openai)
  - "mock"    → Simple rule-based fallback (no external API required)
"""

import logging
from flask import current_app
from app.extensions import db
from app.models.scan import ChatHistory

logger = logging.getLogger(__name__)

# ── Brain tumor knowledge base for mock responses ──────────────────────────
KNOWLEDGE_BASE = {
    "glioma": (
        "A glioma is a type of tumor that starts in the glial cells of the brain or spine. "
        "Gliomas account for about 33% of all brain tumors. They are classified by grade (I–IV) "
        "based on how aggressive the cells look under a microscope. High-grade gliomas (Grade III–IV) "
        "are malignant and grow rapidly, while low-grade gliomas grow more slowly. "
        "Treatment options include surgery, radiation, and chemotherapy."
    ),
    "meningioma": (
        "A meningioma is a tumor that arises from the meninges, the three layers of membranes "
        "that protect the brain and spinal cord. Most meningiomas (about 85%) are benign (non-cancerous). "
        "They are the most common type of primary brain tumor. Treatment depends on the size, location, "
        "and growth rate — options include observation, surgery, and radiation therapy."
    ),
    "pituitary": (
        "Pituitary tumors are abnormal growths in the pituitary gland, a small gland at the base of "
        "the brain that controls many body hormones. Most pituitary tumors are benign adenomas. "
        "They can cause hormonal imbalances and vision problems. Treatment includes medication, "
        "surgery (transsphenoidal), and radiation therapy."
    ),
    "brain tumor": (
        "A brain tumor is a mass or growth of abnormal cells in the brain. Brain tumors are classified "
        "as primary (originating in the brain) or secondary (metastasized from another organ). "
        "Primary tumors include gliomas, meningiomas, pituitary adenomas, and others. Symptoms may include "
        "headaches, seizures, vision problems, and personality changes. Treatment varies by type and stage."
    ),
    "mri": (
        "Magnetic Resonance Imaging (MRI) is a medical imaging technique that uses a magnetic field "
        "and radio waves to create detailed images of the brain and other organs. MRI is the gold "
        "standard for brain tumor detection and monitoring. It can distinguish between different "
        "tissue types and detect tumors as small as a few millimeters."
    ),
    "biopsy": (
        "A biopsy involves removing a small tissue sample from the tumor for laboratory analysis. "
        "It is the definitive method to determine tumor type and grade. For brain tumors, biopsies "
        "are performed surgically (open biopsy) or via stereotactic needle biopsy with CT/MRI guidance."
    ),
    "confidence": (
        "In the context of our AI model, confidence score represents how certain the model is about "
        "its prediction. A score above 90% indicates high confidence, 70–90% moderate confidence, "
        "and below 70% low confidence. Always follow up with a medical professional regardless of "
        "the confidence score."
    ),
    "neuroscan": (
        "NeuroScan is an AI-powered brain tumor detection and classification system. It uses a deep "
        "learning model trained on MRI images to detect and classify brain tumors into four categories: "
        "Glioma, Meningioma, Pituitary tumor, and No Tumor. The system is intended to assist radiologists "
        "and clinicians — it does not replace professional medical diagnosis."
    ),
}

SYSTEM_PROMPT = """You are NeuroScan Assistant, an AI healthcare information assistant specializing 
in brain tumor education and awareness. You help patients and caregivers understand brain tumor types, 
MRI imaging, and the NeuroScan AI system.

Guidelines:
- Provide accurate, empathetic, and clear information about brain tumors
- Always remind users that AI results are not a substitute for professional medical advice
- Focus on the four tumor classes: Glioma, Meningioma, Pituitary, and No Tumor
- Explain medical terms in simple, understandable language
- If asked about treatment decisions, always direct users to consult qualified medical professionals
- Do not diagnose or prescribe treatment; provide only educational information
"""


# ── Provider implementations ───────────────────────────────────────────────

def _chat_gemini(message: str) -> str:
    """Send message to Google Gemini API."""
    api_key = current_app.config.get("GEMINI_API_KEY", "")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")

    try:
        import google.generativeai as genai  # type: ignore
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            system_instruction=SYSTEM_PROMPT,
        )
        response = model.generate_content(message)
        return response.text.strip()
    except ImportError:
        raise ImportError("google-generativeai package is not installed. Run: pip install google-generativeai")
    except Exception as exc:
        logger.error("Gemini API error: %s", exc)
        raise RuntimeError(f"Gemini API call failed: {exc}") from exc


def _chat_openai(message: str) -> str:
    """Send message to OpenAI ChatCompletion API."""
    api_key = current_app.config.get("OPENAI_API_KEY", "")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not set in environment variables.")

    try:
        from openai import OpenAI  # type: ignore
        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": message},
            ],
            max_tokens=512,
            temperature=0.7,
        )
        return response.choices[0].message.content.strip()
    except ImportError:
        raise ImportError("openai package is not installed. Run: pip install openai")
    except Exception as exc:
        logger.error("OpenAI API error: %s", exc)
        raise RuntimeError(f"OpenAI API call failed: {exc}") from exc


def _chat_mock(message: str) -> str:
    """
    Simple keyword-based fallback when no API key is configured.
    Returns informative responses from the knowledge base.
    """
    msg_lower = message.lower()

    for keyword, response in KNOWLEDGE_BASE.items():
        if keyword in msg_lower:
            return response

    # Generic response
    return (
        "Thank you for your question. I'm the NeuroScan AI Assistant, specializing in brain tumor "
        "education. I can answer questions about Glioma, Meningioma, Pituitary tumors, MRI imaging, "
        "the NeuroScan system, and general brain tumor information. Please note that I provide "
        "educational information only and cannot replace professional medical advice. "
        "Could you please rephrase your question or ask about a specific topic?"
    )


# ── Public API ─────────────────────────────────────────────────────────────

def chat(message: str, user_id: int) -> dict:
    """
    Process a chat message and return the AI response.

    Args:
        message:  The user's input message.
        user_id:  Authenticated user ID (for history logging).

    Returns:
        dict with keys: response, provider.
    """
    if not message or not message.strip():
        raise ValueError("Message cannot be empty.")

    message = message.strip()
    provider = current_app.config.get("CHAT_PROVIDER", "mock").lower()

    logger.info("Chat request from user=%d via provider=%s", user_id, provider)

    try:
        if provider == "gemini":
            response_text = _chat_gemini(message)
        elif provider == "openai":
            response_text = _chat_openai(message)
        else:
            response_text = _chat_mock(message)
    except (ImportError, ValueError, RuntimeError) as exc:
        logger.warning("Provider '%s' failed (%s). Falling back to mock.", provider, exc)
        response_text = _chat_mock(message)

    # Persist to DB
    entry = ChatHistory(user_id=user_id, message=message, response=response_text)
    db.session.add(entry)
    db.session.commit()

    return {
        "response": response_text,
        "provider": provider,
    }


def get_chat_history(user_id: int, limit: int = 50) -> list[dict]:
    """
    Retrieve recent chat history for a user.

    Args:
        user_id: Authenticated user ID.
        limit:   Maximum number of messages to return (default 50).

    Returns:
        List of chat entry dicts in chronological order.
    """
    entries = (
        ChatHistory.query.filter_by(user_id=user_id)
        .order_by(ChatHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return [e.to_dict() for e in reversed(entries)]
