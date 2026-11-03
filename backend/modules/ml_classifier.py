"""
ml_classifier.py — TF-IDF + Logistic Regression classifier for 14 FSSAI requirement categories.
"""

import os
import re
import pickle
import logging
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from config import MODEL_FOLDER

logger = logging.getLogger(__name__)

MODEL_PATH = os.path.join(MODEL_FOLDER, "fssai_14_classifier.pkl")

CATEGORIES = [
    "name_of_food",
    "list_of_ingredients",
    "nutritional_information",
    "veg_nonveg",
    "declaration_of_food_additives",
    "manufacturer_name_address",
    "customer_care",
    "net_quantity",
    "mrp",
    "fssai_licence_logo",
    "batch_lot_number",
    "date_marking",
    "usage_storage_instructions",
    "country_of_origin",
]

TRAINING_DATA = {
    "name_of_food": [
        "potato chips", "goodbite classic", "multigrain biscuits", "organic cookies",
        "crispy wafers", "instant noodles", "tomato ketchup", "fruit juice",
        "name of food", "product name", "classic potato chips", "corn flakes",
        "milk chocolate", "butter cookies", "namkeen mixture", "atta whole wheat",
        "refined sunflower oil", "basmati rice", "masala noodles", "cream biscuits"
    ],
    "list_of_ingredients": [
        "ingredients", "potatoes", "vegetable oil", "sunflower oil", "palmolein oil",
        "iodised salt", "sugar", "wheat flour", "maltodextrin", "spices and condiments",
        "composition", "contains:", "made from", "ingredient list", "dextrose",
        "milk solids", "cocoa butter", "onion powder", "garlic powder", "chilli"
    ],
    "nutritional_information": [
        "nutritional information", "nutrition facts", "approx values", "per 100 g",
        "per serving", "energy 536 kcal", "protein 6.5 g", "carbohydrate 52 g",
        "total sugars", "added sugars", "total fat 33 g", "saturated fat 14 g",
        "trans fat 0.1 g", "sodium 410 mg", "dietary fibre", "cholesterol",
        "calories", "serving size 25g", "nutritive value per 100g", "kj energy"
    ],
    "veg_nonveg": [
        "vegetarian", "veg", "100% vegetarian", "green dot", "pure veg",
        "suitable for vegetarians", "non-vegetarian", "non veg", "contains egg",
        "contains poultry", "meat product", "fish gelatin", "brown dot"
    ],
    "declaration_of_food_additives": [
        "food additives", "flavouring substances", "nature identical",
        "flavour regulator", "ins 500", "ins 330", "ins 627", "ins 631",
        "ins 551", "anticaking agent", "antioxidant 319", "acidity regulator",
        "emulsifier ins 322", "permitted natural colour", "added flavours"
    ],
    "manufacturer_name_address": [
        "manufactured by", "mfg by", "marketed by", "packed by", "unit no",
        "goodbite foods pvt ltd", "midc industrial area", "bengaluru karnataka",
        "pune maharashtra", "mumbai", "delhi", "registered office",
        "factory address", "corporate office", "fbo address", "plot no"
    ],
    "customer_care": [
        "customer care", "consumer care", "helpline", "toll free",
        "1800-123-4567", "1800 22 4433", "care@goodbite.in", "feedback",
        "reach us at", "queries and complaints", "consumer grievance",
        "www.goodbite.in", "contact executive", "call us"
    ],
    "net_quantity": [
        "net quantity", "net weight", "net content", "net wt", "50 g",
        "100 g", "200 g", "500 g", "1 kg", "250 ml", "1 litre",
        "nominal quantity", "net fill", "e 50g", "volume"
    ],
    "mrp": [
        "mrp", "maximum retail price", "rs 40.00", "rs 20.00", "mrp rs",
        "mrp ₹ 40.00", "inclusive of all taxes", "incl. of all taxes",
        "unit sale price", "usp rs", "retail price", "max retail price"
    ],
    "fssai_licence_logo": [
        "fssai", "fssai licence", "fssai lic no", "lic. no. 10018043002145",
        "lic no 10019023000123", "fssai central licence", "food safety logo",
        "10018043002145", "10014011002233", "fssai registration"
    ],
    "batch_lot_number": [
        "batch no", "lot no", "b. no.", "l. no.", "batch number",
        "lot number", "batch: gbc402", "lot: l2602", "b.no: a14",
        "traceability code", "production batch", "batch code"
    ],
    "date_marking": [
        "mfg date", "mfg.", "manufactured on", "pkd on", "packed on",
        "best before", "best before: 20/07/2026", "expiry date", "exp.",
        "use by", "consume within", "best before 6 months from packaging",
        "date of manufacture", "exp date: 15/10/2026", "20/07/2025"
    ],
    "usage_storage_instructions": [
        "store in a cool dry place", "keep away from direct sunlight",
        "once opened, consume immediately", "keep in airtight container",
        "refrigerate after opening", "do not buy if pouch is puffed",
        "storage instructions", "directions for use", "store below 25c"
    ],
    "country_of_origin": [
        "country of origin", "country of origin: india", "made in india",
        "product of india", "manufactured in india", "origin: india",
        "country of manufacture india", "imported from", "origin"
    ],
}


def _build_corpus():
    X, y = [], []
    for cat, texts in TRAINING_DATA.items():
        for t in texts:
            X.append(t)
            y.append(cat)
    return X, y


def train_and_save_model():
    X, y = _build_corpus()
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 3), sublinear_tf=True, min_df=1)),
        ("clf", LogisticRegression(max_iter=1000, class_weight="balanced", C=5.0)),
    ])
    pipeline.fit(X, y)
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(pipeline, f)
    logger.info("FSSAI 14-requirement model saved to %s", MODEL_PATH)
    return pipeline


def _get_or_train_pipeline():
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, "rb") as f:
                return pickle.load(f)
        except Exception:
            pass
    return train_and_save_model()


_pipeline = None


def get_pipeline():
    global _pipeline
    if _pipeline is None:
        _pipeline = _get_or_train_pipeline()
    return _pipeline


def classify_segments(ocr_results: list) -> dict:
    """
    Classify OCR segments into the 14 FSSAI requirement categories.
    """
    pipeline = get_pipeline()
    categorised = {cat: {"segments": [], "confidence": 0.0, "detected_text": ""}
                   for cat in CATEGORIES}

    for seg in ocr_results:
        text = seg.get("text", "").strip()
        ocr_conf = seg.get("confidence", 0.0)
        if not text or len(text) < 2:
            continue

        proba = pipeline.predict_proba([text])[0]
        classes = pipeline.classes_
        top_idx = int(np.argmax(proba))
        category = classes[top_idx]
        ml_conf = float(proba[top_idx])

        # Combined confidence
        combined = float(np.sqrt(max(ocr_conf, 0.01) * max(ml_conf, 0.01)))

        if category in categorised:
            categorised[category]["segments"].append(text)
            if combined > categorised[category]["confidence"]:
                categorised[category]["confidence"] = combined

    for cat in CATEGORIES:
        segs = categorised[cat]["segments"]
        categorised[cat]["detected_text"] = " | ".join(segs) if segs else ""

    return categorised
