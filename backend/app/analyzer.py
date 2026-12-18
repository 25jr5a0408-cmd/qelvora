"""Intelligent Expected vs Actual Quantum Result Analyzer for QELVORA."""

from __future__ import annotations

import math
from typing import Any

from .curriculum import TOPICS_BY_ID


def _binomial_sigma(prob: float, shots: int) -> float:
    if shots <= 0:
        return 0.0
    return math.sqrt(max(prob * (1.0 - prob), 0.0) / shots)


def _detect_circuit_issues(
    topic_id: str,
    gates: list[str],
    circuit_ops: list[dict[str, Any]],
    num_qubits: int,
    expected_dist: dict[str, float],
    actual_probs: dict[str, float],
    theoretical_circuit_probs: dict[str, float] | None,
) -> list[str]:
    """Identify likely coding or gate mistakes when circuit differs from lesson target."""
    issues: list[str] = []
    gate_counts: dict[str, int] = {}
    for g in gates:
        gate_counts[g] = gate_counts.get(g, 0) + 1

    if topic_id == "superposition":
        h_count = gate_counts.get("h", 0)
        if h_count == 0:
            issues.append(
                "No Hadamard ('h') gate was found in your circuit. Without qc.h(0), the qubit stays in |0⟩ and measures '0' 100% of the time."
            )
        elif h_count % 2 == 0:
            issues.append(
                f"You applied {h_count} Hadamard gates on the qubit. Since H·H = I, an even number of H gates interferes amplitudes back into a deterministic basis state instead of 50/50 superposition."
            )
        if gate_counts.get("x", 0) > 0 and h_count == 0:
            issues.append(
                "Your circuit applies an X gate without a Hadamard gate, flipping |0⟩ deterministically to |1⟩."
            )

    elif topic_id in {"bell-state", "quantum-entanglement"}:
        if num_qubits < 2:
            issues.append("A Bell state requires at least 2 qubits (e.g., QuantumCircuit(2, 2)).")
        if gate_counts.get("h", 0) == 0:
            issues.append(
                "No Hadamard gate was found. Apply qc.h(0) before qc.cx(0, 1) to put the control qubit into superposition first."
            )
        if gate_counts.get("cx", 0) == 0:
            issues.append(
                "No CNOT ('cx') gate was found. Without qc.cx(0, 1), the two qubits remain unentangled (you may see '01' or '10' outcomes)."
            )
        if actual_probs.get("01", 0) > 0.05 or actual_probs.get("10", 0) > 0.05:
            if actual_probs.get("00", 0) < 0.05 and actual_probs.get("11", 0) < 0.05:
                issues.append(
                    "You produced an anti-correlated Bell state (|Ψ+⟩: '01' and '10')—likely due to an X gate flipping one qubit—rather than |Φ+⟩ ('00' and '11')."
                )
            else:
                issues.append(
                    "Outcomes '01' and/or '10' appeared, which means the two qubits are not in the |Φ+⟩ = (|00⟩ + |11⟩)/√2 state (check gate order: H must come before CX)."
                )

    elif topic_id == "hadamard-gate":
        h_count = gate_counts.get("h", 0)
        if h_count == 1:
            issues.append(
                "You applied only 1 Hadamard gate (creating 50/50 superposition) instead of 2 Hadamard gates (H·H = I interference back to |0⟩)."
            )

    if not issues and theoretical_circuit_probs is not None:
        # Compare student's circuit's own ideal distribution against topic expected distribution
        all_keys = set(expected_dist.keys()) | set(theoretical_circuit_probs.keys())
        tvd = 0.5 * sum(
            abs(expected_dist.get(k, 0.0) - theoretical_circuit_probs.get(k, 0.0))
            for k in all_keys
        )
        if tvd > 0.05:
            issues.append(
                f"Your circuit's exact theoretical distribution ({theoretical_circuit_probs}) differs from the lesson's target distribution ({expected_dist}). Check your gate sequence or qubit indices."
            )

    return issues


