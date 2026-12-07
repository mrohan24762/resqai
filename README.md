# ResQMap: AI-Based Disaster Information Extraction & Geospatial Emergency Resource Recommendation System

**Final-Year BE Computer Science & Engineering (Artificial Intelligence and Machine Learning) Capstone Project**

---

> **Academic Prototype Disclaimer:**
> This platform is an academic disaster information and decision-support prototype. AI-generated classifications and extracted information require human administrative verification. Mapped emergency facilities may not reflect real-time live bed availability or surge capacity. This application does not replace official emergency response hotlines (e.g., 112 / 911) and does not automatically dispatch government rescue teams.

---

## 1. Project Introduction
During natural and anthropogenic disasters, citizen reports arrive in high volumes through varied communication channels. These raw descriptions are often unstructured, fragmented, and geographically dispersed. **ResQMap** is an end-to-end full-stack web application that leverages Natural Language Processing (NLP), Supervised Machine Learning, Spatiotemporal duplicate detection, and Geospatial algorithms to process citizen reports, extract immediate assistance requirements, detect duplicate submissions, and recommend the nearest verified emergency response facilities.

## 2. Problem Statement
Emergency response desks face critical information triage bottlenecks:
1. Citizen reports are unstructured narrative text with differing levels of urgency and vocabulary.
2. Multiple citizens often report the same incident, leading to duplicate records and fragmented responder assignments.
3. Matching an incident to appropriate local emergency facilities (trauma centers, fire brigades, relief camps) requires manual geographic calculation.
4. Unverified reports can misallocate scarce emergency services without human oversight.

## 3. Objectives
- Provide an intuitive citizen incident reporting interface with GPS and interactive map geolocation.
- Classify disaster categories using a supervised machine learning pipeline (TF-IDF + Calibrated Linear SVM).
- Extract location mentions and critical life-safety assistance needs using NLP.
- Detect spatiotemporal duplicate candidate reports using TF-IDF Cosine similarity and Haversine distance.
- Recommend and rank nearby emergency facilities (Hospitals, Fire Stations, Police, Shelters).
- Implement an authorized review dashboard for disaster management officers to verify, prioritize, and log audit history.
- Provide a simulated Emergency Authority operational view for responder coordination.

---

## 4. Key Features

### For Citizens / Public Users:
- User registration and JWT-authenticated session management.
- Incident reporting with category selection (`Flood`, `Fire`, `Landslide`, `Storm`, `Other`).
- Interactive Leaflet map coordinate picker with "Use My Location" GPS button and manual coordinate overrides.
- Optional incident photograph upload.
- Automated unique tracking code generation (e.g. `RPT-20261124-ABCD`).
- Immediate AI inference preview (predicted category and detected assistance needs).
- Personal report tracking with chronological status history.
- Geospatial display of nearby recommended emergency facilities with distances.

### For Administrators / Disaster Review Officers:
- Comprehensive metrics dashboard (total reports, pending verification, high priority, category distribution).
- Master report management table with keyword search, category, priority, status filters, and pagination.
- Review workspace:
  - Inspection of citizen narrative and uploaded incident photos.
  - Review of AI model prediction and confidence score.
  - Review of NLP extracted assistance needs.
  - Identification of potential duplicate candidates with text similarity percentage, geographic distance (km), and time gap (mins).
  - Review actions: **Verify**, **Reject** (with mandatory reason), **Request More Information** (with mandatory reason), **Mark Duplicate**.
  - Priority triage: `Low`, `Medium`, `High`, `Critical`.
  - Internal private administrative notes.
  - Full audit trail recorded in `status_history`.
- Live empirical AI/ML model evaluation dashboard (Confusion Matrix, Precision, Recall, F1, and model comparison).

### For Simulated Emergency Authorities:
- Filtered operational view displaying only officer-verified incidents.
- Tactical priority badges and location coordinates.
- Suggested nearest responder units (Haversine formula).
- Internal coordination log.

---

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React.js 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, React Leaflet, Leaflet |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy ORM, Uvicorn, Passlib (bcrypt), PyJWT |
| **Database** | PostgreSQL / SQLite (zero-config local dev switch), Alembic Migrations |
| **AI / Machine Learning** | Scikit-learn, Pandas, NumPy, Joblib, TF-IDF Vectorizer, Linear Support Vector Machine (LinearSVC), CalibratedClassifierCV, Logistic Regression, Cosine Similarity |
| **NLP Subsystem** | Regular expressions, semantic negation preservation, assistance needs keyword lexicon |
| **Geospatial Engine** | OpenStreetMap (OSM), React-Leaflet, Haversine formula, Overpass API client, local verified fallback dataset |
| **DevOps / Testing** | Pytest, Docker, Docker Compose, Git |

---

## 6. System Architecture

```
[ Citizens / Admins / Authorities ]
               │
               ▼ (Browser)
   React.js 18 + Vite (Tailwind CSS)
   - Interactive Leaflet Maps
   - Responsive Dashboard UI
               │
               ▼ REST APIs (JSON / JWT)
   FastAPI (Python 3.12 Application Server)
   ├── /api/auth       - Authentication & Role RBAC
   ├── /api/reports    - Incident reporting & review lifecycle
   ├── /api/facilities - Geospatial facility recommendation
   ├── /api/admin      - Dashboards & Empirical Model Evaluation
   └── /api/authority  - Simulated operations coordination
               │
   ┌───────────┴───────────────────────────────┐
   ▼                                           ▼
AI / ML Pipeline                          Database Layer
├── Preprocessor (negation-aware)         ├── PostgreSQL / SQLite
├── TF-IDF Vectorizer                     ├── SQLAlchemy ORM Models
├── Linear SVM (Calibrated)               │   (users, reports, facilities,
├── NLP Needs Extractor                   │    duplicate_candidates,
└── Spatiotemporal Duplicate Detector     │    status_history, model_runs)
                                          └── Status Audit Logging
```

