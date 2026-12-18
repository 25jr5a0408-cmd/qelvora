"""AI Quantum Tutor integration (Gemini / OpenAI) with honest rule-based fallback and English + Telugu support."""

from __future__ import annotations

import json
from typing import Any

import httpx

from .analyzer import analyze_experiment_result
from .config import settings
from .curriculum import TOPICS_BY_ID

EXPLANATION_QUESTIONS = [
    "1. What does this quantum circuit do?",
    "2. What does each gate do?",
    "3. Why was this circuit created?",
    "4. What output was expected?",
    "5. What output was actually obtained?",
    "6. Why did this output occur?",
    "7. Does the result agree with the expected behavior?",
    "8. What mistakes could explain an unexpected result?",
    "9. What should the student learn from this experiment?",
    "10. What can the student try next?",
]

GATE_GLOSSARY_EN = {
    "h": "Hadamard (H): Creates an equal superposition (|0⟩ + |1⟩)/√2 from |0⟩, or maps |1⟩ to (|0⟩ − |1⟩)/√2.",
    "x": "Pauli-X (X): Quantum NOT gate that flips |0⟩ ↔ |1⟩.",
    "y": "Pauli-Y (Y): Rotates 180° around the Y-axis on the Bloch sphere, flipping state and phase.",
    "z": "Pauli-Z (Z): Phase-flip gate leaving |0⟩ unchanged and multiplying |1⟩ by −1.",
    "cx": "CNOT (CX): Entangles two qubits by flipping the target qubit if and only if the control qubit is |1⟩.",
    "cz": "Controlled-Z (CZ): Applies a −1 phase flip only when both control and target qubits are |1⟩.",
    "ry": "Ry(θ): Rotates the qubit state around the Bloch sphere Y-axis by angle θ.",
    "rz": "Rz(θ): Applies a relative phase rotation by angle θ around the Z-axis.",
    "rx": "Rx(θ): Rotates the qubit state around the X-axis by angle θ.",
    "cp": "Controlled-Phase CP(θ): Adds phase e^(iθ) to the |11⟩ component (used in QFT).",
    "swap": "SWAP: Exchanges the quantum states of two qubits.",
    "measure": "Measure: Collapses the qubit into classical bit 0 or 1 according to Born's rule.",
}

GATE_GLOSSARY_TE = {
    "h": "హడమార్డ్ గేట్ (H): |0⟩ స్థితిని సమాన సూపర్‌పొజిషన్ (|0⟩ + |1⟩)/√2 లోకి మారుస్తుంది (50% '0', 50% '1').",
    "x": "పౌలీ-X గేట్ (X): క్వాంటం NOT గేట్; ఇది |0⟩ ను |1⟩ గా మరియు |1⟩ ను |0⟩ గా మారుస్తుంది.",
    "y": "పౌలీ-Y గేట్ (Y): బ్లోచ్ గోళంపై Y-అక్షం చుట్టూ 180° తిప్పుతుంది.",
    "z": "పౌలీ-Z గేట్ (Z): ఫేజ్-ఫ్లిప్ గేట్; |0⟩ ని మార్చదు కానీ |1⟩ కి మైనస్ (−1) ఫేజ్ ఇస్తుంది.",
    "cx": "CNOT (CX) గేట్: కంట్రోల్ క్యూబిట్ |1⟩ అయినప్పుడు మాత్రమే టార్గెట్ క్యూబిట్‌ను ఫ్లిప్ చేసి ఎంటాంగిల్‌మెంట్ సృష్టిస్తుంది.",
    "cz": "Controlled-Z (CZ): రెండు క్యూబిట్లు |1⟩ స్థితిలో ఉన్నప్పుడు మాత్రమే −1 ఫేజ్ ఇస్తుంది.",
    "ry": "Ry(θ): Y-అక్షం చుట్టూ θ కోణంతో క్యూబిట్ సంభావ్యతను నియంత్రిస్తుంది.",
    "cp": "Controlled-Phase CP(θ): |11⟩ స్థితికి e^(iθ) ఫేజ్ జతచేస్తుంది (QFT లో ఉపయోగిస్తారు).",
    "swap": "SWAP: రెండు క్యూబిట్ల క్వాంటం స్థితులను పరస్పరం మారుస్తుంది.",
    "measure": "కొలత (Measure): సూపర్‌పొజిషన్ స్థితిని క్లాసికల్ 0 లేదా 1 బిట్‌గా కొలుస్తుంది.",
}


