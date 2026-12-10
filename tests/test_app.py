import copy
import pytest
from fastapi.testclient import TestClient
from src.app import app, activities

@pytest.fixture(autouse=True)
def reset_activities():
    snapshot = copy.deepcopy(activities)
    yield
    activities.clear()
    activities.update(snapshot)

client = TestClient(app)

def test_get_activities():
    # Arrange
    # (default activities fixture)
    # Act
    response = client.get("/activities")
    # Assert
    assert response.status_code == 200
    data = response.json()
    assert "Chess Club" in data
    assert len(data) >= 9

def test_signup_for_activity_success():
    # Arrange
    email = "newstudent@mergington.edu"
    # Act
    response = client.post("/activities/Basketball%20Team/signup", params={"email": email})
    # Assert
    assert response.status_code == 200
    assert email in activities["Basketball Team"]["participants"]

def test_signup_duplicate_rejected():
    # Arrange
    email = "michael@mergington.edu"
    # Act
    response = client.post("/activities/Chess%20Club/signup", params={"email": email})
    # Assert
    assert response.status_code == 400

def test_unregister_success():
    # Arrange
    email = "michael@mergington.edu"
    # Act
    response = client.delete("/activities/Chess%20Club/unregister", params={"email": email})
    # Assert
    assert response.status_code == 200
    assert email not in activities["Chess Club"]["participants"]
