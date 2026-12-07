import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_admin_login_success():
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@resqmap.org", "password": "Admin@123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "admin"

def test_citizen_login_success():
    response = client.post(
        "/api/auth/login",
        json={"email": "citizen@resqmap.org", "password": "Citizen@123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "citizen"

def test_invalid_login():
    response = client.post(
        "/api/auth/login",
        json={"email": "nonexistent@resqmap.org", "password": "WrongPassword!"}
    )
    assert response.status_code == 401