def _describe_gates(gates: list[str], lang: str = "en") -> str:
    unique: list[str] = []
    for g in gates:
        if g not in unique:
            unique.append(g)
    glossary = GATE_GLOSSARY_TE if lang == "te" else GATE_GLOSSARY_EN
    if not unique:
        return (
            "మీ సర్క్యూట్‌లో ప్రత్యేక క్వాంటం గేట్లు లేవు; నేరుగా కొలత మాత్రమే ఉంది."
            if lang == "te"
            else "No quantum gates were applied before measurement, so qubits remain in |0⟩."
        )
    parts = [glossary.get(g, f"{g.upper()}: Quantum gate operation.") for g in unique]
    return " ".join(parts)


def _rule_based_10_points(
    context: dict[str, Any],
    language: str = "en",
) -> dict[str, Any]:
    """Generate scientifically accurate, context-aware 10-point explanation without an external LLM."""
    topic_id = context.get("topic_id", "superposition")
    topic = TOPICS_BY_ID.get(topic_id, TOPICS_BY_ID["superposition"])
    practical = topic["practical_example"]

    gates = context.get("gates") or []
    num_qubits = int(context.get("num_qubits") or 1)
    shots = int(context.get("shots") or practical["default_shots"])
    counts = context.get("actual_counts") or {}
    probs = context.get("actual_probabilities") or {}
    expected_dist = context.get("expected_distribution") or practical["expected_distribution"]
    error_message = context.get("error_message")
    user_claim = context.get("user_claim")

    analysis = analyze_experiment_result(
        topic_id=topic["id"],
        shots=shots,
        counts=counts,
        probabilities=probs,
        gates=gates,
        circuit_ops=context.get("circuit_ops") or [],
        num_qubits=num_qubits,
        theoretical_circuit_probs=context.get("theoretical_circuit_probabilities"),
        user_choice=user_claim,
        error_message=error_message,
    )

    agree_text = (
        "Yes — the observed counts fall within expected statistical shot noise for this experiment."
        if analysis["is_consistent_with_expected"]
        else "No — the observed output differs from the lesson's canonical expected distribution."
    )

    if error_message:
        actual_text = f"Execution stopped with error: {error_message}"
        why_text = "Because the circuit raised a validation or runtime error before reaching Qiskit Aer simulation."
        agree_text = "No — the simulator could not complete measurement."
    else:
        actual_text = f"Counts: {counts} (Probabilities: {probs}) over {shots} shots."
        if topic["id"] == "superposition" and "h" in gates:
            why_text = (
                "The Hadamard gate placed qubit 0 into |+⟩ = (|0⟩ + |1⟩)/√2. Each of the "
                f"{shots} measurement shots randomly collapsed to 0 or 1 with 50% probability each, "
                "producing natural binomial sampling variation around 50/50."
            )
        elif topic["id"] in {"bell-state", "quantum-entanglement"} and "h" in gates and "cx" in gates:
            why_text = (
                "Hadamard created (|0⟩ + |1⟩)/√2 on qubit 0, and CNOT flipped qubit 1 whenever qubit 0 was |1⟩, "
                "yielding the entangled Bell state (|00⟩ + |11⟩)/√2. Therefore measuring both qubits always yields correlated pairs ('00' or '11')."
            )
        else:
            why_text = analysis["summary"]

    mistakes_list = analysis["likely_mistakes"] or [
        "Forgetting to add qc.measure(...), applying an even number of H gates (which cancel out), omitting CNOT for entanglement, or misreading Qiskit's right-to-left bit ordering."
    ]
    next_steps = (
        "Try changing shots from 100 to 4000 to watch shot noise shrink, or add/remove a gate (such as a second qc.h(0) or qc.x(1)) and observe how the output changes!"
    )

    en_sections = [
        {"question": EXPLANATION_QUESTIONS[0], "answer": f"This {num_qubits}-qubit circuit runs '{practical['experiment_name']}' using gates [{', '.join(gates) or 'none'}] and measures the resulting quantum state across {shots} shots."},
        {"question": EXPLANATION_QUESTIONS[1], "answer": _describe_gates(gates, "en")},
        {"question": EXPLANATION_QUESTIONS[2], "answer": f"It demonstrates '{topic['title']}': {topic['summary']}"},
        {"question": EXPLANATION_QUESTIONS[3], "answer": f"Expected ideal probabilities: {expected_dist}. {practical['expected_summary']}"},
        {"question": EXPLANATION_QUESTIONS[4], "answer": actual_text},
        {"question": EXPLANATION_QUESTIONS[5], "answer": why_text},
        {"question": EXPLANATION_QUESTIONS[6], "answer": agree_text},
        {"question": EXPLANATION_QUESTIONS[7], "answer": " ".join(mistakes_list)},
        {"question": EXPLANATION_QUESTIONS[8], "answer": " ".join(practical["key_learning_points"])},
        {"question": EXPLANATION_QUESTIONS[9], "answer": next_steps},
    ]

    te_questions = [
        "1. ఈ క్వాంటం సర్క్యూట్ ఏమి చేస్తుంది?",
        "2. ప్రతి గేట్ ఏమి పనిచేస్తుంది?",
        "3. ఈ సర్క్యూట్ ఎందుకు రూపొందించబడింది?",
        "4. ఏ ఫలితం (Output) ఆశించబడింది?",
        "5. వాస్తవంగా ఏ ఫలితం వచ్చింది?",
        "6. ఈ ఫలితం ఎందుకు వచ్చింది?",
        "7. ఫలితం ఆశించిన ప్రవర్తనతో సరిపోలుతుందా?",
        "8. ఊహించని ఫలితానికి ఏ తప్పులు కారణం కావచ్చు?",
        "9. ఈ ప్రయోగం నుండి విద్యార్థి ఏమి నేర్చుకోవాలి?",
        "10. తర్వాత విద్యార్థి ఏమి ప్రయత్నించవచ్చు?",
    ]

    te_agree = (
        "అవును — వచ్చిన కొలతల సంఖ్య సాధారణ క్వాంటం షాట్ వైవిధ్యం (statistical shot noise) పరిధిలోనే ఉంది మరియు ఆశించిన సిద్ధాంతంతో సరిపోలుతోంది."
        if analysis["is_consistent_with_expected"]
        else "లేదు — వచ్చిన ఫలితం ఈ పాఠం యొక్క ఆశించిన పంపిణీ కంటే భిన్నంగా ఉంది. గేట్ల క్రమాన్ని లేదా క్యూబిట్ ఇండెక్స్‌ను పరిశీలించండి."
    )

    te_sections = [
        {"question": te_questions[0], "answer": f"ఈ {num_qubits}-క్యూబిట్ సర్క్యూట్ '{topic['title']}' ప్రయోగాన్ని [{', '.join(gates) or 'none'}] గేట్లతో {shots} షాట్ల పాటు Qiskit Aer సిమ్యులేటర్‌పై నడుపుతుంది."},
        {"question": te_questions[1], "answer": _describe_gates(gates, "te")},
        {"question": te_questions[2], "answer": f"క్వాంటం కంప్యూటింగ్‌లోని '{topic['title']}' సూత్రాన్ని ప్రాక్టికల్‌గా అర్థం చేసుకోవడానికి ఈ సర్క్యూట్ రూపొందించబడింది."},
        {"question": te_questions[3], "answer": f"ఆశించిన ఆదర్శ సంభావ్యత (Expected probabilities): {expected_dist}."},
        {"question": te_questions[4], "answer": f"వాస్తవంగా వచ్చిన కౌంట్లు: {counts} (సంభావ్యతలు: {probs})."},
        {"question": te_questions[5], "answer": (
            "హడమార్డ్ గేట్ క్యూబిట్‌ను 50/50 సూపర్‌పొజిషన్‌లో ఉంచుతుంది కాబట్టి ప్రతి షాట్ యాదృచ్ఛికంగా '0' లేదా '1' గా కొలవబడుతుంది."
            if topic["id"] == "superposition"
            else "హడమార్డ్ + CNOT గేట్లు రెండు క్యూబిట్లను ఎంటాంగిల్ చేస్తాయి, అందువల్ల కొలతలో '00' మరియు '11' మాత్రమే కలిసి వస్తాయి."
            if topic["id"] in {"bell-state", "quantum-entanglement"}
            else "మీ సర్క్యూట్‌లోని యూనిటరీ గేట్లు క్వాంటం ఆంప్లిట్యూడ్‌లను మార్చడం వల్ల ఈ సంభావ్యతా పంపిణీ ఏర్పడింది."
        )},
        {"question": te_questions[6], "answer": te_agree},
        {"question": te_questions[7], "answer": "qc.measure() మర్చిపోవడం, రెండు H గేట్లు వరుసగా వేయడం (రద్దయిపోతాయి), లేదా CNOT గేట్‌ను తొలగించడం వల్ల ఫలితం మారవచ్చు. అలాగే తక్కువ షాట్లలో సహజ యాదృచ్ఛిక మార్పులు రావడం సాధారణమే."},
        {"question": te_questions[8], "answer": "క్వాంటం కొలతలు సహజంగానే సంభావ్యతపై (probabilistic) ఆధారపడి ఉంటాయి; షాట్ల సంఖ్య పెరిగేకొద్దీ ఫలితాలు ఆదర్శ సంభావ్యతకు దగ్గరవుతాయి."},
        {"question": te_questions[9], "answer": "షాట్ల సంఖ్యను 100 నుండి 4000 వరకు మార్చి చూడండి, లేదా qc.x() / రెండో qc.h() జోడించి సర్క్యూట్ ప్రవర్తన ఎలా మారుతుందో పరీక్షించండి."},
    ]

    result: dict[str, Any] = {
        "ai_connected": False,
        "provider": "rule_based_fallback",
        "notice": (
            "AI API key is not configured on the backend. Showing QELVORA's honest, "
            "verified rule-based Quantum Tutor analysis based on your actual circuit and Aer results."
        ),
        "english": en_sections,
        "telugu": te_sections if language in {"te", "both"} else None,
        "analysis": analysis,
    }
    return result


