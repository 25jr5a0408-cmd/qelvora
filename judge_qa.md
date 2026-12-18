# QELVORA — Hackathon Judge Q&A Preparation

Technically accurate, honest answers grounded strictly in QELVORA's actual implementation.

---

### Q1. How is QELVORA different from just opening ChatGPT alongside a Jupyter Notebook or IBM Quantum Composer?
**Answer:**  
ChatGPT and notebooks are great standalone tools, and we do not claim they cannot explain theory or run code. QELVORA's advantage is **workflow integration**. In separate tools, a beginner has to read theory on one site, configure Python/Qiskit locally, manually copy counts into a chatbot, and still guess whether `514` vs `486` shots means a bug or normal quantum randomness. QELVORA connects a 12-topic curriculum, an AST-sandboxed Qiskit Aer lab, an in-app Output Page with SVG circuit diagrams and Recharts comparisons, a binomial shot-noise analyzer, and an AI tutor that automatically receives the exact circuit gates, shots, and simulator counts—plus English and Telugu support.

---

### Q2. Are your simulation results real, or are they mocked/hardcoded?
**Answer:**  
They are **100% real quantum circuit simulations** executed on the backend using `qiskit==1.3.1` and `qiskit-aer==0.15.1` (`qiskit_aer.AerSimulator`). When a student runs a circuit, FastAPI transpiles and runs the actual `QuantumCircuit` for the configured number of shots (`1–10,000`) and returns live measurement counts. Every run of Superposition (`H`) or Bell State (`H + CX`) shows authentic shot-to-shot statistical variation.

---

### Q3. Executing arbitrary user Python code on a backend server is a security risk. How did you protect the server?
**Answer:**  
We implemented a **controlled execution sandbox** in `backend/app/quantum_sandbox.py`:
1. Submitted code is parsed via Python's `ast.parse()` and checked by `_SafeCodeVisitor` before execution.
2. Imports are strictly restricted to `qiskit`, `qiskit_aer`, `math`, and `numpy`.
3. Dangerous builtins (`__import__`, `eval`, `exec`, `open`, `compile`, `globals`, `locals`), dunder/private attribute access (`_...`), `with` statements, custom classes, and `while` loops (to prevent infinite loops) are blocked, while `range()` is capped at 500 iterations.
4. Circuits are capped at **10 qubits**, **400 instructions**, **10,000 shots**, and **12,000 code characters**.  
*(For multi-tenant public cloud deployment in future scope, we would also isolate execution inside ephemeral containers/gVisor per request.)*

---

### Q4. How does your "Expected vs Actual Result Analysis" avoid falsely telling students their probabilistic result is wrong?
**Answer:**  
In `backend/app/analyzer.py`, the analyzer compares observed probabilities against the lesson's expected distribution using **binomial standard error**:
$$\sigma = \sqrt{\frac{p(1 - p)}{N}}$$
and computes the **z-score** $|p_{\text{obs}} - p_{\text{exp}}| / \sigma$.  
If a student runs Superposition for 1,000 shots and gets `516` `'0'` and `484` `'1'` (even if they click *"My result is different from what I expected"*), the deviation is ~1.01$\sigma$, well within the 3.5$\sigma$ statistical threshold. QELVORA explicitly explains that this variation is normal quantum measurement randomness. Conversely, if forbidden states appear (like `'01'` or `'10'` in the Bell State `|Φ+⟩`) or `qc.cx(0, 1)` is missing, it flags the specific missing gate or circuit mismatch.

---

### Q5. What happens if Gemini/OpenAI or Supabase API keys are not configured during evaluation or offline demos?
**Answer:**  
QELVORA is engineered to be **100% honest and functional offline/without external keys**:
- **Authentication & Progress:** If `SUPABASE_URL` and `SUPABASE_ANON_KEY` are unset, the backend transparently runs in **Demo Mode** using local SQLite (`qelvora_demo.db`) with PBKDF2 password hashing, HMAC-signed session tokens, and a pre-seeded demo account (`student@qelvora.ai`), clearly badged as `Demo Mode` in the UI—never pretending Supabase is connected.
- **AI Quantum Tutor:** If `GEMINI_API_KEY` or `OPENAI_API_KEY` is unset, `/api/health` and the UI report `Tutor: Rule-Based` (`ai_connected: false`), and QELVORA serves verified, context-aware 10-point explanations and chat responses in **English and Telugu** using its rule-based engine.

---

### Q6. Why did you include Telugu support, and how is it implemented?
**Answer:**  
Many engineering students across Andhra Pradesh and Telangana understand foundational physics and coding concepts much faster when intuitive explanations are available in their native language alongside standard English Qiskit terminology. Both the live LLM prompts (`language="te"` / `"both"`) and our rule-based fallback engine generate natural Telugu (`తెలుగు`) 10-point breakdowns and chat answers while keeping technical keywords (`QuantumCircuit`, `Hadamard`, `CNOT`) clear.

---

### Q7. How do you preserve a student's lab code when they navigate to the Output Page and click "Back to Lab"?
**Answer:**  
In `frontend/src/context/QelvoraContext.tsx`, per-topic lab editor state (`code` and `shots`) and latest simulation results are stored in React Context synced to `sessionStorage` keyed by `topic_id`. Moving from `/lab/superposition` → `/output/superposition` → `/lab/superposition` restores the exact edited Qiskit code and shot count immediately.

---

### Q8. How did you verify the platform works end-to-end?
**Answer:**  
We ran both automated tests (`pytest` with 7 passing tests in `tests/test_qelvora_api.py` and `tests/test_acceptance_e2e.py` covering auth, all 12 topics, real Qiskit Aer execution for Superposition & Bell State, AST sandbox blocking, statistical shot-noise checks, and bilingual AI explanations) and a live browser walkthrough on `http://127.0.0.1:8000` across the entire user journey with zero console errors.
