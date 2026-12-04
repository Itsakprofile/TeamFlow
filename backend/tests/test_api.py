from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to TeamFlow API"
    }


def test_database_connection():
    response = client.get("/db-check")

    assert response.status_code == 200
    assert response.json()["status"] == "success"
    assert response.json()["database"] == "teamflow_db"


def test_api_documentation():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "paths" in response.json()


def test_auth_routes_exist():
    response = client.get("/openapi.json")
    paths = response.json()["paths"]

    assert "/auth/register" in paths
    assert "/auth/login" in paths
    assert "/auth/me" in paths