async def _call_gemini(prompt: str) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.35},
    }
    async with httpx.AsyncClient(timeout=35.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]


async def _call_openai(system_prompt: str, user_prompt: str) -> str:
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.OPENAI_MODEL,
        "temperature": 0.35,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    async with httpx.AsyncClient(timeout=35.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


async def generate_ai_explanation(
    context: dict[str, Any],
    language: str = "en",
) -> dict[str, Any]:
    """Generate the 10-point AI explanation via live LLM if configured, else honest fallback."""
    fallback = _rule_based_10_points(context, language=language)
    provider = settings.active_ai_provider
    if not provider:
        return fallback

    want_telugu = language in {"te", "both"}
    system_prompt = (
        "You are QELVORA's AI Quantum Tutor. Explain quantum computing circuits clearly for beginners, "
        "respecting quantum statistics (never mark valid shot noise as a bug). "
        "Return ONLY valid JSON with key 'english' (list of 10 objects with 'question' and 'answer')"
        + (" and key 'telugu' (list of 10 objects with 'question' and 'answer' translated into clear natural Telugu)." if want_telugu else ".")
    )
    user_prompt = (
        f"Experiment Context:\n{json.dumps(context, indent=2)}\n\n"
        f"Answer all 10 questions in order:\n" + "\n".join(EXPLANATION_QUESTIONS)
    )

    try:
        if provider == "gemini":
            raw = await _call_gemini(f"{system_prompt}\n\n{user_prompt}")
        else:
            raw = await _call_openai(system_prompt, user_prompt)

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
        parsed = json.loads(cleaned.strip())
        return {
            "ai_connected": True,
            "provider": provider,
            "notice": f"Live explanation generated via {provider.upper()} AI Tutor.",
            "english": parsed.get("english", fallback["english"]),
            "telugu": parsed.get("telugu", fallback["telugu"]) if want_telugu else None,
            "analysis": fallback["analysis"],
        }
    except Exception as exc:
        fallback["notice"] = (
            f"Live {provider.upper()} AI request failed ({exc}). Showing verified rule-based fallback instead."
        )
        return fallback


def _rule_based_chat_reply(
    message: str,
    context: dict[str, Any],
    language: str = "en",
) -> str:
    q = message.lower().strip()
    topic_id = context.get("topic_id", "superposition")
    topic = TOPICS_BY_ID.get(topic_id, TOPICS_BY_ID["superposition"])
    code = context.get("code") or topic["practical_example"]["starter_code"]
    counts = context.get("actual_counts")
    shots = context.get("shots")
    gates = context.get("gates") or []

    if language == "te" or "telugu" in q or "తెలుగు" in q:
        if "qubit" in q or "క్యూబిట్" in q:
            return (
                "క్యూబిట్ (Qubit) అనేది క్వాంటం కంప్యూటర్‌లో సమాచారానికి ప్రాథమిక ప్రమాణం. క్లాసికల్ బిట్ 0 లేదా 1 లో మాత్రమే ఉంటుంది, "
                "కానీ క్యూబిట్ |ψ⟩ = α|0⟩ + β|1⟩ అనే సూపర్‌పొజిషన్ స్థితిలో ఉండగలదు."
            )
        if "hadamard" in q or "హడమార్డ్" in q or "h gate" in q:
            return (
                "హడమార్డ్ గేట్ (H) క్యూబిట్‌ను |0⟩ స్థితి నుండి సమాన 50/50 సూపర్‌పొజిషన్ |+⟩ = (|0⟩ + |1⟩)/√2 లోకి మారుస్తుంది. "
                "దీనివల్ల కొలతలో '0' మరియు '1' దాదాపు సమానంగా వస్తాయి."
            )
        if "cnot" in q or "entangle" in q:
            return (
                "హడమార్డ్ (H) మరియు CNOT (CX) గేట్లు రెండు క్యూబిట్లను ఎంటాంగిల్ చేసి బెల్ స్టేట్ (|00⟩ + |11⟩)/√2 ను సృష్టిస్తాయి. "
                "అందువల్ల కొలిచినప్పుడు '00' (~50%) మరియు '11' (~50%) మాత్రమే వస్తాయి, '01' లేదా '10' రావు."
            )
        return (
            f"ప్రస్తుతం మీరు '{topic['title']}' పాఠంలో ఉన్నారు. "
            + (f"మీ తాజా సిమ్యులేషన్ ({shots} షాట్లు) కౌంట్లు: {counts} (గేట్లు: {', '.join(gates) or 'none'}). " if counts else "")
            + "క్వాంటం కొలతలు సంభావ్యతపై ఆధారపడతాయి కాబట్టి షాట్ల సంఖ్య మారినప్పుడు చిన్న తేడాలు రావడం సహజం. సిమ్యులేటర్‌లో గేట్లను మార్చి ప్రయోగం చేసి చూడండి!"
        )

    if "line by line" in q or "explain this qiskit code" in q or "code" in q:
        lines = [ln.strip() for ln in code.splitlines() if ln.strip() and not ln.strip().startswith("#")]
        explanations = []
        for idx, ln in enumerate(lines, start=1):
            if "QuantumCircuit" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Initializes the quantum and classical bit registers starting in |0⟩.")
            elif ".h(" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Applies a Hadamard gate to create an equal superposition.")
            elif ".cx(" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Applies a CNOT gate to entangle control and target qubits.")
            elif ".x(" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Applies a Pauli-X bit-flip gate (|0⟩ ↔ |1⟩).")
            elif ".z(" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Applies a Pauli-Z phase-flip gate (|1⟩ → −|1⟩).")
            elif ".ry(" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Rotates the qubit state around the Y-axis to set custom probabilities.")
            elif ".measure" in ln:
                explanations.append(f"Line {idx} (`{ln}`): Measures the quantum register into classical bits so Qiskit Aer can count outcomes.")
            else:
                explanations.append(f"Line {idx} (`{ln}`): Executes a quantum circuit instruction or helper step.")
        return "Here is a line-by-line walkthrough of your current Qiskit circuit:\n\n" + "\n".join(explanations)

    if "what is a qubit" in q or "qubit" in q and "what" in q:
        return (
            "A **qubit (quantum bit)** is the fundamental unit of quantum information. While a classical bit is strictly 0 or 1, "
            "a qubit can exist in a quantum superposition |ψ⟩ = α|0⟩ + β|1⟩ where |α|² + |β|² = 1. When measured, it collapses to 0 with probability |α|² or 1 with probability |β|²."
        )

    if "cnot" in q or "cx" in q:
        return (
            "A **CNOT (Controlled-NOT / `qc.cx(control, target)`) gate** is a two-qubit conditional gate. "
            "If the control qubit is `|0⟩`, the target qubit stays unchanged; if the control qubit is `|1⟩`, it flips the target (`|0⟩ ↔ |1⟩`). "
            "When combined with a Hadamard gate (`qc.h(0); qc.cx(0, 1)`), CNOT creates the entangled Bell state `(|00⟩ + |11⟩)/√2`."
        )

    if "entangl" in q or "bell" in q:
        return (
            "**Quantum entanglement** occurs when two or more qubits share a joint quantum state that cannot be separated into independent single-qubit states. "
            "For example, applying `qc.h(0)` and `qc.cx(0, 1)` to `|00⟩` produces the Bell state `(|00⟩ + |11⟩)/√2`: each qubit individually looks 50/50 random, "
            "yet whenever both are measured they always match (`'00'` or `'11'`), never `'01'` or `'10'`. (Note: this is joint-state correlation, not instant communication.)"
        )

    if "recommend" in q or "next lesson" in q or "what next" in q:
        from .curriculum import TOPICS
        idx = next((i for i, t in enumerate(TOPICS) if t["id"] == topic["id"]), 0)
        nxt = TOPICS[idx + 1] if idx + 1 < len(TOPICS) else TOPICS[0]
        return (
            f"You are currently on **{topic['order']}. {topic['title']}**. "
            f"Recommended next lesson: **{nxt['order']}. {nxt['title']}** — {nxt['summary']}"
        )

    if "hadamard" in q and ("different" in q or "change" in q or "count" in q):
        return (
            "A Hadamard circuit puts the qubit into `|+⟩ = (|0⟩ + |1⟩)/√2`, so each measurement shot is genuinely probabilistic (50% chance of `'0'`, 50% chance of `'1'`). "
            "Over finite shots (like 1,000), binomial sampling noise naturally shifts counts around 500/500 (e.g., 481 vs 519) — that is healthy quantum physics, not a bug!"
        )

    if "hadamard" in q:
        return (
            "We use the **Hadamard (H) gate** to create equal superposition and quantum interference! Applied to |0⟩, it produces |+⟩ = (|0⟩ + |1⟩)/√2 "
            "(50% '0', 50% '1'). Applied twice (H·H), interference cancels |1⟩ and brings the qubit back to |0⟩ with 100% probability."
        )

    if "superposition" in q:
        return (
            "**Superposition** means a qubit exists in a coherent linear combination of |0⟩ and |1⟩ with complex amplitudes α and β before measurement—not merely hidden classical uncertainty. "
            "In your Superposition lab, `qc.h(0)` puts qubit 0 into (|0⟩ + |1⟩)/√2."
        )

    if "change" in q or "different" in q or "random" in q or "why am i getting" in q or "output" in q:
        if counts:
            return (
                f"In your latest Qiskit Aer run over **{shots} shots** (gates: `{', '.join(gates) or 'none'}`), you observed **{counts}**. "
                "Because quantum measurement is genuinely probabilistic (Born's rule), running the same superposition or Bell circuit again naturally produces small statistical fluctuations (e.g., 514/486 vs 492/508). "
                f"Expected distribution for **{topic['title']}** is `{topic['practical_example']['expected_distribution']}`. "
                "Try increasing shots to 4000 to see the frequencies tighten closer to the ideal percentage!"
            )
        return (
            f"In **{topic['title']}**, measurement outcomes follow Born's rule (`P(x) = |amplitude|²`). Small variations across runs are normal quantum shot noise unless a gate (like H or CNOT) was added or removed."
        )

    return (
        f"You are currently studying **{topic['title']}**. {topic['beginner_explanation']}\n\n"
        + (f"Your most recent simulator counts ({shots} shots): `{counts}`." if counts else "Run the circuit in the Practical Lab to analyze your live Aer counts!")
    )


async def chat_with_tutor(
    message: str,
    context: dict[str, Any],
    history: list[dict[str, str]],
    language: str = "en",
) -> dict[str, Any]:
    """Answer student questions using configured LLM or honest rule-based fallback."""
    provider = settings.active_ai_provider
    if not provider:
        return {
            "ai_connected": False,
            "provider": "rule_based_fallback",
            "notice": "AI API key is not configured — answering with QELVORA's honest rule-based Quantum Tutor.",
            "reply": _rule_based_chat_reply(message, context, language=language),
        }

    system_prompt = (
        "You are QELVORA's AI Quantum Tutor. Help the student understand quantum computing concepts, Qiskit code, "
        "and simulator results clearly and accurately. Account for finite-shot statistical randomness. "
        + ("Respond in clear, beginner-friendly Telugu (తెలుగు) while keeping Qiskit code terms in English." if language == "te" else "Respond in clear, concise, beginner-friendly English.")
    )
    context_blob = f"Current Experiment Context:\n{json.dumps(context, indent=2)}"
    history_text = "\n".join(f"{m['role'].upper()}: {m['content']}" for m in history[-6:])
    full_user = f"{context_blob}\n\nRecent Chat:\n{history_text}\n\nStudent Question: {message}"

    try:
        if provider == "gemini":
            reply = await _call_gemini(f"{system_prompt}\n\n{full_user}")
        else:
            reply = await _call_openai(system_prompt, full_user)
        return {
            "ai_connected": True,
            "provider": provider,
            "notice": f"Connected to {provider.upper()} AI Quantum Tutor.",
            "reply": reply.strip(),
        }
    except Exception as exc:
        return {
            "ai_connected": False,
            "provider": "rule_based_fallback",
            "notice": f"AI API call failed ({exc}) — falling back to rule-based tutor response.",
            "reply": _rule_based_chat_reply(message, context, language=language),
        }
