"""
ocr_extractor.py — EasyOCR-based text extraction from preprocessed images.
"""
import os
import easyocr
import logging
import re
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

# Module-level reader cache (initialised once per process)
_reader = None

MODEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models", "easyocr"))
USER_NETWORK_DIR = os.path.abspath(os.path.join(MODEL_DIR, "user_network"))


def _get_reader():
    global _reader
    if _reader is None:
        logger.info("Initialising EasyOCR reader with local storage: %s", MODEL_DIR)
        os.makedirs(MODEL_DIR, exist_ok=True)
        os.makedirs(USER_NETWORK_DIR, exist_ok=True)
        has_local_models = (
            os.path.exists(os.path.join(MODEL_DIR, "craft_mlt_25k.pth"))
            and os.path.exists(os.path.join(MODEL_DIR, "english_g2.pth"))
        )
        # Use local model and network directories to ensure portability and sandbox compatibility
        _reader = easyocr.Reader(
            ["en"],
            gpu=False,
            model_storage_directory=MODEL_DIR,
            user_network_directory=USER_NETWORK_DIR,
            download_enabled=not has_local_models,
            verbose=False
        )
        logger.info("EasyOCR reader ready.")
    return _reader


def extract_text(image_path: str) -> Dict[str, Any]:
    """
    Run EasyOCR on the given image path.

    Returns:
        {
            "raw_results": [{"text": str, "confidence": float, "bbox": list}],
            "full_text": str,
            "high_confidence_text": str,   # confidence >= 0.6
            "low_confidence_segments": [str]
        }
    """
    reader = _get_reader()
    results = reader.readtext(image_path, detail=1, paragraph=False)

    raw_results = []
    lines = []
    high_conf_lines = []
    low_conf_segments = []

    for (bbox, text, conf) in results:
        text = text.strip()
        if not text:
            continue
        raw_results.append({
            "text": text,
            "confidence": round(float(conf), 3),
            "bbox": [list(map(int, pt)) for pt in bbox],
        })
        lines.append(text)
        if conf >= 0.60:
            high_conf_lines.append(text)
        else:
            low_conf_segments.append(text)

    full_text = " ".join(lines)
    high_confidence_text = " ".join(high_conf_lines)

    logger.info(
        "OCR complete: %d segments, %d high-confidence.",
        len(raw_results), len(high_conf_lines)
    )

    return {
        "raw_results": raw_results,
        "full_text": full_text,
        "high_confidence_text": high_confidence_text,
        "low_confidence_segments": low_conf_segments,
        "segment_count": len(raw_results),
    }
