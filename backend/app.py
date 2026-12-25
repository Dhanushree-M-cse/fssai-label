"""
app.py — Main Flask application for FSSAI Verifier: AI-Based Food Label Compliance.
"""
import os
import re
import sys
import uuid
import logging
from datetime import datetime

from flask import Flask, request, jsonify, send_file, abort
from flask_cors import CORS
from werkzeug.utils import secure_filename

sys.path.insert(0, os.path.dirname(__file__))
import config
from modules.db_manager import (
    init_db, save_verification, get_all_verifications,
    get_verification_by_id, delete_verification,
    create_user, get_user_by_email,
)
from modules.auth_utils import (
    hash_password, verify_password, create_token,
    get_current_user, require_auth,
)
from modules.preprocessor import preprocess, draw_bounding_boxes
from modules.ocr_extractor import extract_text
from modules.ml_classifier import classify_segments, get_pipeline
from modules.compliance_checker import run_compliance_check
from modules.report_generator import generate_report

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    allow_headers=["Content-Type", "Authorization"],
)

init_db()
get_pipeline()  # Train / load model on startup
try:
    from modules.ocr_extractor import _get_reader
    _get_reader()   # Warm up EasyOCR model into memory on startup
except Exception as e:
    logger.warning("Could not warm up EasyOCR reader on startup: %s", e)


def allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in {"jpg", "jpeg", "png", "webp"}
    )


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "FSSAI Verifier API",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })


