from datetime import datetime, timezone
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.geospatial.haversine import calculate_haversine_distance
from app.core.config import settings
from app.ml.preprocessor import clean_text

class DuplicateDetector:
    """
    Module 4: Duplicate Report Detection
    Compares submitted reports using TF-IDF cosine similarity,
    geographic distance (Haversine), and submission timestamp differences.
    """
    def __init__(
        self,
        text_threshold: float = settings.DUPLICATE_TEXT_SIMILARITY_THRESHOLD,
        distance_km_threshold: float = settings.DUPLICATE_DISTANCE_KM_THRESHOLD,
        time_window_minutes: float = settings.DUPLICATE_TIME_WINDOW_MINUTES
    ):
        self.text_threshold = text_threshold
        self.distance_km_threshold = distance_km_threshold
        self.time_window_minutes = time_window_minutes

    def detect_duplicates(
        self,
        new_report: Dict[str, Any],
        recent_reports: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Identify potential duplicate candidate reports.
        Does not automatically merge or delete; flags for administrator review.
        """
        if not recent_reports:
            return []

        candidates = []
        new_text = clean_text(new_report.get("description", ""))
        new_lat = float(new_report.get("latitude", 0.0))
        new_lon = float(new_report.get("longitude", 0.0))
        new_time = new_report.get("created_at") or datetime.now(timezone.utc)
        if isinstance(new_time, str):
            new_time = datetime.fromisoformat(new_time.replace("Z", "+00:00"))

        # Build corpus of texts
        corpus = [new_text]
        for r in recent_reports:
            corpus.append(clean_text(r.get("description", "")))

        vectorizer = TfidfVectorizer(stop_words='english', max_features=1000)
        tfidf_matrix = vectorizer.fit_transform(corpus)
        
        # Calculate cosine similarity of new_report against all recent reports
        sim_scores = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

        for idx, report in enumerate(recent_reports):
            # Calculate distance
            r_lat = float(report.get("latitude", 0.0))
            r_lon = float(report.get("longitude", 0.0))
            dist_km = calculate_haversine_distance(new_lat, new_lon, r_lat, r_lon)

            # Calculate time difference
            r_time = report.get("created_at")
            if isinstance(r_time, str):
                r_time = datetime.fromisoformat(r_time.replace("Z", "+00:00"))
            elif r_time is None:
                r_time = new_time

            if new_time.tzinfo is None and r_time.tzinfo is not None:
                r_time = r_time.replace(tzinfo=None)
            elif new_time.tzinfo is not None and r_time.tzinfo is None:
                new_time = new_time.replace(tzinfo=None)

            time_diff = abs((new_time - r_time).total_seconds()) / 60.0 # minutes
            text_sim = float(sim_scores[idx])

            # Category comparison
            same_category = report.get("user_category") == new_report.get("user_category")

            # Duplicate rule:
            # High text similarity (> threshold) and within geographical proximity (< distance threshold)
            # Or very close distance (< 1km) and moderate text similarity (> 0.45)
            is_candidate = False
            if time_diff <= self.time_window_minutes:
                if text_sim >= self.text_threshold and dist_km <= self.distance_km_threshold:
                    is_candidate = True
                elif dist_km <= 1.5 and text_sim >= 0.45 and same_category:
                    is_candidate = True

            if is_candidate:
                candidates.append({
                    "candidate_report_id": report["id"],
                    "candidate_report_code": report.get("report_id"),
                    "candidate_description": report.get("description"),
                    "candidate_category": report.get("user_category"),
                    "candidate_status": report.get("status"),
                    "text_similarity": round(text_sim, 4),
                    "distance_km": round(dist_km, 3),
                    "time_gap_minutes": round(time_diff, 1),
                    "review_status": "Pending"
                })

        return sorted(candidates, key=lambda x: (x["text_similarity"], -x["distance_km"]), reverse=True)

duplicate_service = DuplicateDetector()