---

## 7. Project Directory Structure

```
disaster-management-system/
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, MapLocationPicker, ProtectedRoute
│   │   ├── context/          # AuthContext (JWT management & RBAC)
│   │   ├── pages/            # 14 complete application pages
│   │   ├── services/         # Axios API client & interceptors
│   │   ├── App.jsx           # Application routing
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # Tailwind & Leaflet styles
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── app/
│   │   ├── api/              # FastAPI Routers (auth, reports, facilities, admin, authority)
│   │   ├── core/             # Configuration, JWT security, password hashing
│   │   ├── database/         # SQLAlchemy engine, session maker, base
│   │   ├── models/           # User, Report, Facility, DuplicateCandidate, StatusHistory, ModelRun
│   │   ├── schemas/          # Pydantic request/response validation schemas
│   │   ├── ml/               # Text preprocessor, classifier, extractor, duplicate detector
│   │   ├── geospatial/       # Haversine distance, facility matcher, Overpass API client
│   │   └── main.py           # FastAPI application entry point & CORS
│   ├── datasets/             # Labeled training dataset (disaster_reports.csv) & sample facilities
│   ├── trained_models/       # Saved joblib classifier & evaluation_report.json
│   ├── uploads/              # Uploaded incident images
│   ├── scripts/              # train_model.py, evaluate_model.py, seed_data.py
│   ├── tests/                # Automated pytest unit & integration tests
│   ├── Dockerfile
│   └── requirements.txt
│
├── docs/
│   ├── architecture.md       # Detailed technical architecture
│   ├── database-design.md    # Relational database schema & ER diagram
│   ├── api-documentation.md  # Complete REST API catalog
│   └── testing-report.md     # Test execution results & benchmarks
│
├── docker-compose.yml        # PostgreSQL, Backend, and Frontend containers
├── .env.example              # Environment configuration template
├── .gitignore
└── README.md
```

---

## 8. Installation & Setup Instructions

### Prerequisites
- Python 3.10+ (Tested on Python 3.12)
- Node.js 18+ (Tested on Node.js 24)
- npm 9+
- Git

### Step 1: Clone or Navigate to Project
```bash
cd "C:\Users\ROHAN\.gemini\antigravity\scratch\disaster-management-system"
```

### Step 2: Backend Setup
```bash
cd backend

# Install Python requirements
pip install -r requirements.txt
pip install email-validator

# Train the ML model (Linear SVM vs Logistic Regression comparison)
python scripts/train_model.py

# Generate empirical evaluation report
python scripts/evaluate_model.py

# Initialize database tables & populate demonstrative seed data
python scripts/seed_data.py
```

### Step 3: Frontend Setup
```bash
cd ../frontend

# Install npm dependencies
npm install

# Test production build
npm run build
```

---

## 9. Running the Application

### Start the Backend Server:
From the `backend` directory:
```bash
uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive Swagger UI Documentation: `http://127.0.0.1:8000/api/docs`
- ReDoc API Documentation: `http://127.0.0.1:8000/api/redoc`

### Start the Frontend Dev Server:
In a separate terminal, from the `frontend` directory:
```bash
npm run dev
```
- Frontend Application URL: `http://localhost:5173`

### (Optional) Run with Docker Compose:
```bash
docker-compose up --build
```

---

## 10. Demo User Accounts

| Role | Email Address | Password | Permissions |
|---|---|---|---|
| **Citizen (Public)** | `citizen@resqmap.org` | `Citizen@123` | Submit reports, track own submissions, view public map |
| **Administrator (Reviewer)** | `admin@resqmap.org` | `Admin@123` | Verify/reject reports, assign priority, review ML & duplicate candidates, view evaluation metrics |
| **Emergency Authority** | `authority@resqmap.org` | `Authority@123` | Simulated coordination desk, view verified incidents & nearest facilities |

*Note: You can also register a new account on the registration page with 1-click role selection.*

---

## 11. Automated Testing Instructions

From the `backend` directory, execute:
```bash
pytest -v
```

All 11 unit & integration tests verify:
- Health check endpoints
- Citizen and Admin authentication and role restrictions
- Text cleaning and negation preservation
- ML classification predictions
- NLP assistance needs extraction
- Haversine straight-line distance accuracy
- Nearest facility ranking
- Report management and administrative triage metrics

---

## 12. Known Limitations & Future Enhancements

### Limitations:
- The current NLP assistance needs extraction uses rule-based keyword matching; complex idioms or sarcasm may be misinterpreted.
- Straight-line Haversine distance does not account for real-time road closures, flooded streets, or traffic delays.
- Live hospital bed availability or fire engine surge capacity is not accessible through public open APIs.

### Future Enhancements:
- Integration with fine-tuned multilingual transformer models (e.g. IndicBERT or RoBERTa) for regional language reports.
- Integration with OpenRouteService or GraphHopper for real-time isochrone and road-network routing.
- Crowdsourced citizen upvoting and multi-source satellite imagery damage verification.