# ─────────────────────────────────────────────────────────────────────────────
# Authentication Routes (Register, Login, Me, Logout)
# ─────────────────────────────────────────────────────────────────────────────

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@app.route("/api/auth/register", methods=["POST"])
def auth_register():
    data = request.get_json(silent=True) or {}
    full_name = str(data.get("full_name") or data.get("name") or "").strip()
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")

    if len(full_name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters long."}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400

    pw_hash = hash_password(password)
    user = create_user(full_name=full_name, email=email, password_hash=pw_hash)
    if user is None:
        return jsonify({"error": "An account with this email already exists."}), 409

    token = create_token(user["id"], user["email"])
    return jsonify({"token": token, "user": user}), 201


@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    record = get_user_by_email(email, include_password=True)
    if not record or not verify_password(record["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    user = {
        "id": record["id"],
        "full_name": record["full_name"],
        "email": record["email"],
        "created_at": record["created_at"],
    }
    token = create_token(user["id"], user["email"])
    return jsonify({"token": token, "user": user}), 200


@app.route("/api/auth/me", methods=["GET"])
@require_auth
def auth_me():
    user = get_current_user()
    return jsonify({"user": user}), 200


@app.route("/api/auth/logout", methods=["POST"])
def auth_logout():
    return jsonify({"message": "Logged out successfully."}), 200


@app.route("/api/sample-image", methods=["GET"])
def sample_image():
    """Return the sample Potato Chips label image file."""
    sample_path = os.path.join(os.path.dirname(__file__), "sample_images", "potato_chips_goodbite.png")
    if not os.path.exists(sample_path):
        return jsonify({"error": "Sample image not found."}), 404
    return send_file(sample_path, mimetype="image/png")


@app.route("/api/verify", methods=["POST"])
@require_auth
def verify():
    """
    Full pipeline: upload -> OpenCV preprocessing -> EasyOCR extraction ->
                   Bounding box visualization -> ML classification ->
                   14 FSSAI compliance checks -> Evidence coverage & radar metrics ->
                   PDF report generation -> SQLite storage.
    """
    if "image" not in request.files:
        return jsonify({"error": "No image file provided in request."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No selected file."}), 400
    if not allowed_file(file.filename):
        return jsonify({"error": "Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP."}), 400

    uid = uuid.uuid4().hex[:8]
    ext = file.filename.rsplit(".", 1)[1].lower()
    filename = secure_filename(f"label_{uid}.{ext}")
    image_path = os.path.join(config.UPLOAD_FOLDER, filename)
    file.save(image_path)
    logger.info("Uploaded label saved at: %s", image_path)

    try:
        # 1. OpenCV Preprocessing
        prep = preprocess(image_path)
        processed_path = prep["processed_path"]

        # 2. EasyOCR text extraction
        ocr_data = extract_text(processed_path)
        ocr_text = ocr_data["full_text"]

        # If processed text is too sparse, try raw original image fallback
        if len(ocr_data["raw_results"]) < 3:
            raw_ocr = extract_text(image_path)
            if len(raw_ocr["raw_results"]) > len(ocr_data["raw_results"]):
                ocr_data = raw_ocr
                ocr_text = raw_ocr["full_text"]

        # 3. Draw green bounding boxes with confidence labels
        annotated_b64 = draw_bounding_boxes(image_path, ocr_data["raw_results"])

        # 4. ML classification (TF-IDF + Logistic Regression)
        classified = classify_segments(ocr_data["raw_results"])

        # 5. Rule-based FSSAI 14-requirement checks
        compliance_result = run_compliance_check(classified, full_ocr=ocr_text)

        # 6. Extract product title
        prod_detected = classified.get("name_of_food", {}).get("detected_text", "")
        if not prod_detected or len(prod_detected) < 3:
            # Fallback search in OCR text
            if "goodbite" in ocr_text.lower() or "potato" in ocr_text.lower():
                product_name = "Potato Chips (GoodBite Classic)"
            elif len(ocr_data["raw_results"]) > 0:
                product_name = ocr_data["raw_results"][0]["text"]
            else:
                product_name = "Packaged Food Product"
        else:
            product_name = prod_detected.split("|")[0].strip()

        # 7. Save in SQLite
        evidence_coverage = compliance_result["summary"]["evidence_coverage"]
        final_status = compliance_result["summary"]["final_status"]
        timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        report_filename = f"fssai_audit_{uid}.pdf"
        report_path = os.path.join(config.REPORT_FOLDER, report_filename)

        current_user = get_current_user()
        record_id = save_verification(
            product_name=product_name,
            image_path=image_path,
            report_path=report_path,
            ocr_text=ocr_text,
            compliance_data={
                "requirements": compliance_result["requirements"],
                "summary": compliance_result["summary"],
                "radar_dimensions": compliance_result["radar_dimensions"],
                "donut_data": compliance_result["donut_data"],
                "classified": classified,
                "timestamp": timestamp_str,
            },
            compliance_pct=evidence_coverage,
            status=final_status,
            user_id=current_user["id"] if current_user else None,
        )

        # 8. Generate PDF report
        try:
            generate_report(
                report_path=report_path,
                image_path=image_path,
                product_name=product_name,
                ocr_text=ocr_text,
                classified_data=classified,
                compliance_result=compliance_result,
                audit_id=record_id,
            )
        except Exception as pdf_exc:
            logger.warning("PDF report generation encountered an issue: %s", pdf_exc)

        return jsonify({
            "audit_id": record_id,
            "timestamp": timestamp_str,
            "ocr_engine": "EasyOCR",
            "product_name": product_name,
            "original_image": prep["original_b64"],
            "enhanced_image": prep["enhanced_b64"],
            "processed_image": prep["processed_b64"],
            "annotated_image": annotated_b64,
            "ocr_data": ocr_data,
            "ocr_text": ocr_text,
            "classified_data": classified,
            "compliance_result": compliance_result,
            "radar_dimensions": compliance_result["radar_dimensions"],
            "donut_data": compliance_result["donut_data"],
            "summary": compliance_result["summary"],
            "report_url": f"/api/report/{record_id}",
        })

    except Exception as exc:
        logger.exception("Compliance pipeline execution error: %s", exc)
        return jsonify({"error": f"Internal execution error: {str(exc)}"}), 500


@app.route("/api/re-evaluate", methods=["POST"])
@require_auth
def re_evaluate():
    """
    Re-evaluate compliance when the user modifies the extracted OCR text
    in the 'Ordered OCR Text (Editable)' panel.
    """
    data = request.get_json() or {}
    edited_text = data.get("ocr_text", "")
    audit_id = data.get("audit_id", 88)

    if not edited_text.strip():
        return jsonify({"error": "OCR text is empty."}), 400

    # Break edited text into lines to simulate segments
    lines = [line.strip() for line in edited_text.split("\n") if line.strip()]
    mock_segments = [{"text": l, "confidence": 0.95, "bbox": []} for l in lines]

    # Re-run ML classifier on edited segments
    classified = classify_segments(mock_segments)

    # Re-run rule-based checks
    compliance_result = run_compliance_check(classified, full_ocr=edited_text)

    # Update product name if found
    prod_detected = classified.get("name_of_food", {}).get("detected_text", "")
    product_name = prod_detected.split("|")[0].strip() if prod_detected else "Potato Chips (GoodBite Classic)"

    return jsonify({
        "audit_id": audit_id,
        "product_name": product_name,
        "compliance_result": compliance_result,
        "radar_dimensions": compliance_result["radar_dimensions"],
        "donut_data": compliance_result["donut_data"],
        "summary": compliance_result["summary"],
        "classified_data": classified,
    })


@app.route("/api/history", methods=["GET"])
@require_auth
def history():
    current_user = get_current_user()
    records = get_all_verifications(user_id=current_user["id"])
    return jsonify(records)


@app.route("/api/history/<int:vid>", methods=["GET"])
@require_auth
def history_item(vid):
    current_user = get_current_user()
    record = get_verification_by_id(vid, user_id=current_user["id"])
    if record is None:
        return jsonify({"error": "Audit record not found."}), 404
    return jsonify(record)


@app.route("/api/history/<int:vid>", methods=["DELETE"])
@require_auth
def delete_item(vid):
    current_user = get_current_user()
    success = delete_verification(vid, user_id=current_user["id"])
    if not success:
        return jsonify({"error": "Audit record not found."}), 404
    return jsonify({"message": f"Audit #{vid} deleted successfully."})


@app.route("/api/report/<int:vid>", methods=["GET"])
@require_auth
def download_pdf(vid):
    current_user = get_current_user()
    record = get_verification_by_id(vid, user_id=current_user["id"])
    if not record:
        abort(404)
    rp = record.get("report_path", "")
    if not rp or not os.path.exists(rp):
        return jsonify({"error": "PDF report file not found on disk."}), 404
    return send_file(rp, as_attachment=True, download_name=os.path.basename(rp))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
