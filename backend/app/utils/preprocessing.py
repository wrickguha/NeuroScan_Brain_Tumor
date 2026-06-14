"""
Image preprocessing pipeline.

All preprocessing steps must match the exact pipeline used during model training:
  1. Read the image (via OpenCV or PIL)
  2. Resize to (224, 224)
  3. Convert BGR → RGB (OpenCV loads as BGR)
  4. Normalize pixel values to [0, 1] by dividing by 255.0
  5. Expand dims to create a batch of 1
"""

import logging
import numpy as np
import cv2
from PIL import Image
import io

logger = logging.getLogger(__name__)

TARGET_SIZE = (128, 128)
TUMOR_CLASSES = ["Pituitary", "Glioma", "No Tumor", "Meningioma"]


def preprocess_image_bytes(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess raw image bytes into a model-ready numpy array.

    Args:
        image_bytes: Raw bytes of the uploaded image file.

    Returns:
        numpy.ndarray of shape (1, 224, 224, 3) with values in [0.0, 1.0].

    Raises:
        ValueError: If the image cannot be decoded.
    """
    try:
        # Decode bytes → numpy array via OpenCV
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("OpenCV could not decode the image. The file may be corrupt.")

        # BGR → RGB (OpenCV loads BGR by default)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # Resize to model's expected input
        img = cv2.resize(img, TARGET_SIZE, interpolation=cv2.INTER_AREA)

        # Normalize: [0, 255] → [0.0, 1.0]
        img = img.astype(np.float32) / 255.0

        # Add batch dimension: (224, 224, 3) → (1, 224, 224, 3)
        img = np.expand_dims(img, axis=0)

        logger.debug("Image preprocessed successfully. Shape: %s", img.shape)
        return img

    except Exception as exc:
        logger.error("Image preprocessing failed: %s", exc)
        raise ValueError(f"Image preprocessing failed: {exc}") from exc


def preprocess_image_path(image_path: str) -> np.ndarray:
    """
    Preprocess an image from a file path.

    Args:
        image_path: Absolute path to the image file.

    Returns:
        numpy.ndarray of shape (1, 224, 224, 3) with values in [0.0, 1.0].
    """
    with open(image_path, "rb") as f:
        return preprocess_image_bytes(f.read())


def decode_prediction(predictions: np.ndarray) -> tuple[str, float]:
    """
    Decode raw model output to human-readable label and confidence.

    Args:
        predictions: Raw softmax output from the model, shape (1, num_classes).

    Returns:
        Tuple of (class_label: str, confidence: float) where confidence is
        a percentage value (0–100).
    """
    class_index = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][class_index]) * 100.0
    label = TUMOR_CLASSES[class_index]
    return label, round(confidence, 2)
