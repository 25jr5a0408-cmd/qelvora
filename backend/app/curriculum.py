"""Scientifically accurate 12-lesson Quantum Computing curriculum + lab presets for QELVORA."""

from typing import Any

TOPICS: list[dict[str, Any]] = [
    {
        "id": "intro-quantum-computing",
        "order": 1,
        "title": "Introduction to Quantum Computing",
        "short_title": "Intro to Quantum",
        "category": "Foundations",
        "difficulty": "Beginner",
        "estimated_minutes": 10,
        "has_priority_lab": False,
        "summary": "Understand how quantum computers harness quantum mechanics to solve problems beyond classical machines.",
        "introduction": (
            "Classical computers—from smartphones to supercomputers—process information using billions of tiny switches "
            "called transistors that store 0s and 1s. Quantum computers encode information in quantum two-level systems "
            "and use superposition, entanglement, and quantum interference to explore computational spaces in ways classical hardware cannot."
        ),
        "learning_objectives": [
            "Explain the core difference between classical and quantum information processing.",
            "Identify the three pillars of quantum computing: superposition, entanglement, and interference.",
            "Recognize real-world problem areas such as molecular chemistry, optimization, and cryptography.",
            "Run your first Qiskit circuit that prepares and measures a qubit.",
        ],
        "beginner_explanation": (
            "Think of a classical computer like someone walking through a maze one corridor at a time. "
            "A quantum computer uses wave-like quantum amplitudes so wrong paths cancel out (destructive interference) "
            "while correct paths reinforce each other (constructive interference). When measured, you observe one classical bitstring, "
            "with the right answer engineered to appear with high probability."
        ),
        "math_representation": "|ψ⟩ = α|0⟩ + β|1⟩,   where α, β ∈ ℂ  and  |α|² + |β|² = 1",
        "real_world_analogy": (
            "Noise-canceling headphones combine sound waves so unwanted noise cancels out while desired audio stays clear—"
            "quantum algorithms use quantum amplitude interference in a similar way."
        ),
        "important_definitions": [
            {
                "term": "Quantum Bit (Qubit)",
                "definition": "The fundamental unit of quantum information, capable of existing in a linear combination of |0⟩ and |1⟩.",
            },
            {
                "term": "Quantum Interference",
                "definition": "Combining complex probability amplitudes so target outcomes amplify while unwanted paths cancel.",
            },
            {
                "term": "Quantum Circuit",
                "definition": "A sequence of reversible quantum gates and measurements applied to qubits.",
            },
        ],
        "diagram": {
            "type": "comparison_pillars",
            "title": "Classical vs Quantum Paradigm",
            "nodes": [
                {"label": "Classical Bit", "detail": "0 or 1 (Deterministic)"},
                {"label": "Superposition", "detail": "α|0⟩ + β|1⟩ (Amplitudes)"},
                {"label": "Entanglement", "detail": "Correlated Multi-Qubit States"},
                {"label": "Interference", "detail": "Amplify Target Solutions"},
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Initialization: Every Qiskit quantum circuit begins with qubits in the ground state |0⟩.",
            "Step 2 — Unitary Evolution: Quantum gates transform state vectors via reversible unitary matrices.",
            "Step 3 — Interference & Entanglement: Gates correlate qubits and shape probability amplitudes.",
            "Step 4 — Measurement: Collapses quantum states into classical bits (0 or 1) recorded in classical registers.",
        ],
        "practical_example": {
            "experiment_id": "intro_identity_and_x",
            "experiment_name": "Basic Quantum Circuit: Preparing |1⟩",
            "description": "Initialize 1 qubit in |0⟩, apply an X (quantum NOT) gate to flip it to |1⟩, and measure.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "# Create a quantum circuit with 1 qubit and 1 classical bit\n"
                "qc = QuantumCircuit(1, 1)\n\n"
                "# Apply Pauli-X gate to flip |0> to |1>\n"
                "qc.x(0)\n\n"
                "# Measure qubit 0 into classical bit 0\n"
                "qc.measure(0, 0)\n"
            ),
            "expected_distribution": {"1": 1.0},
            "expected_summary": "100% of shots should measure '1' because the X gate deterministically flips |0⟩ to |1⟩.",
            "key_learning_points": [
                "Qubits always start in |0⟩ unless transformed by gates.",
                "The Pauli-X gate acts like a classical NOT gate on basis states.",
                "Measurement maps qubit outcomes into classical register bits.",
            ],
        },
        "expected_output": "100% counts of '1' (1000 out of 1000 shots) and 0 counts of '0'.",
        "quiz": {
            "question": "Which phenomenon allows quantum algorithms to cancel wrong paths and boost correct answers?",
            "options": [
                "Overclocking CPU transistors",
                "Quantum interference of probability amplitudes",
                "Storing extra voltage levels in classical RAM",
                "Disabling measurement entirely",
            ],
            "correct_index": 1,
            "explanation": "Quantum algorithms use constructive and destructive interference of complex amplitudes to amplify target outcomes.",
        },
    },
    {
        "id": "classical-bits-vs-qubits",
        "order": 2,
        "title": "Classical Bits vs Qubits",
        "short_title": "Bits vs Qubits",
        "category": "Foundations",
        "difficulty": "Beginner",
        "estimated_minutes": 12,
        "has_priority_lab": False,
        "summary": "Compare binary voltage states with two-level quantum state vectors on the Bloch sphere.",
        "introduction": (
            "A classical bit can only occupy one of two mutually exclusive states: 0 or 1. "
            "A qubit lives in a two-dimensional complex vector space (Hilbert space) spanned by basis states "
            "|0⟩ and |1⟩. Before measurement, a qubit is described by |ψ⟩ = α|0⟩ + β|1⟩ where |α|² + |β|² = 1."
        ),
        "learning_objectives": [
            "Write a qubit state in Dirac (bra-ket) notation: |ψ⟩ = α|0⟩ + β|1⟩.",
            "Explain the normalization rule |α|² + |β|² = 1 and Born's probability rule.",
            "Visualize |0⟩, |1⟩, and superposition states on the Bloch sphere.",
        ],
        "beginner_explanation": (
            "A classical bit is like a coin resting flat on a table—strictly Heads (0) or Tails (1). "
            "A qubit is like a point anywhere on the surface of a globe (the Bloch sphere): the North Pole is |0⟩, "
            "the South Pole is |1⟩, and points in between carry amplitudes for both poles until measured."
        ),
        "math_representation": "|0⟩ = [1, 0]ᵀ,   |1⟩ = [0, 1]ᵀ,   P(0) = |α|²,   P(1) = |β|²",
        "real_world_analogy": (
            "A light switch has only two positions (OFF or ON, like a bit), whereas a compass needle on a 3D sphere "
            "can point along any direction until projected onto North or South."
        ),
        "important_definitions": [
            {
                "term": "Computational Basis (|0⟩, |1⟩)",
                "definition": "The two orthogonal reference states corresponding to classical bit values 0 and 1.",
            },
            {
                "term": "Probability Amplitude (α, β)",
                "definition": "Complex numbers whose squared magnitudes |α|² and |β|² give measurement probabilities.",
            },
            {
                "term": "Bloch Sphere",
                "definition": "A 3D unit sphere geometric representation of all pure single-qubit quantum states.",
            },
        ],
        "diagram": {
            "type": "bloch_comparison",
            "title": "Classical Bit Switch vs Bloch Sphere Qubit",
            "states": [
                {"name": "|0⟩", "vector": "[1, 0]", "pole": "North Pole (P(0) = 1)"},
                {"name": "|1⟩", "vector": "[0, 1]", "pole": "South Pole (P(1) = 1)"},
                {"name": "|+⟩", "vector": "1/√2([1, 1])", "pole": "Equator (+X, 50/50)"},
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Orthonormal Vectors: |0⟩ = [1, 0]ᵀ and |1⟩ = [0, 1]ᵀ are orthogonal unit vectors.",
            "Step 2 — Superposition State: Pure states take the form |ψ⟩ = α|0⟩ + β|1⟩.",
            "Step 3 — Born's Rule: Measuring yields 0 with probability |α|² and 1 with probability |β|².",
            "Step 4 — Normalization: Probabilities must sum to 1, so |α|² + |β|² = 1 always holds.",
        ],
        "practical_example": {
            "experiment_id": "bit_vs_qubit_prep",
            "experiment_name": "Comparing Basis |1⟩ vs Superposition |+⟩",
            "description": "Keep qubit 0 in |1⟩ (via X gate) and put qubit 1 in superposition |+⟩ (via H gate).",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(2, 2)\n"
                "# Qubit 0: deterministic |1> state\n"
                "qc.x(0)\n"
                "# Qubit 1: equal superposition |+> state\n"
                "qc.h(1)\n\n"
                "qc.measure([0, 1], [0, 1])\n"
            ),
            "expected_distribution": {"01": 0.5, "11": 0.5},
            "expected_summary": "In Qiskit bit ordering (q1 q0), qubit 0 is always 1 while qubit 1 is 50/50, yielding ~50% '01' and ~50% '11'.",
            "key_learning_points": [
                "Qiskit orders classical bitstrings right-to-left: q1 is left, q0 is right.",
                "Basis states behave deterministically in Z-basis measurement.",
                "Superposition states produce probabilistic outcomes following Born's rule.",
            ],
        },
        "expected_output": "Approximately 50% '01' and 50% '11', with 0 counts for '00' and '10'.",
        "quiz": {
            "question": "If a qubit state is |ψ⟩ = (1/√2)|0⟩ + (1/√2)|1⟩, what is the probability of measuring |1⟩?",
            "options": ["25%", "50%", "75%", "100%"],
            "correct_index": 1,
            "explanation": "By Born's rule, P(1) = |1/√2|² = 1/2 = 50%.",
        },
    },
    {
        "id": "superposition",
        "order": 3,
        "title": "Quantum Superposition",
        "short_title": "Superposition",
        "category": "Core Quantum Phenomena",
        "difficulty": "Beginner",
        "estimated_minutes": 15,
        "has_priority_lab": True,
        "summary": "Create and measure an equal quantum superposition using the Hadamard gate and observe Born's rule in action.",
        "introduction": (
            "Superposition is the principle that a quantum system can exist in a coherent linear combination of multiple basis states "
            "until measured. Applying a Hadamard (H) gate to |0⟩ produces |+⟩ = (|0⟩ + |1⟩)/√2, where both outcomes have probability |1/√2|² = 0.5 (50%)."
        ),
        "learning_objectives": [
            "Define quantum superposition mathematically as |ψ⟩ = α|0⟩ + β|1⟩.",
            "Predict measurement probabilities for |+⟩ = (|0⟩ + |1⟩)/√2 and |−⟩ = (|0⟩ − |1⟩)/√2.",
            "Distinguish coherent quantum superposition from classical coin-flip ignorance.",
            "Implement Single Qubit Superposition in Qiskit and analyze statistical shot fluctuations.",
        ],
        "beginner_explanation": (
            "Superposition does NOT mean the qubit is 'secretly 0 or 1 and we just do not know which.' "
            "Before measurement, the qubit genuinely carries wave-like amplitudes for BOTH |0⟩ and |1⟩ simultaneously. "
            "If you apply a second Hadamard gate before measuring, the two paths interfere back to |0⟩ with 100% certainty!"
        ),
        "math_representation": "H|0⟩ = |+⟩ = (1/√2)(|0⟩ + |1⟩),   P(0) = |1/√2|² = 0.5,   P(1) = |1/√2|² = 0.5",
        "real_world_analogy": (
            "Like a plucked guitar string vibrating in a blend of fundamental and harmonic modes at once—"
            "a single quantum state can be a weighted blend of |0⟩ and |1⟩ modes before observation."
        ),
        "important_definitions": [
            {
                "term": "Superposition",
                "definition": "A coherent linear combination α|0⟩ + β|1⟩ of valid quantum basis states.",
            },
            {
                "term": "Plus State |+⟩",
                "definition": "Equal superposition (|0⟩ + |1⟩)/√2 created by applying Hadamard H to |0⟩.",
            },
            {
                "term": "Shot Noise (Sampling Variance)",
                "definition": "Normal statistical fluctuation around 50/50 when running finite measurement shots.",
            },
        ],
        "diagram": {
            "type": "circuit_and_bars",
            "title": "Single Qubit Hadamard Superposition",
            "circuit_steps": ["|0⟩", "H Gate", "Measure Z"],
            "probabilities": {"|0⟩": 50, "|1⟩": 50},
        },
        "step_by_step_theory": [
            "Step 1 — Start in |0⟩: The qubit register starts in |0⟩ = [1, 0]ᵀ.",
            "Step 2 — Apply Hadamard (H): H maps |0⟩ → (|0⟩ + |1⟩)/√2 = |+⟩.",
            "Step 3 — Compute Probabilities: P(0) = |1/√2|² = 50% and P(1) = |1/√2|² = 50%.",
            "Step 4 — Finite-Shot Variance: Over 1,000 shots, counts naturally fluctuate around 500/500 (e.g., 481 vs 519).",
        ],
        "practical_example": {
            "experiment_id": "superposition",
            "experiment_name": "Experiment A: Single Qubit Superposition",
            "description": "Create one qubit, apply the Hadamard gate (H), measure it, and run shots on Qiskit Aer.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "# Experiment A: Single Qubit Superposition\n"
                "qc = QuantumCircuit(1, 1)\n\n"
                "# Put qubit 0 into equal superposition |+> = (|0> + |1>)/sqrt(2)\n"
                "qc.h(0)\n\n"
                "# Measure qubit 0 into classical bit 0\n"
                "qc.measure(0, 0)\n"
            ),
            "expected_distribution": {"0": 0.5, "1": 0.5},
            "expected_summary": "Ideal probabilities are 50% '0' and 50% '1'. With finite shots (e.g., 1000), small random deviations around 500/500 are expected.",
            "key_learning_points": [
                "H|0⟩ produces an equal 50/50 superposition of |0⟩ and |1⟩.",
                "Individual shots are random, while the overall distribution obeys Born's rule.",
                "Increasing shots reduces relative statistical error (σ scales as 1/√N).",
            ],
        },
        "expected_output": "Approximately 50% '0' and 50% '1' (for 1,000 shots, typically ~455 to ~545 each).",
        "quiz": {
            "question": "If 1,000 shots of a Hadamard superposition circuit produce 482 '0's and 518 '1's, what does this mean?",
            "options": [
                "The Hadamard gate failed",
                "Normal statistical shot noise around the 50/50 ideal expectation",
                "Qiskit Aer has a syntax error",
                "The qubit became entangled",
            ],
            "correct_index": 1,
            "explanation": "With N = 1,000 and p = 0.5, standard error σ is ~15.8 counts (~1.6%), so 482 vs 518 is healthy quantum sampling variance.",
        },
    },
    {
        "id": "quantum-entanglement",
        "order": 4,
        "title": "Quantum Entanglement",
        "short_title": "Entanglement",
        "category": "Core Quantum Phenomena",
        "difficulty": "Intermediate",
        "estimated_minutes": 16,
        "has_priority_lab": True,
        "summary": "Build the two-qubit Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2 and observe correlated quantum measurements.",
        "introduction": (
            "Entanglement occurs when two or more qubits share a joint quantum state that cannot be factored into "
            "independent single-qubit states: |ψ⟩ ≠ |ψ_A⟩ ⊗ |ψ_B⟩. Using a Hadamard gate on qubit 0 followed by a CNOT(0, 1) gate "
            "creates the canonical Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2, yielding only '00' (~50%) and '11' (~50%)."
        ),
        "learning_objectives": [
            "Distinguish separable product states from non-separable entangled states.",
            "Construct the |Φ+⟩ Bell state with H(0) followed by CNOT(0, 1).",
            "Explain why '01' and '10' have 0% probability in |Φ+⟩.",
            "Understand why entanglement is quantum correlation in a joint state—not faster-than-light messaging.",
        ],
        "beginner_explanation": (
            "Start with |00⟩. Hadamard puts qubit 0 into 50/50 superposition: (|00⟩ + |10⟩)/√2. "
            "Then CNOT flips qubit 1 whenever qubit 0 is 1, turning |10⟩ into |11⟩! "
            "Now the pair is locked in (|00⟩ + |11⟩)/√2: individually each qubit looks 50/50 random, yet whenever measured together they always match."
        ),
        "math_representation": "|Φ+⟩ = CNOT(H ⊗ I)|00⟩ = (1/√2)(|00⟩ + |11⟩)  ≠  |ψ_A⟩ ⊗ |ψ_B⟩",
        "real_world_analogy": (
            "Think of a simplified pair of sealed envelopes holding matching cards—except unlike classical cards, "
            "quantum entanglement creates correlations stronger than any pre-assigned hidden values, yet still cannot transmit controllable messages faster than light."
        ),
        "important_definitions": [
            {
                "term": "Entangled State",
                "definition": "A multi-qubit state that cannot be written as a tensor product of individual qubit states.",
            },
            {
                "term": "Bell State |Φ+⟩",
                "definition": "Maximally entangled two-qubit state (|00⟩ + |11⟩)/√2 created by H + CNOT.",
            },
            {
                "term": "Joint Quantum Correlation",
                "definition": "Perfect agreement ('00' or '11') between outcomes without either qubit carrying a controllable signal.",
            },
        ],
        "diagram": {
            "type": "bell_circuit",
            "title": "Two-Qubit Bell State Circuit: H(0) + CNOT(0, 1)",
            "wires": ["q0: ─[H]──●──[M]", "q1: ──────⊕──[M]"],
            "probabilities": {"|00⟩": 50, "|01⟩": 0, "|10⟩": 0, "|11⟩": 50},
        },
        "step_by_step_theory": [
            "Step 1 — Initialize |00⟩: Both qubits begin in state |0⟩.",
            "Step 2 — Apply H(0): State becomes (|00⟩ + |10⟩)/√2.",
            "Step 3 — Apply CNOT(0, 1): Flips qubit 1 when qubit 0 is |1⟩ → (|00⟩ + |11⟩)/√2.",
            "Step 4 — Measure Both Qubits: P(00) = 50%, P(11) = 50%, and P(01) = P(10) = 0%.",
        ],
        "practical_example": {
            "experiment_id": "bell_state",
            "experiment_name": "Experiment B: Bell State Entanglement",
            "description": "Create 2 qubits, apply H to qubit 0, apply CNOT(0, 1), and measure both qubits.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "# Experiment B: Bell State Entanglement |Phi+>\n"
                "qc = QuantumCircuit(2, 2)\n\n"
                "# Step 1: Put qubit 0 into superposition\n"
                "qc.h(0)\n\n"
                "# Step 2: Entangle qubit 0 (control) and qubit 1 (target)\n"
                "qc.cx(0, 1)\n\n"
                "# Step 3: Measure both qubits\n"
                "qc.measure([0, 1], [0, 1])\n"
            ),
            "expected_distribution": {"00": 0.5, "11": 0.5},
            "expected_summary": "Only '00' (~50%) and '11' (~50%) appear because both qubits are maximally entangled. '01' and '10' have 0% ideal probability.",
            "key_learning_points": [
                "H + CNOT is the canonical two-qubit entanglement circuit.",
                "Each qubit alone appears random, yet both outcomes always agree.",
                "Entanglement is correlation in a joint state, not instant communication.",
            ],
        },
        "expected_output": "Approximately 50% '00' and 50% '11', with 0 counts for '01' and '10'.",
        "quiz": {
            "question": "In the Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2, what is the ideal probability of measuring '01'?",
            "options": ["50%", "25%", "0%", "100%"],
            "correct_index": 2,
            "explanation": "The amplitudes of |01⟩ and |10⟩ are both 0 in |Φ+⟩, so only '00' and '11' can occur.",
        },
    },
    {
        "id": "quantum-measurement",
        "order": 5,
        "title": "Quantum Measurement",
        "short_title": "Measurement",
        "category": "Core Quantum Phenomena",
        "difficulty": "Beginner",
        "estimated_minutes": 12,
        "has_priority_lab": False,
        "summary": "Understand state collapse, Born's probability rule, and biased rotation probabilities with Ry(θ).",
        "introduction": (
            "Measurement bridges quantum amplitudes and classical bits. While quantum gates are reversible and unitary, "
            "measurement is irreversible: it projects α|0⟩ + β|1⟩ onto |0⟩ with probability |α|² or |1⟩ with probability |β|²."
        ),
        "learning_objectives": [
            "Apply Born's rule to predict outcome probabilities for Ry(θ) rotations.",
            "Understand why repeated Z-basis measurement yields the collapsed classical bit.",
            "Simulate biased measurement splits (75% vs 25%) using Ry(π/3).",
        ],
        "beginner_explanation": (
            "Using an Ry(θ) rotation gate lets us tilt a qubit anywhere between North (|0⟩) and South (|1⟩). "
            "Tilting by θ = π/3 (60°) gives cos²(π/6) = 75% chance of '0' and sin²(π/6) = 25% chance of '1'. "
            "Once measured, the qubit snaps to that observed pole."
        ),
        "math_representation": "Ry(θ)|0⟩ = cos(θ/2)|0⟩ + sin(θ/2)|1⟩  ⇒  P(0) = cos²(θ/2),  P(1) = sin²(θ/2)",
        "real_world_analogy": (
            "Measuring a tilted spinning arrow along North-South forces it to settle strictly at North or South, "
            "with probability weighted by how close it pointed to each pole."
        ),
        "important_definitions": [
            {
                "term": "Wavefunction Collapse",
                "definition": "Projection of a superposition state onto one basis eigenstate upon measurement.",
            },
            {
                "term": "Born's Rule",
                "definition": "P(i) = |⟨i|ψ⟩|², equating squared amplitude magnitude to outcome probability.",
            },
        ],
        "diagram": {
            "type": "biased_probabilities",
            "title": "Ry(π/3) Biased Measurement",
            "angle": "θ = π/3",
            "probabilities": {"|0⟩": 75, "|1⟩": 25},
        },
        "step_by_step_theory": [
            "Step 1 — Rotate by θ: Ry(θ)|0⟩ = cos(θ/2)|0⟩ + sin(θ/2)|1⟩.",
            "Step 2 — Evaluate θ = π/3: cos(π/6) = √3/2 and sin(π/6) = 1/2.",
            "Step 3 — Square Amplitudes: P(0) = (√3/2)² = 0.75 (75%), P(1) = (1/2)² = 0.25 (25%).",
            "Step 4 — Sample Shots: Over 1,000 shots, counts cluster near 750 '0's and 250 '1's.",
        ],
        "practical_example": {
            "experiment_id": "biased_measurement_ry",
            "experiment_name": "Biased Quantum Measurement with Ry(π/3)",
            "description": "Tilt a qubit with Ry(π/3) to observe a 75% |0⟩ vs 25% |1⟩ distribution.",
            "default_shots": 1000,
            "starter_code": (
                "import math\n"
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(1, 1)\n"
                "# Rotate by pi/3 around Y-axis -> P(0)=75%, P(1)=25%\n"
                "qc.ry(math.pi / 3, 0)\n"
                "qc.measure(0, 0)\n"
            ),
            "expected_distribution": {"0": 0.75, "1": 0.25},
            "expected_summary": "Ry(π/3)|0⟩ has amplitudes √3/2 and 1/2, yielding ~75% '0' and ~25% '1'.",
            "key_learning_points": [
                "Probabilities can be tuned continuously using rotation angles.",
                "Amplitudes square to yield probabilities: (√3/2)² = 75% and (1/2)² = 25%.",
            ],
        },
        "expected_output": "Approximately 75% '0' and 25% '1'.",
        "quiz": {
            "question": "After measuring a qubit in superposition and getting '1', what happens if you immediately measure it again in the same basis?",
            "options": [
                "It stays '1' with 100% probability",
                "It randomly resets to 50/50",
                "It always flips to '0'",
                "The circuit crashes",
            ],
            "correct_index": 0,
            "explanation": "Measurement collapses the state onto |1⟩, so an immediate repeat measurement in the same basis returns '1' every time.",
        },
    },
    {
        "id": "quantum-gates",
        "order": 6,
        "title": "Quantum Gates",
        "short_title": "Quantum Gates",
        "category": "Circuit Building Blocks",
        "difficulty": "Beginner",
        "estimated_minutes": 14,
        "has_priority_lab": False,
        "summary": "Understand unitary reversible operations, Bloch-sphere rotations, and gate identities like H·Z·H = X.",
        "introduction": (
            "Quantum gates are reversible linear transformations represented by unitary matrices satisfying U†U = I. "
            "Unlike classical AND or OR gates that lose input information, every quantum gate conserves total probability "
            "and can always be inverted by applying its conjugate transpose."
        ),
        "learning_objectives": [
            "Explain why all quantum gates must be reversible unitary matrices (U†U = I).",
            "Distinguish bit-flip, phase-flip, superposition, and controlled multi-qubit gates.",
            "Verify the gate identity H·Z·H = X experimentally in Qiskit.",
        ],
        "beginner_explanation": (
            "If a qubit is an arrow on the Bloch sphere, single-qubit gates are smooth 3D rotations! "
            "Combining gates in sequence lets us turn subtle phase shifts into measurable 0/1 bit flips."
        ),
        "math_representation": "U†U = UU† = I,   H·Z·H = X",
        "real_world_analogy": (
            "Rotating a Rubik's cube face is completely reversible—every move has an exact undo rotation—unlike shredding paper."
        ),
        "important_definitions": [
            {
                "term": "Unitary Matrix (U)",
                "definition": "A complex square matrix satisfying U†U = I, preserving state normalization.",
            },
            {
                "term": "Relative Phase",
                "definition": "A complex multiplier (such as −1) between |0⟩ and |1⟩ terms that governs interference.",
            },
        ],
        "diagram": {
            "type": "gate_matrix_cards",
            "title": "Essential Quantum Gates",
            "gates": [
                {"symbol": "X", "name": "Pauli-X (Bit Flip)", "action": "|0⟩ ↔ |1⟩"},
                {"symbol": "Z", "name": "Pauli-Z (Phase Flip)", "action": "|1⟩ → −|1⟩"},
                {"symbol": "H", "name": "Hadamard", "action": "|0⟩ → |+⟩"},
                {"symbol": "CX", "name": "CNOT", "action": "Flips target if ctrl=|1⟩"},
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Unitarity: Every gate preserves vector length |α|² + |β|² = 1.",
            "Step 2 — Phase Sensitivity: Z alone does not alter Z-basis counts on |0⟩, yet flips |+⟩ to |−⟩.",
            "Step 3 — Interference Identity: Applying H → Z → H turns |0⟩ → |+⟩ → |−⟩ → |1⟩!",
            "Step 4 — Reversibility: Applying U† undoes U cleanly.",
        ],
        "practical_example": {
            "experiment_id": "quantum_gates_hzh",
            "experiment_name": "Phase-to-Bit Flip Identity (H → Z → H = X)",
            "description": "See how a phase flip inside superposition becomes a deterministic bit flip after a second Hadamard.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(1, 1)\n"
                "qc.h(0)\n"
                "qc.z(0)\n"
                "qc.h(0)\n"
                "qc.measure(0, 0)\n"
            ),
            "expected_distribution": {"1": 1.0},
            "expected_summary": "H·Z·H equals X, so starting from |0⟩ yields 100% '1'.",
            "key_learning_points": [
                "Phase flips change how amplitudes interfere under later gates.",
                "Hadamard converts phase differences into computational bit differences.",
            ],
        },
        "expected_output": "100% '1' (1000 out of 1000 shots), confirming H·Z·H = X.",
        "quiz": {
            "question": "Why must every quantum logic gate (before measurement) be represented by a unitary matrix?",
            "options": [
                "To make circuits slower",
                "To keep operations reversible and preserve total probability = 1",
                "To convert qubits into classical transistors",
                "To force every output to 50/50",
            ],
            "correct_index": 1,
            "explanation": "Unitary matrices satisfy U†U = I, guaranteeing reversibility and probability conservation.",
        },
    },
    {
        "id": "pauli-gates",
        "order": 7,
        "title": "Pauli Gates",
        "short_title": "Pauli Gates",
        "category": "Circuit Building Blocks",
        "difficulty": "Beginner",
        "estimated_minutes": 12,
        "has_priority_lab": False,
        "summary": "Master the three fundamental 180° Bloch-sphere rotations: Pauli-X, Pauli-Y, and Pauli-Z.",
        "introduction": (
            "The Pauli gates X, Y, and Z are 180° (π radian) rotations around the X, Y, and Z axes of the Bloch sphere. "
            "X acts as a bit-flip (NOT), Z acts as a phase-flip, and Y combines both bit-flip and phase-flip."
        ),
        "learning_objectives": [
            "Write the matrix actions of Pauli-X, Pauli-Y, and Pauli-Z on |0⟩ and |1⟩.",
            "Verify that each Pauli gate is self-inverse (X² = Y² = Z² = I).",
            "Predict Z-basis measurement outcomes after combining X, Y, and Z gates.",
        ],
        "beginner_explanation": (
            "Picture holding a globe: Pauli-X flips North to South by spinning 180° around the X-axis. "
            "Pauli-Y spins 180° around the side Y-axis (also flipping North/South with an imaginary phase i). "
            "Pauli-Z spins 180° around the vertical pole axis, leaving North/South probabilities unchanged while flipping equator phase."
        ),
        "math_representation": "X = [[0,1],[1,0]],   Y = [[0,-i],[i,0]],   Z = [[1,0],[0,-1]],   X² = Y² = Z² = I",
        "real_world_analogy": (
            "Rotating a coin 180° around horizontal or vertical axes in 3D space—two 180° spins always return to the start."
        ),
        "important_definitions": [
            {
                "term": "Pauli-X (Bit Flip)",
                "definition": "Maps |0⟩ → |1⟩ and |1⟩ → |0⟩.",
            },
            {
                "term": "Pauli-Y",
                "definition": "Maps |0⟩ → i|1⟩ and |1⟩ → −i|0⟩.",
            },
            {
                "term": "Pauli-Z (Phase Flip)",
                "definition": "Leaves |0⟩ unchanged and maps |1⟩ → −|1⟩.",
            },
        ],
        "diagram": {
            "type": "gate_matrix_cards",
            "title": "Pauli X, Y, Z Gate Actions",
            "gates": [
                {"symbol": "X", "name": "Pauli-X", "action": "|0⟩→|1⟩, |1⟩→|0⟩"},
                {"symbol": "Y", "name": "Pauli-Y", "action": "|0⟩→i|1⟩, |1⟩→−i|0⟩"},
                {"symbol": "Z", "name": "Pauli-Z", "action": "|0⟩→|0⟩, |1⟩→−|1⟩"},
                {"symbol": "P²", "name": "Self-Inverse", "action": "X² = Y² = Z² = I"},
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Pauli-X: Flips basis bit value |0⟩ ↔ |1⟩.",
            "Step 2 — Pauli-Y: Flips basis bit and adds ±i phase (which squares away in Z-measurement).",
            "Step 3 — Pauli-Z: Adds −1 phase to |1⟩ without changing |0⟩/|1⟩ probabilities directly.",
            "Step 4 — Involution: Applying any Pauli gate twice equals the identity.",
        ],
        "practical_example": {
            "experiment_id": "pauli_gates_demo",
            "experiment_name": "Testing Pauli-X, Pauli-Y & Pauli-Z",
            "description": "Apply X on q0 (→ '1'), Y on q1 (→ '1'), and X+X on q2 (→ '0').",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(3, 3)\n"
                "qc.x(0)   # q0 becomes |1>\n"
                "qc.y(1)   # q1 becomes i|1>\n"
                "qc.x(2)\n"
                "qc.x(2)   # X twice cancels back to |0>\n"
                "qc.measure([0, 1, 2], [0, 1, 2])\n"
            ),
            "expected_distribution": {"011": 1.0},
            "expected_summary": "In Qiskit order (q2 q1 q0), q2=0, q1=1, q0=1 gives 100% '011'.",
            "key_learning_points": [
                "Pauli-X and Pauli-Y both flip |0⟩ to |1⟩ up to a global phase.",
                "Applying two X gates cancels out (X² = I).",
            ],
        },
        "expected_output": "100% '011' across all shots.",
        "quiz": {
            "question": "What does applying qc.x(0) twice in a row to |0⟩ produce?",
            "options": ["|1⟩", "|+⟩", "|0⟩", "50% |0⟩ and 50% |1⟩"],
            "correct_index": 2,
            "explanation": "Pauli-X is self-inverse (X² = I), so flipping twice returns the qubit to |0⟩.",
        },
    },
    {
        "id": "hadamard-gate",
        "order": 8,
        "title": "Hadamard Gate",
        "short_title": "Hadamard Gate",
        "category": "Circuit Building Blocks",
        "difficulty": "Beginner",
        "estimated_minutes": 12,
        "has_priority_lab": False,
        "summary": "Master the single most important gate for creating superposition and quantum interference: H.",
        "introduction": (
            "The Hadamard gate H = (1/√2)[[1, 1], [1, −1]] transforms computational basis states into equal superpositions: "
            "H|0⟩ = |+⟩ and H|1⟩ = |−⟩. Crucially, H is its own inverse: applying H twice interferes amplitudes back to the original state (H² = I)."
        ),
        "learning_objectives": [
            "Compute H|0⟩ = (|0⟩ + |1⟩)/√2 and H|1⟩ = (|0⟩ − |1⟩)/√2.",
            "Demonstrate interference by applying two Hadamard gates sequentially (H·H = I).",
            "Explain why H|−⟩ returns to |1⟩ via destructive interference on |0⟩.",
        ],
        "beginner_explanation": (
            "Think of H as a quantum beam-splitter. Send |0⟩ through one H and it splits 50/50 into |0⟩ and |1⟩. "
            "Send those waves directly through a second H and they interfere constructively back to 100% |0⟩!"
        ),
        "math_representation": "H = (1/√2)[[1, 1], [1, −1]],   H|0⟩ = |+⟩,   H|1⟩ = |−⟩,   H² = I",
        "real_world_analogy": (
            "Two half-silvered optical mirrors in a Mach-Zehnder interferometer: the first splits light 50/50, "
            "and the second recombines the beams into a single detector."
        ),
        "important_definitions": [
            {
                "term": "Hadamard Matrix",
                "definition": "Unitary matrix (1/√2)[[1, 1], [1, −1]] mapping Z-basis to X-basis.",
            },
            {
                "term": "Self-Inverse (Involutory)",
                "definition": "Applying H twice yields identity: H² = I.",
            },
        ],
        "diagram": {
            "type": "interference_flow",
            "title": "Double Hadamard Interference (H·H = I)",
            "steps": ["|0⟩", "H → (|0⟩ + |1⟩)/√2", "H → |0⟩ (100% Constructive)"],
        },
        "step_by_step_theory": [
            "Step 1 — First H: |0⟩ becomes (1/√2)|0⟩ + (1/√2)|1⟩.",
            "Step 2 — Second H: H|0⟩ = (|0⟩+|1⟩)/√2 and H|1⟩ = (|0⟩−|1⟩)/√2.",
            "Step 3 — Interference: Adding them gives (|0⟩+|1⟩+|0⟩−|1⟩)/2 = |0⟩; |1⟩ cancels out!",
            "Step 4 — Experiment: Remove the second H in the lab to toggle between 100% '0' and 50/50 superposition.",
        ],
        "practical_example": {
            "experiment_id": "hadamard_double",
            "experiment_name": "Hadamard Interference (H · H = I)",
            "description": "Apply two Hadamard gates back-to-back to verify quantum interference restores |0⟩.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(1, 1)\n"
                "# First Hadamard creates superposition\n"
                "qc.h(0)\n"
                "# Second Hadamard interferes amplitudes back to |0>\n"
                "qc.h(0)\n"
                "qc.measure(0, 0)\n"
            ),
            "expected_distribution": {"0": 1.0},
            "expected_summary": "Because H·H = I, constructive interference returns the qubit to |0⟩ 100% of the time.",
            "key_learning_points": [
                "One H gate gives 50/50; two H gates give 100% '0'.",
                "Proves superposition involves coherent phases, not classical coin flips.",
            ],
        },
        "expected_output": "100% '0' across all shots.",
        "quiz": {
            "question": "What state results from applying H twice to |0⟩?",
            "options": ["|+⟩", "|−⟩", "|0⟩", "|1⟩"],
            "correct_index": 2,
            "explanation": "H·H = I, so two consecutive Hadamard gates return |0⟩ to |0⟩ with 100% certainty.",
        },
    },
    {
        "id": "cnot-gate",
        "order": 9,
        "title": "CNOT Gate",
        "short_title": "CNOT Gate",
        "category": "Multi-Qubit Operations",
        "difficulty": "Intermediate",
        "estimated_minutes": 14,
        "has_priority_lab": False,
        "summary": "Learn the two-qubit Controlled-NOT (CX) gate that flips a target qubit conditionally and builds entanglement.",
        "introduction": (
            "The Controlled-NOT (CNOT or CX) gate operates on two qubits: a control qubit and a target qubit. "
            "If the control qubit is |0⟩, the target stays unchanged; if the control qubit is |1⟩, the target flips (XOR). "
            "When the control is in superposition, CNOT generates entanglement."
        ),
        "learning_objectives": [
            "Trace the 4-row truth table of CNOT on computational basis states |00⟩, |01⟩, |10⟩, |11⟩.",
            "Distinguish control qubit vs target qubit arguments in qc.cx(control, target).",
            "Observe how CNOT copies basis bits classically yet entangles superposition states.",
        ],
        "beginner_explanation": (
            "Think of CNOT as a quantum 'if-statement': IF control qubit == 1, THEN flip target qubit! "
            "On |10⟩ (control=1, target=0), it flips the target to produce |11⟩. "
            "If the control is in 50/50 superposition, the 'if-statement' executes in superposition and links the qubits together."
        ),
        "math_representation": "CNOT|c, t⟩ = |c, c ⊕ t⟩   (|00⟩→|00⟩, |01⟩→|01⟩, |10⟩→|11⟩, |11⟩→|10⟩)",
        "real_world_analogy": (
            "A reversible conditional toggle switch: flipping the second light switch only if the master control switch is ON."
        ),
        "important_definitions": [
            {
                "term": "Control Qubit",
                "definition": "The qubit whose state determines whether the target operation fires.",
            },
            {
                "term": "Target Qubit",
                "definition": "The qubit that receives an X (NOT) flip when the control is |1⟩.",
            },
        ],
        "diagram": {
            "type": "gate_matrix_cards",
            "title": "CNOT Truth Table (Control=q0, Target=q1)",
            "gates": [
                {"symbol": "00", "name": "Control = 0", "action": "|00⟩ → |00⟩"},
                {"symbol": "01", "name": "Control = 0", "action": "|01⟩ → |01⟩"},
                {"symbol": "10", "name": "Control = 1", "action": "|10⟩ → |11⟩"},
                {"symbol": "11", "name": "Control = 1", "action": "|11⟩ → |10⟩"},
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Prepare Control: Apply X(0) so qubit 0 is |1⟩ and qubit 1 is |0⟩.",
            "Step 2 — Apply qc.cx(0, 1): Since control q0 = 1, target q1 flips from 0 to 1.",
            "Step 3 — Observe Outcome: In Qiskit bit order (q1 q0), the result is 100% '11'.",
            "Step 4 — Try Control = 0: Remove qc.x(0) to verify CNOT leaves |00⟩ untouched.",
        ],
        "practical_example": {
            "experiment_id": "cnot_truth_demo",
            "experiment_name": "CNOT Conditional Flip (|01⟩ → |11⟩)",
            "description": "Set control qubit 0 to |1⟩ with X(0), apply CNOT(0, 1), and measure both qubits.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(2, 2)\n"
                "# Set control qubit q0 = 1\n"
                "qc.x(0)\n"
                "# CNOT with control=0, target=1 flips q1 to 1\n"
                "qc.cx(0, 1)\n"
                "qc.measure([0, 1], [0, 1])\n"
            ),
            "expected_distribution": {"11": 1.0},
            "expected_summary": "Control q0 is |1⟩, so CNOT flips target q1 to |1⟩, giving 100% '11'.",
            "key_learning_points": [
                "CNOT flips the target qubit if and only if the control qubit is |1⟩.",
                "Adding qc.h(0) instead of qc.x(0) turns this circuit into a Bell state!",
            ],
        },
        "expected_output": "100% '11' across all shots.",
        "quiz": {
            "question": "If q0 = |0⟩ (control) and q1 = |1⟩ (target), what does qc.cx(0, 1) produce?",
            "options": ["q0=1, q1=1", "q0=0, q1=0", "q0=0, q1=1 (unchanged)", "50/50 superposition"],
            "correct_index": 2,
            "explanation": "Because the control qubit q0 is |0⟩, CNOT leaves target qubit q1 unchanged.",
        },
    },
    {
        "id": "quantum-circuits",
        "order": 10,
        "title": "Quantum Circuits",
        "short_title": "Quantum Circuits",
        "category": "Multi-Qubit Operations",
        "difficulty": "Intermediate",
        "estimated_minutes": 15,
        "has_priority_lab": False,
        "summary": "Compose multi-qubit registers, circuit depth, barriers, and cascading GHZ circuits in Qiskit.",
        "introduction": (
            "A quantum circuit is an ordered timeline of quantum wires (qubits), unitary gates, barriers, and classical measurements. "
            "Circuit depth measures the longest sequential path of gates—critical on noisy quantum hardware—while multi-qubit wiring "
            "scales entanglement across 3 or more qubits, such as the 3-qubit GHZ state (|000⟩ + |111⟩)/√2."
        ),
        "learning_objectives": [
            "Read quantum circuit wires left-to-right and interpret circuit depth.",
            "Build a 3-qubit GHZ state using cascading Hadamard and CNOT gates.",
            "Understand why Qiskit orders bitstrings right-to-left (q₂ q₁ q₀).",
        ],
        "beginner_explanation": (
            "Think of a quantum circuit like musical sheet music: each horizontal line is one qubit moving through time from left to right, "
            "and each gate box is a note played on that qubit—or a chord linking multiple qubits together."
        ),
        "math_representation": "|GHZ₃⟩ = (1/√2)(|000⟩ + |111⟩) = CX(0,2) · CX(0,1) · (H ⊗ I ⊗ I)|000⟩",
        "real_world_analogy": (
            "Like a multi-track audio timeline or assembly line where operations execute left-to-right and depth determines total execution time."
        ),
        "important_definitions": [
            {
                "term": "Circuit Depth",
                "definition": "The number of sequential time-steps (layers) required to execute all gates in a circuit.",
            },
            {
                "term": "GHZ State",
                "definition": "A maximally entangled 3+ qubit state (|000⟩ + |111⟩)/√2 where all qubits always agree.",
            },
        ],
        "diagram": {
            "type": "entanglement_link",
            "title": "3-Qubit GHZ Quantum Circuit",
            "qubits": ["q0: H", "q1: CX(0,1)", "q2: CX(0,2)", "Measure All"],
            "outcomes": ["|000⟩ (50%)", "|111⟩ (50%)"],
        },
        "step_by_step_theory": [
            "Step 1 — Allocate Registers: QuantumCircuit(3, 3) creates 3 qubits and 3 classical bits.",
            "Step 2 — Superpose q0: H(0) creates (|0⟩ + |1⟩)/√2 ⊗ |00⟩.",
            "Step 3 — Cascade CNOTs: CX(0,1) and CX(0,2) entangle all three qubits together.",
            "Step 4 — Measure: Only '000' (~50%) and '111' (~50%) appear; the other 6 bitstrings have 0% probability.",
        ],
        "practical_example": {
            "experiment_id": "ghz_entanglement",
            "experiment_name": "3-Qubit GHZ Entanglement Circuit",
            "description": "Entangle 3 qubits so all three collapse strictly into '000' or '111' together.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(3, 3)\n"
                "qc.h(0)\n"
                "qc.cx(0, 1)\n"
                "qc.cx(0, 2)\n"
                "qc.measure([0, 1, 2], [0, 1, 2])\n"
            ),
            "expected_distribution": {"000": 0.5, "111": 0.5},
            "expected_summary": "All three qubits share the GHZ state (|000⟩ + |111⟩)/√2, producing ~50% '000' and ~50% '111'.",
            "key_learning_points": [
                "Six mismatched 3-bit outcomes (001, 010, 011, 100, 101, 110) have 0% probability.",
                "Multi-qubit entanglement extends naturally from 2-qubit Bell pairs.",
            ],
        },
        "expected_output": "Approximately 50% '000' and 50% '111'.",
        "quiz": {
            "question": "In a 3-qubit GHZ circuit (|000⟩ + |111⟩)/√2, which bitstrings are ideally expected?",
            "options": [
                "All 8 bitstrings equally (12.5% each)",
                "Only '000' and '111' (~50% each)",
                "Only '010' and '101'",
                "100% '111'",
            ],
            "correct_index": 1,
            "explanation": "Cascading CNOTs tie all three qubits together so they collapse strictly to '000' or '111'.",
        },
    },
    {
        "id": "quantum-teleportation",
        "order": 11,
        "title": "Quantum Teleportation",
        "short_title": "Teleportation",
        "category": "Quantum Protocols",
        "difficulty": "Intermediate",
        "estimated_minutes": 18,
        "has_priority_lab": False,
        "summary": "Transfer an unknown qubit state across a shared Bell pair using entanglement and classical corrections.",
        "introduction": (
            "Quantum teleportation transmits an unknown quantum state |ψ⟩ from Alice (qubit 0) to Bob (qubit 2) "
            "without physically sending the particle and without violating the No-Cloning Theorem. "
            "Alice and Bob share an entangled Bell pair (q1, q2), Alice couples q0 with q1, and Bob reconstructs |ψ⟩ on q2."
        ),
        "learning_objectives": [
            "Explain why teleportation requires both entanglement AND classical communication.",
            "Understand how No-Cloning is respected because Alice's original state is destroyed.",
            "Simulate teleportation of a prepared |1⟩ state from q0 onto q2.",
        ],
        "beginner_explanation": (
            "Quantum teleportation is like a quantum fax machine that destroys the original! "
            "Alice entangles her secret qubit with half of a shared Bell pair; Bob uses the correlation plus two correction gates "
            "to recreate the exact state on his distant qubit."
        ),
        "math_representation": "|ψ⟩₀ ⊗ |Φ+⟩₁₂  →  Bell Coupling (q0, q1) + CX₁₂, CZ₀₂  →  |ψ⟩₂",
        "real_world_analogy": (
            "Transferring a fragile sculpture's exact blueprint across two linked quantum molds where the original mold dissolves as the remote copy forms."
        ),
        "important_definitions": [
            {
                "term": "No-Cloning Theorem",
                "definition": "Proves no unitary gate can duplicate an arbitrary unknown quantum state.",
            },
            {
                "term": "Bell Coupling",
                "definition": "Applying CNOT(0,1) + H(0) to project two qubits onto the Bell basis.",
            },
        ],
        "diagram": {
            "type": "protocol_flow",
            "title": "3-Qubit Quantum Teleportation Protocol",
            "stages": [
                "Prepare |ψ⟩ on q0",
                "Bell pair on (q1, q2)",
                "Alice couples (q0, q1)",
                "Bob applies CX & CZ → q2 = |ψ⟩",
            ],
        },
        "step_by_step_theory": [
            "Step 1 — Prepare Message: Put q0 into |1⟩ using qc.x(0).",
            "Step 2 — Share Bell Pair: Apply H(1) and CX(1, 2) to entangle q1 and q2.",
            "Step 3 — Alice's Coupling: Apply CX(0, 1) and H(0).",
            "Step 4 — Bob's Reconstruction: Apply CX(1, 2) and CZ(0, 2), then measure q2 → 100% '1'!",
        ],
        "practical_example": {
            "experiment_id": "quantum_teleportation",
            "experiment_name": "Teleporting |1⟩ from Qubit 0 to Qubit 2",
            "description": "Teleport an X-prepared |1⟩ state from q0 to q2 and verify q2 measures '1'.",
            "default_shots": 1000,
            "starter_code": (
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(3, 1)\n"
                "# Prepare message state |1> on q0\n"
                "qc.x(0)\n"
                "qc.barrier()\n"
                "# Create shared Bell pair between q1 and q2\n"
                "qc.h(1)\n"
                "qc.cx(1, 2)\n"
                "qc.barrier()\n"
                "# Alice couples q0 with q1\n"
                "qc.cx(0, 1)\n"
                "qc.h(0)\n"
                "qc.barrier()\n"
                "# Bob's conditional corrections (deferred measurement form)\n"
                "qc.cx(1, 2)\n"
                "qc.cz(0, 2)\n"
                "# Verify Bob's qubit q2 received |1>\n"
                "qc.measure(2, 0)\n"
            ),
            "expected_distribution": {"1": 1.0},
            "expected_summary": "Bob's qubit q2 reconstructs Alice's |1⟩ state with 100% probability.",
            "key_learning_points": [
                "Alice's original q0 state is scrambled, preserving No-Cloning.",
                "Try changing qc.x(0) to qc.h(0) to teleport |+⟩ and observe 50/50 on q2.",
            ],
        },
        "expected_output": "100% '1' measured on Bob's qubit q2.",
        "quiz": {
            "question": "Does quantum teleportation violate the No-Cloning Theorem?",
            "options": [
                "Yes, both Alice and Bob keep identical copies",
                "No, Alice's original state is destroyed during the protocol",
                "Only when 1,000 shots are used",
                "Only for classical bits",
            ],
            "correct_index": 1,
            "explanation": "Alice's Bell measurement destroys her original state, so only one copy exists at Bob's qubit.",
        },
    },
    {
        "id": "quantum-fourier-transform",
        "order": 12,
        "title": "Quantum Fourier Transform",
        "short_title": "QFT",
        "category": "Quantum Algorithms",
        "difficulty": "Advanced",
        "estimated_minutes": 20,
        "has_priority_lab": False,
        "summary": "Transform computational basis states into periodic Fourier phases using H, controlled-phase, and SWAP gates.",
        "introduction": (
            "The Quantum Fourier Transform (QFT) is the quantum analogue of the Discrete Fourier Transform and powers "
            "Shor's factoring algorithm and Quantum Phase Estimation. It maps computational basis states |x⟩ into uniform "
            "superpositions whose relative phases encode x as frequencies around the complex unit circle."
        ),
        "learning_objectives": [
            "Explain how QFT encodes numbers into relative phases rather than Z-basis counts.",
            "Identify the building blocks of QFT: Hadamard, controlled-phase (cp), and SWAP gates.",
            "Verify coherent QFT execution by applying QFT followed by Inverse QFT (QFT†) on |10⟩.",
        ],
        "beginner_explanation": (
            "Just as an audio Fourier transform converts sound waves into frequencies, QFT encodes numbers into spinning quantum clock hands (phases). "
            "To prove QFT preserved the exact phase information, we run QFT followed by Inverse QFT (QFT†) and recover |10⟩ with 100% accuracy."
        ),
        "math_representation": "QFT|x⟩ = (1/√N) Σ_k e^(2πixk/N) |k⟩,   QFT† · QFT = I",
        "real_world_analogy": (
            "Like translating a chord into musical frequency notes and then synthesizing those exact notes back into the original sound."
        ),
        "important_definitions": [
            {
                "term": "Controlled-Phase Gate CP(θ)",
                "definition": "Adds phase e^(iθ) to |11⟩ only, building binary fractional rotations.",
            },
            {
                "term": "Inverse QFT (QFT†)",
                "definition": "Conjugate-transpose reversal of QFT used to decode frequency phases back to bitstrings.",
            },
        ],
        "diagram": {
            "type": "qft_circuit",
            "title": "2-Qubit QFT → Inverse QFT Round-Trip",
            "stages": ["Prepare |10⟩", "QFT (H, CP(π/2), H, SWAP)", "QFT† (SWAP, H, CP(-π/2), H)", "Recover |10⟩ (100%)"],
        },
        "step_by_step_theory": [
            "Step 1 — Prepare |10⟩: Set q1 = 1, q0 = 0.",
            "Step 2 — Forward QFT: Apply H(1), CP(π/2, 0, 1), H(0), SWAP(0, 1).",
            "Step 3 — Inverse QFT: Reverse the sequence with negative phase CP(−π/2).",
            "Step 4 — Measure: Interference decodes the phases cleanly back into '10' (100%).",
        ],
        "practical_example": {
            "experiment_id": "qft_roundtrip",
            "experiment_name": "2-Qubit QFT & Inverse QFT Verification",
            "description": "Prepare |10⟩, transform into the Fourier basis via QFT, and decode back to |10⟩ with QFT†.",
            "default_shots": 1000,
            "starter_code": (
                "import math\n"
                "from qiskit import QuantumCircuit\n\n"
                "qc = QuantumCircuit(2, 2)\n"
                "# Prepare computational state |10> (q1=1, q0=0)\n"
                "qc.x(1)\n"
                "qc.barrier()\n"
                "# 2-qubit QFT\n"
                "qc.h(1)\n"
                "qc.cp(math.pi / 2, 0, 1)\n"
                "qc.h(0)\n"
                "qc.swap(0, 1)\n"
                "qc.barrier()\n"
                "# Inverse QFT (QFT dagger)\n"
                "qc.swap(0, 1)\n"
                "qc.h(0)\n"
                "qc.cp(-math.pi / 2, 0, 1)\n"
                "qc.h(1)\n"
                "qc.measure([0, 1], [0, 1])\n"
            ),
            "expected_distribution": {"10": 1.0},
            "expected_summary": "QFT followed by QFT† acts as the identity, returning '10' with 100% probability.",
            "key_learning_points": [
                "QFT stores computational values inside relative quantum phases.",
                "Removing the Inverse QFT block reveals uniform 25% probabilities across 00, 01, 10, 11.",
            ],
        },
        "expected_output": "100% '10' after the QFT + QFT† round-trip.",
        "quiz": {
            "question": "If you apply 2-qubit QFT to |10⟩ and measure immediately WITHOUT Inverse QFT, what Z-basis probabilities appear?",
            "options": [
                "100% '10'",
                "~25% each for '00', '01', '10', and '11'",
                "50% '00' and 50% '11'",
                "100% '00'",
            ],
            "correct_index": 1,
            "explanation": "QFT places computational basis states into uniform superpositions where information lives in relative phases.",
        },
    },
]

