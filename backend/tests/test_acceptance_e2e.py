"""End-to-end 15-step acceptance test matching Section 17 of QELVORA specification."""

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


def test_full_15_step_acceptance_journey():
    # 1. Open QELVORA & verify built SPA + official uploaded logo
    root = client.get("/")
    assert root.status_code == 200
    assert "QELVORA" in root.text

    logo = client.get("/qelvora-logo.jpg")
    assert logo.status_code == 200
    assert len(logo.content) > 1000

    # 2. Register or log in
    reg = client.post(
        "/api/auth/register",
        json={
            "email": "acceptance_student@qelvora.ai",
            "password": "quantum_pass_123",
            "full_name": "Acceptance Explorer",
        },
    )
    if reg.status_code == 400:
        auth_resp = client.post(
            "/api/auth/login",
            json={"email": "acceptance_student@qelvora.ai", "password": "quantum_pass_123"},
        )
    else:
        auth_resp = reg
    assert auth_resp.status_code == 200
    token = auth_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Open student dashboard (protected endpoint)
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "acceptance_student@qelvora.ai"

    # 4-5. Select Superposition & study learning material
    topics_resp = client.get("/api/topics")
    assert topics_resp.status_code == 200
    topics = topics_resp.json()["topics"]
    assert len(topics) == 12

    sup_resp = client.get("/api/topics/superposition")
    assert sup_resp.status_code == 200
    sup = sup_resp.json()["topic"]
    assert sup["title"] == "Quantum Superposition"
    assert len(sup["learning_objectives"]) >= 3
    assert sup["step_by_step_theory"]

    prog1 = client.post(
        "/api/progress/update",
        headers=headers,
        json={"current_topic": "superposition", "mark_lesson_complete": "superposition"},
    )
    assert prog1.status_code == 200
    assert "superposition" in prog1.json()["progress"]["completed_lessons"]

    # 6-10. Open practical lab, edit and execute Qiskit code on Qiskit Aer, obtain actual results
    edited_code = (
        sup["practical_example"]["starter_code"]
        + "\n# Student verified circuit edit\n"
    )
    sim_resp = client.post(
        "/api/simulator/run",
        headers=headers,
        json={"topic_id": "superposition", "code": edited_code, "shots": 1200},
    )
    assert sim_resp.status_code == 200
    sim_payload = sim_resp.json()
    sim = sim_payload["simulation"]
    assert sim["simulator"] == "qiskit_aer.AerSimulator"
    assert sim["shots"] == 1200
    assert sum(sim["counts"].values()) == 1200
    assert len(sim["circuit_ops"]) >= 2
    assert "h" in sim["gates"]

    # 11. Ask AI to explain the result (English + Telugu)
    explain_resp = client.post(
        "/api/ai/explain",
        json={
            "topic_id": "superposition",
            "topic_title": "Superposition",
            "code": edited_code,
            "gates": sim["gates"],
            "circuit_ops": sim["circuit_ops"],
            "num_qubits": sim["num_qubits"],
            "shots": sim["shots"],
            "expected_distribution": sim_payload["expected_distribution"],
            "actual_counts": sim["counts"],
            "actual_probabilities": sim["probabilities"],
            "theoretical_circuit_probabilities": sim["theoretical_circuit_probabilities"],
            "language": "both",
        },
    )
    assert explain_resp.status_code == 200
    exp = explain_resp.json()
    assert len(exp["english"]) == 10
    assert len(exp["telugu"]) == 10

    # 12-13. Compare expected & actual behavior and select "My result matches my expectation"
    analyze_resp = client.post(
        "/api/analyze",
        headers=headers,
        json={
            "topic_id": "superposition",
            "shots": sim["shots"],
            "counts": sim["counts"],
            "probabilities": sim["probabilities"],
            "gates": sim["gates"],
            "circuit_ops": sim["circuit_ops"],
            "num_qubits": sim["num_qubits"],
            "theoretical_circuit_probabilities": sim["theoretical_circuit_probabilities"],
            "user_choice": "matches",
        },
    )
    assert analyze_resp.status_code == 200
    ana = analyze_resp.json()
    assert ana["analysis"]["is_consistent_with_expected"] is True
    assert "superposition" in ana["progress"]["completed_experiments"]

    # Also verify Experiment B: Bell State Entanglement & Option B mismatch detection
    bell_broken_code = (
        "from qiskit import QuantumCircuit\n"
        "qc = QuantumCircuit(2, 2)\n"
        "qc.h(0)\n"
        "# Missing qc.cx(0, 1)\n"
        "qc.measure([0, 1], [0, 1])\n"
    )
    bell_broken = client.post(
        "/api/simulator/run",
        headers=headers,
        json={"topic_id": "bell-state", "code": bell_broken_code, "shots": 1000},
    )
    assert bell_broken.status_code == 200
    bb_sim = bell_broken.json()["simulation"]
    bb_ana = client.post(
        "/api/analyze",
        headers=headers,
        json={
            "topic_id": "bell-state",
            "shots": 1000,
            "counts": bb_sim["counts"],
            "probabilities": bb_sim["probabilities"],
            "gates": bb_sim["gates"],
            "circuit_ops": bb_sim["circuit_ops"],
            "num_qubits": bb_sim["num_qubits"],
            "theoretical_circuit_probabilities": bb_sim["theoretical_circuit_probabilities"],
            "user_choice": "different",
        },
    )
    assert bb_ana.status_code == 200
    assert bb_ana.json()["analysis"]["is_consistent_with_expected"] is False
    assert any("CNOT" in m for m in bb_ana.json()["analysis"]["likely_mistakes"])

    # 15. Continue to next learning topic (Quantum Entanglement)
    next_topic = client.get("/api/topics/quantum-entanglement")
    assert next_topic.status_code == 200
    assert next_topic.json()["topic"]["order"] == 4
