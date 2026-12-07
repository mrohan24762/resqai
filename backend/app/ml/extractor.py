import re
from typing import Dict, Any, List

# Vocabulary rules for assistance needs
ASSISTANCE_KEYWORDS = {
    "medical": [
        "injured", "wound", "bleeding", "casualty", "casualties", "ambulance", 
        "doctor", "hospital", "fracture", "medic", "burn", "unconscious", "first aid"
    ],
    "shelter": [
        "displaced", "homeless", "roof blown", "house collapsed", "submerged house", 
        "temporary shelter", "evacuated", "relief camp", "tents", "nowhere to stay"
    ],
    "rescue": [
        "trapped", "stranded", "under rubble", "stuck", "marooned", "water level rising",
        "elderly trapped", "children stranded", "boat rescue", "evacuation needed"
    ],
    "fire": [
        "flames", "blaze", "fire", "smoke", "burning", "lpg cylinder", "explosion", 
        "wildfire", "spark", "gas leak"
    ],
    "police": [
        "looting", "theft", "violence", "crowd control", "stampede", "traffic block",
        "chaos", "law and order", "security"
    ],
    "road_access": [
        "road blocked", "bridge collapsed", "tree fallen", "debris on road", 
        "landslide blocked", "highway cut off", "inaccessible", "traffic stalled"
    ]
}

# Location marker indicators
LOCATION_INDICATORS = [
    r"near\s+([A-Za-z0-9\s]+?)(?:,|\.|\s+and|\s+in|\s+near|\s+at|$)",
    r"at\s+([A-Za-z0-9\s]+?)(?:,|\.|\s+and|\s+in|\s+near|\s+at|$)",
    r"in\s+([A-Za-z0-9\s]+?)(?:,|\.|\s+and|\s+in|\s+near|\s+at|$)",
    r"around\s+([A-Za-z0-9\s]+?)(?:,|\.|\s+and|\s+in|\s+near|\s+at|$)",
    r"(?:sector|block|ward|street|road|bridge|junction|nagar|colony|highway)\s+[A-Za-z0-9\-]+"
]

def extract_information(text: str) -> Dict[str, Any]:
    """
    Module 3: Information Extraction
    Extracts assistance needs, potential location phrases, and key incident entities.
    Returns structured data without inventing facts.
    """
    if not text:
        return {
            "locations": ["Unknown"],
            "assistance_needs": {k: False for k in ASSISTANCE_KEYWORDS},
            "key_phrases": [],
            "urgency_indicators": []
        }

    lower_text = text.lower()
    
    # 1. Assistance Needs Extraction
    needs = {}
    for need_type, keywords in ASSISTANCE_KEYWORDS.items():
        matched = any(re.search(rf"\b{re.escape(kw)}\b", lower_text) for kw in keywords)
        needs[need_type] = matched

    # 2. Location mentions extraction
    found_locations = []
    for pattern in LOCATION_INDICATORS:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for m in matches:
            loc_candidate = m.group(0).strip(" ,.-")
            if loc_candidate and len(loc_candidate) > 2 and loc_candidate.lower() not in {"the", "a", "an", "this", "that"}:
                if loc_candidate not in found_locations:
                    found_locations.append(loc_candidate)

    if not found_locations:
        found_locations = ["Unknown"]

    # 3. Urgency indicators
    urgency_terms = ["urgent", "immediately", "critical", "danger", "emergency", "life threatening", "sos"]
    found_urgency = [term for term in urgency_terms if term in lower_text]

    return {
        "locations": found_locations[:5],
        "assistance_needs": needs,
        "urgency_indicators": found_urgency,
        "note": "Extracted algorithmically. Requires human administrative verification."
    }
