"""Comprehensive backend & Qiskit Aer tests for QELVORA."""

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_and_honest_modes():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["topic_count"] == 12
    assert data["simulator"] == "qiskit_aer.AerSimulator"
    # Honest mode reporting when env vars are unset
    assert data["auth_mode"] in {"demo_local", "supabase"}


def test_all_12_topics_present():
    resp = client.get("/api/topics")
    assert resp.status_code == 200
    topics = resp.json()["topics"]
    assert len(topics) == 12
    ids = [t["id"] for t in topics]
    assert "superposition" in ids
    assert "quantum-entanglement" in ids
    assert "cnot-gate" in ids
    assert "quantum-fourier-transform" in ids
    for t in topics:
        assert t["introduction"]
        assert t["math_representation"]
        assert t["real_world_analogy"]
        assert len(t["learning_objectives"]) >= 3
        assert t["practical_example"]["starter_code"]
        assert len(t["quiz"]["options"]) >= 2


def test_auth_and_progress_flow():
    # Register a unique student
    email = "pytest_quantum@qelvora.ai"
    reg = client.post(
        "/api/auth/register",
        json={"email": email, "password": "password123", "full_name": "Test Student"},
    )
    if reg.status_code == 400:
        # Already exists from earlier test run
        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": "password123"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
    else:
        assert reg.status_code == 200
        token = reg.json()["access_token"]

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == email

    upd = client.post(
        "/api/progress/update",
        headers={"Authorization": f"Bearer {token}"},
        json={"current_topic": "superposition", "mark_lesson_complete": "superposition"},
    )
    assert upd.status_code == 200
    assert "superposition" in upd.json()["progress"]["completed_lessons"]

    # Lab presets endpoint
    presets = client.get("/api/lab/presets")
    assert presets.status_code == 200
    assert len(presets.json()["presets"]) == 5

    # Quiz progress saving
    q_upd = client.post(
        "/api/progress/update",
        headers={"Authorization": f"Bearer {token}"},
        json={"quiz_topic_id": "superposition", "quiz_selected_index": 1, "quiz_correct": True},
    )
    assert q_upd.status_code == 200
    assert q_upd.json()["progress"]["quiz_scores"]["superposition"]["correct"] is True


def test_qiskit_aer_superposition_and_bell_state():
    # Experiment A: Single Qubit Superposition
    sup_code = (
        "from qiskit import QuantumCircuit\n"
        "qc = QuantumCircuit(1, 1)\n"
        "qc.h(0)\n"
        "qc.measure(0, 0)\n"
    )
    res_a = client.post(
        "/api/simulator/run",
        json={"topic_id": "superposition", "code": sup_code, "shots": 1000},
    )
    assert res_a.status_code == 200
    sim_a = res_a.json()["simulation"]
    assert sim_a["shots"] == 1000
    assert sum(sim_a["counts"].values()) == 1000
    assert set(sim_a["counts"].keys()).issubset({"0", "1"})
    assert "h" in sim_a["gates"]
    assert res_a.json()["initial_analysis"]["is_consistent_with_expected"] is True

    # Experiment B: Bell State Entanglement
    bell_code = (
        "from qiskit import QuantumCircuit\n"
        "qc = QuantumCircuit(2, 2)\n"
        "qc.h(0)\n"
        "qc.cx(0, 1)\n"
        "qc.measure([0, 1], [0, 1])\n"
    )
    res_b = client.post(
        "/api/simulator/run",
        json={"topic_id": "bell-state", "code": bell_code, "shots": 1000},
    )
    assert res_b.status_code == 200
    sim_b = res_b.json()["simulation"]
    assert sum(sim_b["counts"].values()) == 1000
    # Bell state |Phi+> only yields '00' and '11'
    assert set(sim_b["counts"].keys()).issubset({"00", "11"})
    assert res_b.json()["initial_analysis"]["is_consistent_with_expected"] is True


def test_sandbox_blocks_unsafe_code():
    malicious_codes = [
        "import os\nprint(os.getcwd())",
        "open('secret.txt', 'w')",
        "__import__('subprocess').run(['dir'])",
        "while True:\n    pass",
    ]
    for code in malicious_codes:
        resp = client.post(
            "/api/simulator/run",
            json={"topic_id": "superposition", "code": code, "shots": 100},
        )
        assert resp.status_code == 400
        assert resp.json()["detail"]["error_type"] == "validation_error"


def test_analyzer_statistical_randomness_and_ai_fallback():
    # 516 / 484 on 1000 shots must NOT be marked as a failure even if student clicked "different"
    resp = client.post(
        "/api/analyze",
        json={
            "topic_id": "superposition",
            "shots": 1000,
            "counts": {"0": 516, "1": 484},
            "probabilities": {"0": 0.516, "1": 0.484},
            "gates": ["h"],
            "num_qubits": 1,
            "theoretical_circuit_probabilities": {"0": 0.5, "1": 0.5},
            "user_choice": "different",
        },
    )
    assert resp.status_code == 200
    analysis = resp.json()["analysis"]
    assert analysis["is_consistent_with_expected"] is True
    assert analysis["is_valid_probabilistic_result"] is True

    # AI 10-point explanation in English + Telugu
    exp = client.post(
        "/api/ai/explain",
        json={
            "topic_id": "bell-state",
            "topic_title": "Bell State",
            "code": "qc = QuantumCircuit(2,2)\nqc.h(0)\nqc.cx(0,1)\nqc.measure([0,1],[0,1])",
            "gates": ["h", "cx"],
            "num_qubits": 2,
            "shots": 1000,
            "expected_distribution": {"00": 0.5, "11": 0.5},
            "actual_counts": {"00": 495, "11": 505},
            "actual_probabilities": {"00": 0.495, "11": 0.505},
            "language": "both",
        },
    )
    assert exp.status_code == 200
    edata = exp.json()
    assert len(edata["english"]) == 10
    assert len(edata["telugu"]) == 10

    # AI Chat
    chat = client.post(
        "/api/ai/chat",
        json={
            "message": "Why did my measurement result change?",
            "language": "en",
            "context": {"topic_id": "superposition", "shots": 1000, "actual_counts": {"0": 512, "1": 488}},
            "history": [],
        },
    )
    assert chat.status_code == 200
    assert "probabilistic" in chat.json()["reply"].lower() or "shots" in chat.json()["reply"].lower()
