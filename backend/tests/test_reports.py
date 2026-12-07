import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_reports_access_and_filtering():
    # Login as citizen
    login_res = client.post(
        "/api/auth/login",
        json={"email": "citizen@resqmap.org", "password": "Citizen@123"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fetch reports
    res = client.get("/api/reports", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "reports" in data
    assert "total" in data

def test_admin_dashboard_metrics():
    # Login as admin
    login_res = client.post(
        "/api/auth/login",
        json={"email": "admin@resqmap.org", "password": "Admin@123"}
    )
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fetch admin dashboard
    res = client.get("/api/admin/dashboard", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "stats" in data
    assert data["stats"]["total_reports"] >= 6
    assert "category_distribution" in data

def test_submit_report_end_to_end():
    login_res = client.post(
        "/api/auth/login",
        json={"email": "citizen@resqmap.org", "password": "Citizen@123"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/reports",
        headers=headers,
        data={
            "description": "Severe flood water rising near Central Bridge, stranded people need rescue boat.",
            "user_category": "Flood",
            "latitude": "12.9716",
            "longitude": "77.5946",
            "location_text": "Central Bridge Test Zone"
        }
    )
    assert res.status_code == 201
    data = res.json()
    assert data["status"] == "Pending Review"
    assert data["predicted_category"] is not None
    assert data["assistance_needs"]["rescue"] is True