# Aliases keep legacy links / bookmarks working seamlessly
TOPIC_ALIASES: dict[str, str] = {
    "bell-state": "quantum-entanglement",
    "deutsch-jozsa-algorithm": "quantum-circuits",
    "grovers-search-algorithm": "quantum-circuits",
}

TOPICS_BY_ID: dict[str, dict[str, Any]] = {t["id"]: t for t in TOPICS}
for _alias, _target in TOPIC_ALIASES.items():
    if _target in TOPICS_BY_ID and _alias not in TOPICS_BY_ID:
        TOPICS_BY_ID[_alias] = TOPICS_BY_ID[_target]

TOPICS_BY_EXPERIMENT: dict[str, dict[str, Any]] = {
    t["practical_example"]["experiment_id"]: t for t in TOPICS
}


def resolve_topic(topic_id: str) -> dict[str, Any] | None:
    canonical = TOPIC_ALIASES.get(topic_id, topic_id)
    return TOPICS_BY_ID.get(canonical)


LAB_PRESETS: list[dict[str, str]] = [
    {
        "id": "basic",
        "title": "Basic Quantum Circuit",
        "topic_id": "intro-quantum-computing",
        "description": "Initialize 1 qubit in |0⟩, flip to |1⟩ with Pauli-X, and measure.",
        "code": TOPICS_BY_ID["intro-quantum-computing"]["practical_example"]["starter_code"],
    },
    {
        "id": "superposition",
        "title": "Superposition (Hadamard)",
        "topic_id": "superposition",
        "description": "Apply Hadamard gate H to put 1 qubit into 50/50 superposition |+⟩.",
        "code": TOPICS_BY_ID["superposition"]["practical_example"]["starter_code"],
    },
    {
        "id": "entanglement",
        "title": "Entanglement (Bell State)",
        "topic_id": "quantum-entanglement",
        "description": "Apply H(0) + CNOT(0, 1) to generate correlated Bell pair (|00⟩ + |11⟩)/√2.",
        "code": TOPICS_BY_ID["quantum-entanglement"]["practical_example"]["starter_code"],
    },
    {
        "id": "measurement",
        "title": "Quantum Measurement (Ry)",
        "topic_id": "quantum-measurement",
        "description": "Use Ry(π/3) rotation to bias measurement toward 75% '0' and 25% '1'.",
        "code": TOPICS_BY_ID["quantum-measurement"]["practical_example"]["starter_code"],
    },
    {
        "id": "gates",
        "title": "Quantum Gates (H·Z·H = X)",
        "topic_id": "quantum-gates",
        "description": "Demonstrate how Hadamard converts a Z phase flip into an X bit flip.",
        "code": TOPICS_BY_ID["quantum-gates"]["practical_example"]["starter_code"],
    },
]
