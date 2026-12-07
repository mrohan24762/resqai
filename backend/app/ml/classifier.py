import os
import joblib
import numpy as np
from typing import Dict, Any, Optional
from app.core.config import settings
from app.ml.preprocessor import clean_text

SUPPORTED_CLASSES = ["Flood", "Fire", "Landslide", "Storm", "Other"]
MODEL_FILENAME = "disaster_classifier.joblib"

class DisasterClassifier:
    """
    Supervised Machine Learning classification pipeline for disaster reports.
    Supports TF-IDF + Logistic Regression and Linear SVM.
    """
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.model_name = "None"
        self.model_version = "1.0.0"
        self.classes_ = SUPPORTED_CLASSES
        self.is_loaded = False
        self.load_model()

    def get_model_path(self) -> str:
        return os.path.join(settings.MODEL_DIR, MODEL_FILENAME)

    def load_model(self) -> bool:
        path = self.get_model_path()
        if os.path.exists(path):
            try:
                data = joblib.load(path)
                self.model = data.get("model")
                self.vectorizer = data.get("vectorizer")
                self.model_name = data.get("model_name", "Logistic Regression")
                self.model_version = data.get("version", "1.0.0")
                self.classes_ = data.get("classes", SUPPORTED_CLASSES)
                self.is_loaded = True
                return True
            except Exception as e:
                print(f"Warning: Failed to load ML model from {path}: {e}")
                self.is_loaded = False
                return False
        return False

    def predict(self, text: str) -> Dict[str, Any]:
        """
        Predict disaster category from report description.
        Returns predicted category, model confidence score, and model metadata.
        """
        if not self.is_loaded or self.model is None or self.vectorizer is None:
            # If model is not trained yet, attempt reload
            if not self.load_model():
                return {
                    "predicted_category": "Other",
                    "model_score": 0.0,
                    "model_name": "Uninitialized (Training Required)",
                    "model_version": self.model_version,
                    "is_uncertain": True,
                    "note": "Model not yet trained. Run training script to enable ML classification."
                }

        cleaned = clean_text(text)
        if len(cleaned) < 5:
            return {
                "predicted_category": "Other",
                "model_score": 0.0,
                "model_name": self.model_name,
                "model_version": self.model_version,
                "is_uncertain": True,
                "note": "Description text too short for reliable classification."
            }

        vec = self.vectorizer.transform([cleaned])

        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(vec)[0]
            max_idx = int(np.argmax(probs))
            confidence = float(probs[max_idx])
            predicted_label = self.classes_[max_idx]
        elif hasattr(self.model, "decision_function"):
            decision = self.model.decision_function(vec)[0]
            exp_d = np.exp(decision - np.max(decision))
            probs = exp_d / np.sum(exp_d)
            max_idx = int(np.argmax(probs))
            confidence = float(probs[max_idx])
            predicted_label = self.classes_[max_idx]
        else:
            preds = self.model.predict(vec)
            predicted_label = preds[0]
            confidence = 0.85

        # Uncertain prediction handling: threshold < 0.35
        is_uncertain = confidence < 0.35
        if is_uncertain:
            predicted_label = "Other"

        return {
            "predicted_category": predicted_label,
            "model_score": round(confidence, 4),
            "model_name": self.model_name,
            "model_version": self.model_version,
            "is_uncertain": is_uncertain,
            "note": "Uncertain classification" if is_uncertain else "High confidence prediction"
        }

classifier_service = DisasterClassifier()