def analyze_experiment_result(
    topic_id: str,
    shots: int,
    counts: dict[str, int],
    probabilities: dict[str, float],
    gates: list[str],
    circuit_ops: list[dict[str, Any]],
    num_qubits: int,
    theoretical_circuit_probs: dict[str, float] | None = None,
    user_choice: str | None = None,
    error_message: str | None = None,
) -> dict[str, Any]:
    """Compare actual simulator results against expected behavior with statistical rigor."""
    topic = TOPICS_BY_ID.get(topic_id)
    if not topic:
        topic = TOPICS_BY_ID["superposition"]

    practical = topic["practical_example"]
    expected_dist: dict[str, float] = practical["expected_distribution"]
    key_learning_points: list[str] = practical["key_learning_points"]

    if error_message:
        return {
            "status": "execution_error",
            "is_consistent_with_expected": False,
            "is_valid_probabilistic_result": False,
            "mark_complete_eligible": False,
            "headline": "Circuit execution failed before measurement",
            "summary": f"Simulator returned an error: {error_message}",
            "statistical_details": [],
            "possible_reasons": [
                "A Python syntax error, undefined variable, or missing measurement stopped execution.",
            ],
            "likely_mistakes": [error_message],
            "theory_refresher": topic["beginner_explanation"],
            "key_learning_points": key_learning_points,
            "recommended_action": "retry",
        }

    all_outcomes = sorted(set(expected_dist.keys()) | set(probabilities.keys()))
    statistical_details: list[dict[str, Any]] = []
    max_z_score = 0.0
    unexpected_nonzero = False
    tvd_vs_expected = 0.0

    for state in all_outcomes:
        exp_p = float(expected_dist.get(state, 0.0))
        obs_p = float(probabilities.get(state, 0.0))
        obs_count = int(counts.get(state, 0))
        exp_count = round(exp_p * shots, 1)
        sigma = _binomial_sigma(exp_p, shots)
        diff = obs_p - exp_p
        tvd_vs_expected += 0.5 * abs(diff)

        if exp_p == 0.0 and obs_p > 0.0:
            unexpected_nonzero = True
            z_score = 99.0
        elif sigma > 0:
            z_score = abs(diff) / sigma
        else:
            z_score = 0.0 if abs(diff) < 1e-6 else 99.0

        max_z_score = max(max_z_score, z_score)
        statistical_details.append(
            {
                "state": state,
                "expected_probability": round(exp_p, 4),
                "actual_probability": round(obs_p, 4),
                "expected_count": exp_count,
                "actual_count": obs_count,
                "std_error": round(sigma, 4),
                "z_score": round(min(z_score, 99.0), 2),
            }
        )

    # Check if student's own circuit is consistent with its own ideal statevector
    circuit_matches_own_theory = True
    if theoretical_circuit_probs is not None:
        all_t_keys = set(theoretical_circuit_probs.keys()) | set(probabilities.keys())
        for state in all_t_keys:
            tp = theoretical_circuit_probs.get(state, 0.0)
            op = probabilities.get(state, 0.0)
            if tp == 0.0 and op > 0.0:
                circuit_matches_own_theory = False
            elif tp > 0.0:
                sig = _binomial_sigma(tp, shots)
                if sig > 0 and abs(op - tp) > max(4.0 * sig, 0.06):
                    circuit_matches_own_theory = False

    # Within 3.5 sigma and no forbidden 0%-probability state observed => valid match!
    is_consistent = (not unexpected_nonzero) and (max_z_score <= 3.5 or tvd_vs_expected <= 0.05)

    circuit_issues = _detect_circuit_issues(
        topic_id=topic["id"],
        gates=gates,
        circuit_ops=circuit_ops,
        num_qubits=num_qubits,
        expected_dist=expected_dist,
        actual_probs=probabilities,
        theoretical_circuit_probs=theoretical_circuit_probs,
    )

    if user_choice == "matches":
        if is_consistent:
            headline = "Confirmed: Your result is consistent with quantum theory!"
            summary = (
                f"Across {shots} measurement shots, your observed counts ({counts}) match the expected "
                f"distribution ({expected_dist}) within normal quantum shot variance (max deviation {max_z_score:.2f}σ). "
                "Small differences from exact percentages—like 512 vs 488 instead of 500 vs 500—are expected "
                "because each quantum measurement is genuinely probabilistic."
            )
            recommended_action = "next_topic"
            mark_complete = True
        else:
            headline = "Note: Your circuit differs slightly from the lesson's target output"
            summary = (
                f"Your circuit executed cleanly on Qiskit Aer, producing {counts}, which differs from the lesson's "
                f"canonical expectation ({expected_dist}). If you intentionally experimented with modifying gates, "
                "your simulator counts match your custom circuit! Otherwise, review the differences below."
            )
            recommended_action = "next_topic" if circuit_matches_own_theory else "retry"
            mark_complete = circuit_matches_own_theory

        return {
            "status": "consistent" if is_consistent else "custom_circuit_consistent",
            "is_consistent_with_expected": is_consistent,
            "is_valid_probabilistic_result": True,
            "mark_complete_eligible": mark_complete,
            "headline": headline,
            "summary": summary,
            "statistical_details": statistical_details,
            "possible_reasons": [
                "Finite-shot sampling variance (standard error σ = √(p(1−p)/N)) naturally shifts counts around the ideal mean."
            ],
            "likely_mistakes": circuit_issues,
            "theory_refresher": topic["beginner_explanation"],
            "key_learning_points": key_learning_points,
            "recommended_action": recommended_action,
        }

    # Option B ("different") or automatic analysis
    possible_reasons: list[str] = []
    if is_consistent:
        headline = "Good news: Your result is actually valid! The small difference is normal shot randomness."
        summary = (
            f"Your circuit implemented the experiment correctly! Over {shots} shots, getting {counts} instead of exact "
            f"{ {k: round(v * shots) for k, v in expected_dist.items()} } is completely normal statistical fluctuation "
            f"(deviation = {max_z_score:.2f}σ, well within the 3σ probabilistic expectation). "
            "Quantum computers do not give identical counts every run—try increasing shots (e.g., to 4000) to see the percentages converge closer."
        )
        possible_reasons.append(
            f"Normal Quantum Measurement Randomness: With {shots} shots and p=0.5, the standard deviation is ±{round(_binomial_sigma(0.5, shots) * shots, 1)} counts (±{round(_binomial_sigma(0.5, shots) * 100, 1)}%)."
        )
        possible_reasons.append(
            "Finite Sample Size: Fewer shots produce noisier percentages; more shots smooth out fluctuations via the Law of Large Numbers."
        )
        recommended_action = "next_topic"
    else:
        headline = "Circuit output differs from the lesson's expected distribution"
        summary = (
            f"Your observed distribution {probabilities} differs significantly from the expected {expected_dist}. "
            "Below is an analysis of whether this comes from modified gates, missing entanglement/superposition steps, or qubit ordering."
        )
        if circuit_issues:
            possible_reasons.extend(circuit_issues)
        else:
            possible_reasons.append(
                "One or more gates, rotation angles, or measurement mappings in your edited code changed the quantum state before measurement."
            )
        possible_reasons.append(
            "Reminder on Qiskit bit ordering: Qiskit labels bitstrings right-to-left (q1 q0), so qubit 0 is the rightmost bit."
        )
        recommended_action = "retry"

    return {
        "status": "consistent_with_shot_noise" if is_consistent else "circuit_differs",
        "is_consistent_with_expected": is_consistent,
        "is_valid_probabilistic_result": is_consistent or circuit_matches_own_theory,
        "mark_complete_eligible": is_consistent,
        "headline": headline,
        "summary": summary,
        "statistical_details": statistical_details,
        "possible_reasons": possible_reasons,
        "likely_mistakes": circuit_issues,
        "theory_refresher": topic["beginner_explanation"],
        "key_learning_points": key_learning_points,
        "recommended_action": recommended_action,
    }
