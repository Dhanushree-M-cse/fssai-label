"""
preprocessor.py — OpenCV-based image preprocessing & bounding box visualization.
"""
import cv2
import numpy as np
import base64
import os
import logging

logger = logging.getLogger(__name__)


def _encode_image(img_array: np.ndarray) -> str:
    """Encode an OpenCV image (BGR or Gray) as base64 JPEG string."""
    success, buffer = cv2.imencode(".jpg", img_array, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    if not success:
        raise RuntimeError("Failed to encode processed image.")
    return base64.b64encode(buffer.tobytes()).decode("utf-8")


def deskew(image: np.ndarray) -> np.ndarray:
    """Attempt rotation correction."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image.copy()
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    coords = np.column_stack(np.where(thresh > 0))
    if len(coords) < 10:
        return image
    angle = cv2.minAreaRect(coords)[-1]
    if angle < -45:
        angle += 90
    (h, w) = image.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0)
    rotated = cv2.warpAffine(image, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return rotated


def preprocess(image_path: str) -> dict:
    """
    Full preprocessing pipeline.
    """
    steps = []
    image = cv2.imread(image_path)
    if image is None:
        raise ValueError(f"Cannot read image at: {image_path}")
    original_b64 = _encode_image(image)
    steps.append("Image loaded successfully.")

    # Max width resize for processing
    max_width = 1800
    h, w = image.shape[:2]
    if w > max_width:
        scale = max_width / w
        new_w, new_h = int(w * scale), int(h * scale)
        image = cv2.resize(image, (new_w, new_h), interpolation=cv2.INTER_AREA)
        steps.append(f"Resized from {w}x{h} to {new_w}x{new_h}.")
    else:
        steps.append(f"Image dimensions OK ({w}x{h}).")

    # Deskew
    image = deskew(image)
    steps.append("Deskew / orientation alignment applied.")

    # Grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    steps.append("Grayscale conversion.")

    # Non-local means denoising
    denoised = cv2.fastNlMeansDenoising(gray, h=8, templateWindowSize=7, searchWindowSize=21)
    steps.append("Noise reduction (fastNlMeans).")

    # CLAHE
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(denoised)
    steps.append("Contrast enhancement (CLAHE).")

    # Thresholding for OCR
    thresh = cv2.adaptiveThreshold(
        enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 10
    )
    steps.append("Adaptive Gaussian thresholding.")

    # Processed path
    processed_path = image_path.replace(".", "_proc.")
    cv2.imwrite(processed_path, thresh)

    return {
        "original_b64": original_b64,
        "enhanced_b64": _encode_image(enhanced),
        "processed_b64": _encode_image(thresh),
        "steps": steps,
        "processed_path": processed_path,
    }


def draw_bounding_boxes(image_path: str, ocr_results: list) -> str:
    """
    Draw green bounding boxes and confidence pill overlays on the image,
    matching Screenshot 2.
    """
    img = cv2.imread(image_path)
    if img is None:
        return ""

    overlay = img.copy()
    h, w = img.shape[:2]

    # Green color: BGR (50, 205, 50) or (34, 197, 94)
    box_color = (46, 204, 113)  # Bright emerald green
    text_bg_color = (25, 110, 50) # Darker green background for label
    white_color = (255, 255, 255)

    for item in ocr_results:
        bbox = item.get("bbox", [])
        text = item.get("text", "")
        conf = int(item.get("confidence", 0) * 100)

        if len(bbox) == 4:
            pts = np.array(bbox, np.int32)
            pts = pts.reshape((-1, 1, 2))
            # Draw rectangle
            cv2.polylines(overlay, [pts], isClosed=True, color=box_color, thickness=2)

            # Draw small confidence pill at top-left
            x1, y1 = bbox[0]
            label = f"{conf}%"
            font_scale = 0.35
            thickness = 1
            (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, font_scale, thickness)
            
            # Badge background
            pill_y1 = max(0, y1 - th - 4)
            pill_y2 = y1
            pill_x1 = max(0, x1)
            pill_x2 = min(w, x1 + tw + 6)

            cv2.rectangle(overlay, (pill_x1, pill_y1), (pill_x2, pill_y2), text_bg_color, -1)
            cv2.putText(overlay, label, (pill_x1 + 3, pill_y2 - 2),
                        cv2.FONT_HERSHEY_SIMPLEX, font_scale, white_color, thickness, cv2.LINE_AA)

    # Blend slightly for smooth look
    cv2.addWeighted(overlay, 1.0, img, 0.0, 0, img)
    return _encode_image(img)
