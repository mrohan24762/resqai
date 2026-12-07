import requests
from typing import List, Dict, Any
from app.core.config import settings

class OverpassClient:
    """
    OpenStreetMap Overpass API client for querying real emergency infrastructure.
    Includes timeout, fallback, and rate limit resilience.
    """
    def __init__(self, endpoint_url: str = settings.OVERPASS_URL):
        self.endpoint_url = endpoint_url
        self.timeout = 8.0 # seconds

    def query_amenities_nearby(
        self,
        latitude: float,
        longitude: float,
        radius_meters: int = 10000
    ) -> List[Dict[str, Any]]:
        """
        Query Overpass API for hospitals, fire stations, and police stations.
        Returns parsed list of facilities or empty list on failure.
        """
        # Overpass QL query
        query = f"""
        [out:json][timeout:10];
        (
          node["amenity"="hospital"](around:{radius_meters},{latitude},{longitude});
          node["amenity"="clinic"](around:{radius_meters},{latitude},{longitude});
          node["amenity"="fire_station"](around:{radius_meters},{latitude},{longitude});
          node["amenity"="police"](around:{radius_meters},{latitude},{longitude});
          node["social_facility"="shelter"](around:{radius_meters},{latitude},{longitude});
        );
        out body 15;
        >;
        out skel qt;
        """

        try:
            resp = requests.post(
                self.endpoint_url,
                data={"data": query},
                timeout=self.timeout,
                headers={"User-Agent": "ResQMap-Academic-Prototype/1.0"}
            )
            if resp.status_code == 200:
                data = resp.json()
                facilities = []
                for element in data.get("elements", []):
                    tags = element.get("tags", {})
                    amenity = tags.get("amenity") or tags.get("social_facility")
                    name = tags.get("name") or f"Emergency Service ({amenity})"
                    
                    cat = "Relief Shelter"
                    if amenity in ("hospital", "clinic"):
                        cat = "Hospital"
                    elif amenity == "fire_station":
                        cat = "Fire Station"
                    elif amenity == "police":
                        cat = "Police Station"

                    address = tags.get("addr:street") or tags.get("addr:city") or "OpenStreetMap Coordinates"

                    facilities.append({
                        "name": name,
                        "category": cat,
                        "address": address,
                        "latitude": element.get("lat"),
                        "longitude": element.get("lon"),
                        "source": "OpenStreetMap Live"
                    })
                return facilities
        except Exception as e:
            # Graceful fallback; will use local sample facility dataset
            pass

        return []

overpass_client = OverpassClient()
