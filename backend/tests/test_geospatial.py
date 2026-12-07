import pytest
from app.geospatial.haversine import calculate_haversine_distance
from app.geospatial.facility_matcher import facility_matcher

def test_haversine_distance():
    # Distance between Bangalore Central (12.9716, 77.5946) and Indiranagar (12.9784, 77.6408)
    # Approx 5.0 km
    dist = calculate_haversine_distance(12.9716, 77.5946, 12.9784, 77.6408)
    assert 4.0 <= dist <= 6.0

def test_facility_recommendation_sorting():
    facs = [
        {"id": 1, "name": "Medium Hospital", "category": "Hospital", "latitude": 13.05, "longitude": 77.59},
        {"id": 2, "name": "Near Hospital", "category": "Hospital", "latitude": 12.98, "longitude": 77.60},
    ]
    recs = facility_matcher.recommend_facilities(12.97, 77.59, facs, filter_category="Hospital", max_radius_km=25.0)
    assert len(recs) == 2
    assert recs[0]["name"] == "Near Hospital"
    assert recs[0]["distance_km"] < recs[1]["distance_km"]
