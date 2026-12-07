import os
import sys
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.ml.preprocessor import clean_text
from app.core.config import settings

def train_and_compare():
    dataset_path = os.path.join(settings.DATASET_DIR, "disaster_reports.csv")
    if not os.path.exists(dataset_path):
        print(f"Error: Dataset not found at {dataset_path}")
        return

    print(f"Loading academic demonstration dataset from {dataset_path}...")
    df = pd.read_csv(dataset_path)
    print(f"Loaded {len(df)} labelled academic training records.")

    # Preprocess text
    df['cleaned_text'] = df['text'].apply(clean_text)
    X = df['cleaned_text']
    y = df['category']

    # Stratified Train/Test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    print(f"Train size: {len(X_train)}, Test size: {len(X_test)}")

    # Vectorization
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=2500,
        sublinear_tf=True
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # 1. Logistic Regression
    print("\n--- Training Model 1: Logistic Regression ---")
    log_reg = LogisticRegression(C=1.0, max_iter=500, random_state=42)
    log_reg.fit(X_train_vec, y_train)
    y_pred_lr = log_reg.predict(X_test_vec)
    acc_lr = accuracy_score(y_test, y_pred_lr)
    p_lr, r_lr, f1_lr, _ = precision_recall_fscore_support(y_test, y_pred_lr, average='weighted', zero_division=0)
    print(f"Logistic Regression: Accuracy={acc_lr:.4f}, Precision={p_lr:.4f}, Recall={r_lr:.4f}, F1={f1_lr:.4f}")

    # 2. Linear SVM with Probability Calibration
    print("\n--- Training Model 2: Linear Support Vector Machine (LinearSVC) ---")
    svm_base = LinearSVC(C=1.0, random_state=42, dual=False)
    svm_model = CalibratedClassifierCV(estimator=svm_base, cv=3)
    svm_model.fit(X_train_vec, y_train)
    y_pred_svm = svm_model.predict(X_test_vec)
    acc_svm = accuracy_score(y_test, y_pred_svm)
    p_svm, r_svm, f1_svm, _ = precision_recall_fscore_support(y_test, y_pred_svm, average='weighted', zero_division=0)
    print(f"Linear SVM (Calibrated): Accuracy={acc_svm:.4f}, Precision={p_svm:.4f}, Recall={r_svm:.4f}, F1={f1_svm:.4f}")

    # Choose model based on measured evaluation performance
    if f1_svm >= f1_lr:
        selected_model = svm_model
        selected_name = "Linear Support Vector Machine (LinearSVC)"
        selected_metrics = {"accuracy": acc_svm, "precision": p_svm, "recall": r_svm, "f1": f1_svm}
    else:
        selected_model = log_reg
        selected_name = "Logistic Regression"
        selected_metrics = {"accuracy": acc_lr, "precision": p_lr, "recall": r_lr, "f1": f1_lr}

    print(f"\nSelection: {selected_name} chosen based on empirical validation.")

    # Save artifact
    os.makedirs(settings.MODEL_DIR, exist_ok=True)
    model_save_path = os.path.join(settings.MODEL_DIR, "disaster_classifier.joblib")
    
    artifact = {
        "model": selected_model,
        "vectorizer": vectorizer,
        "model_name": selected_name,
        "version": "1.0.0",
        "classes": list(selected_model.classes_),
        "metrics": selected_metrics,
        "comparison": {
            "logistic_regression": {"accuracy": acc_lr, "precision": p_lr, "recall": r_lr, "f1": f1_lr},
            "linear_svm": {"accuracy": acc_svm, "precision": p_svm, "recall": r_svm, "f1": f1_svm}
        }
    }
    joblib.dump(artifact, model_save_path)
    print(f"Model saved successfully to {model_save_path}")

if __name__ == "__main__":
    train_and_compare()
