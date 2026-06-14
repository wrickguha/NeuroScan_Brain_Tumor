"""
Request validators — centralised input validation helpers.
"""

import re
import logging
from flask import current_app
from werkzeug.datastructures import FileStorage

logger = logging.getLogger(__name__)

# Minimum password length
MIN_PASSWORD_LENGTH = 8
EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def validate_email(email: str) -> str | None:
    """
    Validate email format.

    Returns:
        None if valid, or an error message string if invalid.
    """
    if not email or not isinstance(email, str):
        return "Email is required."
    if not EMAIL_REGEX.match(email.strip()):
        return "Invalid email format."
    return None


def validate_password(password: str) -> str | None:
    """
    Validate password strength.

    Returns:
        None if valid, or an error message string if invalid.
    """
    if not password or not isinstance(password, str):
        return "Password is required."
    if len(password) < MIN_PASSWORD_LENGTH:
        return f"Password must be at least {MIN_PASSWORD_LENGTH} characters long."
    return None


def validate_name(name: str) -> str | None:
    """
    Validate user name.

    Returns:
        None if valid, or an error message string if invalid.
    """
    if not name or not isinstance(name, str) or not name.strip():
        return "Name is required."
    if len(name.strip()) < 2:
        return "Name must be at least 2 characters long."
    if len(name.strip()) > 120:
        return "Name must be at most 120 characters long."
    return None


def validate_image_file(file: FileStorage) -> str | None:
    """
    Validate an uploaded image file for type and size.

    Args:
        file: A Werkzeug FileStorage object from request.files.

    Returns:
        None if valid, or an error message string if invalid.
    """
    if file is None or file.filename == "":
        return "No image file provided."

    allowed_extensions: set = current_app.config.get("ALLOWED_EXTENSIONS", {"jpg", "jpeg", "png"})
    max_size: int = current_app.config.get("MAX_CONTENT_LENGTH", 10 * 1024 * 1024)

    # Extension check
    filename = file.filename.lower()
    ext = filename.rsplit(".", 1)[-1] if "." in filename else ""
    if ext not in allowed_extensions:
        return f"Unsupported file type '.{ext}'. Allowed: {', '.join(allowed_extensions)}."

    # Content-type check (secondary guard)
    allowed_mimetypes = {"image/jpeg", "image/jpg", "image/png"}
    if file.mimetype and file.mimetype.lower() not in allowed_mimetypes:
        return f"Invalid MIME type '{file.mimetype}'. Only JPEG and PNG images are accepted."

    # Size check — read and seek back
    file.stream.seek(0, 2)  # seek to end
    size = file.stream.tell()
    file.stream.seek(0)     # reset to beginning

    if size > max_size:
        mb = max_size / (1024 * 1024)
        return f"File size exceeds the maximum allowed size of {mb:.0f} MB."

    return None


def validate_registration_data(data: dict) -> list[str]:
    """
    Validate all fields for user registration.

    Returns:
        A list of error messages (empty if all valid).
    """
    errors: list[str] = []

    name_err = validate_name(data.get("name", ""))
    if name_err:
        errors.append(name_err)

    email_err = validate_email(data.get("email", ""))
    if email_err:
        errors.append(email_err)

    password_err = validate_password(data.get("password", ""))
    if password_err:
        errors.append(password_err)

    return errors


def validate_login_data(data: dict) -> list[str]:
    """
    Validate login request fields.

    Returns:
        A list of error messages (empty if all valid).
    """
    errors: list[str] = []

    email_err = validate_email(data.get("email", ""))
    if email_err:
        errors.append(email_err)

    if not data.get("password"):
        errors.append("Password is required.")

    return errors
