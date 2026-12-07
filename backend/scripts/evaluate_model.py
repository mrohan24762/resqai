import os
import sys
import json
import pandas as pd
import numpy as np
import joblib
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.ml.preprocessor import clean_text
from app.geospatial.haversine import calculate_haversine_distance
from app.geospatial.facility_matcher import facility_matcher
from app.ml.duplicate_detector import DuplicateDetector
from app.core.config import settings

def run_comprehensive_evaluation():
    print("Running comprehensive model & module evaluation...")
    
    # 1. Disaster Classification Evaluation
    model_path = os.path.join(settings.MODEL_DIR, "disaster_classifier.joblib")
    if not os.path.exists(model_path):
        print("Model file not found. Please run train_model.py first.")
        return

    data = joblib.load(model_path)
    model = data["model"]
    vectorizer = data["vectorizer"]
    classes = data["classes"]

    dataset_path = os.path.join(settings.DATASET_DIR, "disaster_reports.csv")
    df = pd.read_csv(dataset_path)
    df['cleaned_text'] = df['text'].apply(clean_text)

    X_vec = vectorizer.transform(df['cleaned_text'])
    y_true = df['category'].tolist()
    y_pred = model.predict(X_vec).tolist()

    acc = float(accuracy_score(y_true, y_pred))
    p_weighted = float(precision_score(y_true, y_pred, average='weighted', zero_division=0))
    r_weighted = float(recall_score(y_true, y_pred, average='weighted', zero_division=0))
    f1_weighted = float(f1_score(y_true, y_pred, average='weighted', zero_division=0))

    cm = confusion_matrix(y_true, y_pred, labels=classes).tolist()
    cls_report = classification_report(y_true, y_pred, labels=classes, output_dict=True, zero_division=0)

    # 2. Duplicate Detection Evaluation on Synthetic Pairs
    detector = DuplicateDetector(text_threshold=0.55, distance_km_threshold=5.0)
    
    # Pair scenarios: (report1, report2, is_true_duplicate)
    duplicate_test_pairs = [
        # True Duplicate: same flood, close coordinates
        ({"description": "Severe flood water entering houses near lake", "latitude": 12.971, "longitude": 77.594, "user_category": "Flood", "id": 101},
         {"description": "Heavy flood waters entering colony by the lake", "latitude": 12.973, "longitude": 77.596, "user_category": "Flood", "id": 102},
         True),
        # True Duplicate: fire incident nearby
        ({"description": "Fire broken out in chemical godown, thick black smoke", "latitude": 12.980, "longitude": 77.600, "user_category": "Fire", "id": 103},
         {"description": "Massive warehouse blaze with toxic black smoke billowing", "latitude": 12.981, "longitude": 77.602, "user_category": "Fire", "id": 104},
         True),
        # False Duplicate: similar words, completely different distant cities (100+ km)
        ({"description": "Severe flood water in city", "latitude": 12.971, "longitude": 77.594, "user_category": "Flood", "id": 105},
         {"description": "Severe flood water in city", "latitude": 13.971, "longitude": 78.594, "user_category": "Flood", "id": 106},
         False),
        # False Duplicate: different disaster at same location
        ({"description": "Streetlight bulb broken on corner", "latitude": 12.971, "longitude": 77.594, "user_category": "Other", "id": 107},
         {"description": "Huge landslide blocking mountain road", "latitude": 12.971, "longitude": 77.594, "user_category": "Landslide", "id": 108},
         False),
    ]

    dup_y_true = []
    dup_y_pred = []
    for r1, r2, true_label in duplicate_test_pairs:
        cands = detector.detect_duplicates(r1, [r2])
        is_pred_duplicate = len(cands) > 0
        dup_y_true.append(true_label)
        dup_y_pred.append(is_pred_duplicate)

    dup_acc = float(accuracy_score(dup_y_true, dup_y_pred))
    dup_p = float(precision_score(dup_y_true, dup_y_pred, zero_division=0))
    dup_r = float(recall_score(dup_y_true, dup_y_pred, zero_division=0))
    dup_f1 = float(f1_score(dup_y_true, dup_y_pred, zero_division=0))

    # 3. Geospatial Resource Recommendation Test Cases
    sample_facs = facility_matcher.load_sample_facilities()
    geo_test_cases = [
        {"name": "Medical Emergency at Central Bangalore", "lat": 12.9716, "lon": 77.5946, "cat": "Flood", "needs": {"medical": True}, "expected_cat": "Hospital"},
        {"name": "Fire Incident in Indiranagar", "lat": 12.9784, "lon": 77.6408, "cat": "Fire", "needs": {"fire": True}, "expected_cat": "Fire Station"},
        {"name": "Displaced Citizens requiring shelter", "lat": 12.9700, "lon": 77.6100, "cat": "Flood", "needs": {"shelter": True}, "expected_cat": "Relief Shelter"},
    ]

    geo_results = []
    for tc in geo_test_cases:
        recommended_cats = facility_matcher.get_category_recommendations(tc["cat"], tc["needs"])
        nearby = facility_matcher.recommend_facilities(
            tc["lat"], tc["lon"], sample_facs, filter_category=tc["expected_cat"], max_radius_km=20.0
        )
        passed = len(nearby) > 0 and nearby[0]["category"] == tc["expected_cat"] and nearby[0]["distance_km"] < 10.0
        geo_results.append({
            "test_case": tc["name"],
            "target_facility": tc["expected_cat"],
            "top_match_name": nearby[0]["name"] if nearby else "None",
            "top_match_dist_km": nearby[0]["distance_km"] if nearby else None,
            "status": "PASS" if passed else "FAIL"
        })

    report_output = {
        "classification": {
            "model_name": data.get("model_name"),
            "model_version": data.get("version"),
            "classes": classes,
            "accuracy": round(acc, 4),
            "precision_weighted": round(p_weighted, 4),
            "recall_weighted": round(r_weighted, 4),
            "f1_weighted": round(f1_weighted, 4),
            "confusion_matrix": cm,
            "classification_report": cls_report,
            "comparison": data.get("comparison", {})
        },
        "duplicate_detection": {
            "accuracy": round(dup_acc, 4),
            "precision": round(dup_p, 4),
            "recall": round(dup_r, 4),
            "f1": round(dup_f1, 4),
            "evaluated_pairs": len(duplicate_test_pairs)
        },
        "geospatial_verification": geo_results
    }

    report_save_path = os.path.join(settings.MODEL_DIR, "evaluation_report.json")
    with open(report_save_path, "w", encoding="utf-8") as f:
        json.dump(report_output, f, indent=2)

    print(f"Evaluation report successfully generated and saved to {report_save_path}")
    return report_output

if __name__ == "__main__":
    run_comprehensive_evaluation()
