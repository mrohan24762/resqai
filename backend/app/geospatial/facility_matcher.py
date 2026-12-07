import json
import os
import requests
from typing import List, Dict, Any, Optional
from app.geospatial.haversine import calculate_haversine_distance
from app.core.config import settings

SAMPLE_FACILITIES_FILE = os.path.join(settings.DATASET_DIR, "sample_facilities.json")

class FacilityMatcher:
    """
    Module 5: Geospatial Emergency Resource Recommendation
    Matches incident coordinates and assistance requirements to nearby facilities.
    """
    def __init__(self):
        self.default_radius_km = settings.FACILITY_SEARCH_RADIUS_KM

    def get_category_recommendations(
        self,
        disaster_category: str,
        assistance_needs: Optional[Dict[str, bool]] = None
    ) -> List[str]:
        """Determine relevant facility categories based on incident details."""
        categories = set()
        
        # Map based on explicit assistance needs
        if assistance_needs:
            if assistance_needs.get("medical"):
                categories.add("Hospital")
            if assistance_needs.get("fire"):
                categories.add("Fire Station")
            if assistance_needs.get("police"):
                categories.add("Police Station")
            if assistance_needs.get("shelter") or assistance_needs.get("rescue"):
                categories.add("Relief Shelter")
                categories.add("Hospital")

        # Map based on disaster category
        cat_lower = (disaster_category or "").lower()
        if "fire" in cat_lower:
            categories.add("Fire Station")
            categories.add("Hospital")
        elif "flood" in cat_lower:
            categories.add("Relief Shelter")
            categories.add("Hospital")
        elif "landslide" in cat_lower:
            categories.add("Hospital")
            categories.add("Relief Shelter")
            categories.add("Police Station")
        elif "storm" in cat_lower:
            categories.add("Relief Shelter")
            categories.add("Hospital")

        # Default fallback
        if not categories:
            categories = {"Hospital", "Fire Station", "Police Station", "Relief Shelter"}

        return list(categories)

    def load_sample_facilities(self) -> List[Dict[str, Any]]:
        """Load demonstration facility dataset with verified metadata."""
        if os.path.exists(SAMPLE_FACILITIES_FILE):
            try:
                with open(SAMPLE_FACILITIES_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                print(f"Error loading sample facilities: {e}")
        return []

    def recommend_facilities(
        self,
        latitude: float,
        longitude: float,
        all_facilities: List[Dict[str, Any]],
        filter_category: Optional[str] = None,
        max_radius_km: float = 25.0,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        Lookup nearby facilities, calculate Haversine distance,
        and return sorted results.
        """
        results = []
        for fac in all_facilities:
            f_cat = fac.get("category")
            if filter_category and f_cat.lower() != filter_category.lower():
                continue

            f_lat = float(fac.get("latitude", 0.0))
            f_lon = float(fac.get("longitude", 0.0))
            dist = calculate_haversine_distance(latitude, longitude, f_lat, f_lon)

            if dist <= max_radius_km:
                fac_copy = dict(fac)
                fac_copy["distance_km"] = round(dist, 2)
                results.append(fac_copy)

        # Sort by distance ascending
        results.sort(key=lambda x: x["distance_km"])
        return results[:limit]

facility_matcher = FacilityMatcher()
