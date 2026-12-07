# ResQMap System Architecture

## 1. High-Level Architectural Overview

ResQMap is built as a multi-tier, decoupled decision-support platform designed for disaster management, natural language information extraction, and emergency resource recommendation.

```
+----------------------------------------------------------------------------------+
|                                CLIENT LAYER (React.js)                            |
|  - Citizen Reporting Portal          - Officer Verification Command Center        |
|  - Interactive Leaflet Geospatial    - Simulated Emergency Operations Desk        |
+----------------------------------------+-----------------------------------------+
                                         | REST APIs (JSON / JWT Bearer)
                                         v
+----------------------------------------------------------------------------------+
|                              APPLICATION LAYER (FastAPI)                         |
|  - Auth & RBAC Security Middleware    - Incident Lifecycle & Audit Service        |
|  - Pydantic Validation & Serialization - Centralized Exception Handling           |
+-------------------+--------------------+--------------------+--------------------+
                    |                    |                    |
                    v                    v                    v
+-----------------------+ +-----------------------+ +------------------------------+
|   AI & ML SUBSYSTEM   | | GEOSPATIAL SUBSYSTEM  | |       PERSISTENCE LAYER      |
| - Text Preprocessing  | | - Haversine Distance  | | - PostgreSQL / SQLite        |
| - TF-IDF Vectorizer   | | - Resource Matcher    | | - SQLAlchemy ORM             |
| - Linear Support      | | - OpenStreetMap       | | - Alembic Migrations         |
|   Vector Machine      | |   Overpass API Client | | - Relational Integrity       |
| - Logistic Regression | | - Local Fallback DB   | | - Status History Log         |
| - Spatiotemporal      | +-----------------------+ +------------------------------+
|   Duplicate Engine    |
| - NLP Entity Needs    |
|   Extractor           |
+-----------------------+
```

## 2. Core Modules Description

### Module 1: Text Preprocessing & Cleaning
- Standardizes user descriptions by handling non-ASCII artifacts, casing normalization, and whitespace cleanup.
- Carefully preserves semantic negation words (`not`, `no`, `without`, `never`) and disaster indicators.

### Module 2: Supervised Disaster Classification
- Implements TF-IDF vectorization with 1-2 ngrams.
- Trains and empirically compares **Logistic Regression** and **Linear Support Vector Machine (LinearSVC)** with probability calibration.
- Automatically selects the best-performing model based on cross-validated F1-score.
- Flags predictions with low confidence or margin as "Uncertain / Other" to avoid false assertions.

### Module 3: NLP Information & Needs Extraction
- Uses rule-based regex parsing and keyword lexicon matching to detect:
  - Locations and landmarks (e.g., junctions, lakes, roads, wards).
  - Immediate life-safety assistance needs: Medical, Shelter, Rescue, Fire Response, Police / Security, Road Access blockage.

### Module 4: Spatiotemporal Duplicate Detection
- Combines TF-IDF cosine similarity of report text, geographic distance (Haversine formula in km), and timestamp delta (minutes).
- Evaluates candidate pairs against tunable thresholds.
- Presents potential duplicates to human administrators without premature automatic deletion or merging.

### Module 5: Geospatial Emergency Resource Recommendation
- Uses the incident coordinates to query nearby infrastructure (Hospitals, Fire Stations, Police Stations, Relief Shelters).
- Computes straight-line Haversine distances and sorts results ascending.
- Connects to OpenStreetMap Overpass API with resilient fallback to local verified facility dataset.
