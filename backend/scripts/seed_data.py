import os
import sys
import json
from datetime import datetime, timezone, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.database.session import Base, engine, SessionLocal
from app.models.user import User
from app.models.report import Report
from app.models.facility import Facility
from app.models.duplicate import DuplicateCandidate
from app.models.history import StatusHistory
from app.models.model_run import ModelRun
from app.core.security import get_password_hash
from app.ml.classifier import classifier_service
from app.ml.extractor import extract_information
from app.ml.duplicate_detector import duplicate_service
from app.geospatial.haversine import calculate_haversine_distance

def seed_all():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Users (Citizen, Admin, Emergency Authority)
        print("Seeding demo users...")
        users_to_seed = [
            {
                "full_name": "Rohan Sharma (Citizen)",
                "email": "citizen@resqmap.org",
                "phone": "+91 98765 43210",
                "password_hash": get_password_hash("Citizen@123"),
                "role": "citizen"
            },
            {
                "full_name": "Dr. Ananya Rao (Disaster Review Officer)",
                "email": "admin@resqmap.org",
                "phone": "+91 98765 11111",
                "password_hash": get_password_hash("Admin@123"),
                "role": "admin"
            },
            {
                "full_name": "Capt. Vikram Singh (Emergency Authority)",
                "email": "authority@resqmap.org",
                "phone": "+91 98765 22222",
                "password_hash": get_password_hash("Authority@123"),
                "role": "emergency_authority"
            }
        ]

        seeded_users = {}
        for u_data in users_to_seed:
            existing = db.query(User).filter(User.email == u_data["email"]).first()
            if not existing:
                u = User(**u_data)
                db.add(u)
                db.commit()
                db.refresh(u)
                seeded_users[u.role] = u
            else:
                seeded_users[existing.role] = existing

        # 2. Seed Facilities from sample_facilities.json
        print("Seeding facilities...")
        facilities_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "datasets", "sample_facilities.json")
        if os.path.exists(facilities_file):
            with open(facilities_file, "r", encoding="utf-8") as f:
                facs_data = json.load(f)
                for f_item in facs_data:
                    existing_fac = db.query(Facility).filter(Facility.name == f_item["name"]).first()
                    if not existing_fac:
                        fac_obj = Facility(
                            name=f_item["name"],
                            category=f_item["category"],
                            address=f_item.get("address"),
                            latitude=f_item["latitude"],
                            longitude=f_item["longitude"],
                            source=f_item.get("source", "Local Verified")
                        )
                        db.add(fac_obj)
            db.commit()

        # 3. Seed Demonstrative Disaster Reports
        print("Seeding demonstration reports with ML analysis & status histories...")
        reports_data = [
            {
                "report_id": "RPT-20261124-0001",
                "description": "Severe flood water entering residential colony near Bellandur lake. Ground floors submerged, elderly residents stranded and need immediate boat rescue.",
                "user_category": "Flood",
                "latitude": 12.9352,
                "longitude": 77.6744,
                "location_text": "Bellandur Lake North Gate, Bangalore",
                "status": "Verified",
                "priority": "Critical",
                "admin_notes": "Ground verification confirmed by local ward officer. Water level approximately 3.5 ft.",
                "created_offset_hours": -5
            },
            {
                "report_id": "RPT-20261124-0002",
                "description": "Heavy flood waters entering houses near Bellandur lake overflow. Families trapped on terrace.",
                "user_category": "Flood",
                "latitude": 12.9360,
                "longitude": 77.6755,
                "location_text": "Near Bellandur lake canal",
                "status": "Pending Review",
                "priority": "High",
                "admin_notes": None,
                "created_offset_hours": -2
            },
            {
                "report_id": "RPT-20261124-0003",
                "description": "Massive fire broken out in commercial warehouse storing chemicals. Thick toxic black smoke billowing into adjacent residential apartments.",
                "user_category": "Fire",
                "latitude": 12.9750,
                "longitude": 77.6080,
                "location_text": "MG Road Commercial Enclave",
                "status": "Assistance Identified",
                "priority": "High",
                "admin_notes": "Central fire station alerted. Nearby clinics placed on notice for respiratory distress patients.",
                "created_offset_hours": -8
            },
            {
                "report_id": "RPT-20261124-0004",
                "description": "Hillside mudslide collapsed onto the highway near valley bend. Large boulders blocking vehicle movement completely. Three cars stranded.",
                "user_category": "Landslide",
                "latitude": 13.0100,
                "longitude": 77.5800,
                "location_text": "North Hill Bypass Ghat Road",
                "status": "Needs More Information",
                "priority": "Medium",
                "admin_notes": "Requested reporting citizen to confirm if anyone is trapped inside the vehicles.",
                "created_offset_hours": -12
            },
            {
                "report_id": "RPT-20261124-0005",
                "description": "Violent cyclonic storm winds tore down large banyan tree and electric transformer. Live high voltage wire sparking on wet street, road cut off.",
                "user_category": "Storm",
                "latitude": 12.9290,
                "longitude": 77.5830,
                "location_text": "Jayanagar 4th Block Main Road",
                "status": "Verified",
                "priority": "High",
                "admin_notes": "Electricity board emergency line logged ticket #EB-9921.",
                "created_offset_hours": -18
            },
            {
                "report_id": "RPT-20261124-0006",
                "description": "Streetlight timer malfunction causing lights to remain off in park pathway. Minor walking inconvenience.",
                "user_category": "Other",
                "latitude": 12.9600,
                "longitude": 77.6000,
                "location_text": "Cubbon Park East Jogging Track",
                "status": "Rejected",
                "priority": "Low",
                "admin_notes": "Not a disaster emergency. Routed to municipal public works department.",
                "created_offset_hours": -24
            }
        ]

        citizen_user = seeded_users.get("citizen")
        admin_user = seeded_users.get("admin")

        db_reports = []
        for r_item in reports_data:
            existing_rpt = db.query(Report).filter(Report.report_id == r_item["report_id"]).first()
            if not existing_rpt and citizen_user:
                # ML inference & NLP extraction
                pred_res = classifier_service.predict(r_item["description"])
                extracted = extract_information(r_item["description"])

                created_dt = datetime.now(timezone.utc) + timedelta(hours=r_item["created_offset_hours"])

                rpt = Report(
                    report_id=r_item["report_id"],
                    user_id=citizen_user.id,
                    description=r_item["description"],
                    user_category=r_item["user_category"],
                    predicted_category=pred_res.get("predicted_category"),
                    model_score=pred_res.get("model_score"),
                    latitude=r_item["latitude"],
                    longitude=r_item["longitude"],
                    location_text=r_item["location_text"],
                    extracted_entities={"locations": extracted["locations"], "urgency": extracted["urgency_indicators"]},
                    assistance_needs=extracted["assistance_needs"],
                    status=r_item["status"],
                    priority=r_item["priority"],
                    admin_notes=r_item["admin_notes"],
                    created_at=created_dt,
                    updated_at=created_dt
                )
                db.add(rpt)
                db.commit()
                db.refresh(rpt)
                db_reports.append(rpt)

                # Record Model Run
                run = ModelRun(
                    report_id=rpt.id,
                    model_version=pred_res.get("model_version", "1.0.0"),
                    predicted_label=pred_res.get("predicted_category", "Other"),
                    model_score=pred_res.get("model_score", 0.0),
                    created_at=created_dt
                )
                db.add(run)

                # Status History
                hist_initial = StatusHistory(
                    report_id=rpt.id,
                    changed_by=citizen_user.id,
                    old_status=None,
                    new_status="Pending Review",
                    note="Initial report submission by citizen.",
                    changed_at=created_dt
                )
                db.add(hist_initial)

                if rpt.status != "Pending Review" and admin_user:
                    hist_review = StatusHistory(
                        report_id=rpt.id,
                        changed_by=admin_user.id,
                        old_status="Pending Review",
                        new_status=rpt.status,
                        note=rpt.admin_notes or f"Updated status to {rpt.status}",
                        changed_at=created_dt + timedelta(minutes=45)
                    )
                    db.add(hist_review)

                db.commit()

        # 4. Check & record duplicate pair for demonstrative reports RPT-1 and RPT-2
        rpt1 = db.query(Report).filter(Report.report_id == "RPT-20261124-0001").first()
        rpt2 = db.query(Report).filter(Report.report_id == "RPT-20261124-0002").first()
        if rpt1 and rpt2:
            existing_dup = db.query(DuplicateCandidate).filter(
                DuplicateCandidate.report_id == rpt2.id,
                DuplicateCandidate.candidate_report_id == rpt1.id
            ).first()
            if not existing_dup:
                dist = calculate_haversine_distance(rpt2.latitude, rpt2.longitude, rpt1.latitude, rpt1.longitude)
                dup = DuplicateCandidate(
                    report_id=rpt2.id,
                    candidate_report_id=rpt1.id,
                    text_similarity=0.78,
                    distance_km=dist,
                    time_gap_minutes=180.0,
                    review_status="Pending"
                )
                db.add(dup)
                db.commit()

        print("Seeding completed successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    seed_all()
