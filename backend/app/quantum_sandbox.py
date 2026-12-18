"""Controlled Python + Qiskit + Qiskit Aer execution sandbox for QELVORA."""

from __future__ import annotations

import ast
import io
import math
from contextlib import redirect_stdout
from typing import Any

import numpy as np
from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister, transpile
from qiskit.quantum_info import Statevector
from qiskit_aer import AerSimulator

from .config import settings

ALLOWED_IMPORTS = {
    "qiskit",
    "qiskit.circuit",
    "qiskit_aer",
    "math",
    "numpy",
}

FORBIDDEN_NAMES = {
    "__import__",
    "eval",
    "exec",
    "compile",
    "open",
    "input",
    "breakpoint",
    "globals",
    "locals",
    "vars",
    "dir",
    "getattr",
    "setattr",
    "delattr",
    "memoryview",
    "type",
    "object",
    "exit",
    "quit",
    "help",
}

ALLOWED_BUILTINS = {
    "range": range,
    "len": len,
    "int": int,
    "float": float,
    "str": str,
    "bool": bool,
    "list": list,
    "tuple": tuple,
    "dict": dict,
    "set": set,
    "enumerate": enumerate,
    "zip": zip,
    "abs": abs,
    "min": min,
    "max": max,
    "sum": sum,
    "round": round,
    "print": print,
    "True": True,
    "False": False,
    "None": None,
}


class SandboxValidationError(ValueError):
    """Raised when submitted code fails static safety validation."""


class _SafeCodeVisitor(ast.NodeVisitor):
    """AST validator that restricts code to safe Qiskit circuit construction."""

    def visit_Import(self, node: ast.Import) -> None:
        for alias in node.names:
            root = alias.name.split(".")[0]
            if alias.name not in ALLOWED_IMPORTS and root not in {"qiskit", "math", "numpy"}:
                raise SandboxValidationError(
                    f"Import '{alias.name}' is not allowed in the QELVORA sandbox. "
                    "Only 'qiskit', 'qiskit_aer', 'math', and 'numpy' are permitted."
                )
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom) -> None:
        mod = node.module or ""
        root = mod.split(".")[0]
        if mod not in ALLOWED_IMPORTS and root not in {"qiskit", "qiskit_aer", "math", "numpy"}:
            raise SandboxValidationError(
                f"Import from '{mod}' is not allowed in the QELVORA sandbox. "
                "Only Qiskit, math, and numpy modules are permitted."
            )
        for alias in node.names:
            if alias.name.startswith("_") or alias.name == "*":
                raise SandboxValidationError(
                    f"Wildcard or private import '{alias.name}' is not permitted."
                )
        self.generic_visit(node)

    def visit_Attribute(self, node: ast.Attribute) -> None:
        if node.attr.startswith("_"):
            raise SandboxValidationError(
                f"Access to private/dunder attribute '{node.attr}' is forbidden in the sandbox."
            )
        self.generic_visit(node)

    def visit_Name(self, node: ast.Name) -> None:
        if node.id in FORBIDDEN_NAMES or node.id.startswith("__"):
            raise SandboxValidationError(
                f"Identifier '{node.id}' is not permitted in the sandbox."
            )
        self.generic_visit(node)

    def visit_While(self, node: ast.While) -> None:
        raise SandboxValidationError(
            "'while' loops are disabled in the sandbox to prevent infinite execution. Use bounded 'for' loops instead."
        )

    def visit_AsyncFor(self, node: ast.AsyncFor) -> None:
        raise SandboxValidationError("Async loops are not supported in the sandbox.")

    def visit_AsyncWith(self, node: ast.AsyncWith) -> None:
        raise SandboxValidationError("Async context managers are not supported.")

    def visit_With(self, node: ast.With) -> None:
        raise SandboxValidationError("'with' statements are not permitted in the sandbox.")

    def visit_ClassDef(self, node: ast.ClassDef) -> None:
        raise SandboxValidationError("Custom class definitions are not needed or permitted in the circuit sandbox.")


class _SafeQiskitModule:
    QuantumCircuit = QuantumCircuit
    QuantumRegister = QuantumRegister
    ClassicalRegister = ClassicalRegister
    transpile = staticmethod(transpile)


class _SafeAerModule:
    AerSimulator = AerSimulator


class _SafeNumpyModule:
    pi = np.pi
    e = np.e
    sqrt = staticmethod(np.sqrt)
    sin = staticmethod(np.sin)
    cos = staticmethod(np.cos)
    tan = staticmethod(np.tan)
    exp = staticmethod(np.exp)
    array = staticmethod(np.array)
    linspace = staticmethod(np.linspace)
    arange = staticmethod(np.arange)


def _safe_import(name: str, globals=None, locals=None, fromlist=(), level=0):
    if level != 0:
        raise SandboxValidationError("Relative imports are not permitted.")
    if name == "qiskit" or name.startswith("qiskit."):
        return _SafeQiskitModule
    if name == "qiskit_aer" or name.startswith("qiskit_aer."):
        return _SafeAerModule
    if name == "math":
        return math
    if name == "numpy":
        return _SafeNumpyModule
    raise SandboxValidationError(f"Module '{name}' is not allowed in the sandbox.")


def _bounded_range(*args):
    r = range(*args)
    if len(r) > 500:
        raise SandboxValidationError("Loop range exceeds sandbox limit of 500 iterations.")
    return r


def _extract_circuit_diagram_data(qc: QuantumCircuit) -> list[dict[str, Any]]:
    """Convert Qiskit circuit instructions into clean JSON for frontend visualization."""
    qubit_index_map = {q: idx for idx, q in enumerate(qc.qubits)}
    clbit_index_map = {c: idx for idx, c in enumerate(qc.clbits)}
    ops: list[dict[str, Any]] = []

    for inst in qc.data:
        op = inst.operation
        qubits = [qubit_index_map[q] for q in inst.qubits]
        clbits = [clbit_index_map[c] for c in inst.clbits]
        params = []
        for p in getattr(op, "params", []):
            try:
                params.append(round(float(p), 4))
            except (TypeError, ValueError):
                params.append(str(p))
        ops.append(
            {
                "name": op.name,
                "label": getattr(op, "label", None) or op.name.upper(),
                "qubits": qubits,
                "clbits": clbits,
                "params": params,
            }
        )
    return ops


def _compute_theoretical_probabilities(qc: QuantumCircuit) -> dict[str, float] | None:
    """Compute exact theoretical Z-basis measurement probabilities for the student's circuit.

    Only computed when measurements occur cleanly at the end (no mid-circuit reset/cond).
    """
    try:
        # Check if measurements map qubits cleanly to classical bits at the end
        meas_map: dict[int, int] = {}
        qubit_index_map = {q: idx for idx, q in enumerate(qc.qubits)}
        clbit_index_map = {c: idx for idx, c in enumerate(qc.clbits)}

        pre_meas = QuantumCircuit(qc.num_qubits)
        seen_measure = False
        for inst in qc.data:
            name = inst.operation.name
            if name == "barrier":
                continue
            if name == "measure":
                seen_measure = True
                q_idx = qubit_index_map[inst.qubits[0]]
                c_idx = clbit_index_map[inst.clbits[0]]
                meas_map[c_idx] = q_idx
            elif name == "reset":
                return None
            else:
                if seen_measure:
                    # Mid-circuit measurement followed by gates: skip analytic statevector
                    return None
                q_indices = [qubit_index_map[q] for q in inst.qubits]
                pre_meas.append(inst.operation, q_indices)

        if not meas_map:
            return None

        sv = Statevector.from_instruction(pre_meas)
        measured_qubits = [meas_map[c_idx] for c_idx in sorted(meas_map.keys())]
        probs_dict = sv.probabilities_dict(qargs=measured_qubits)
        return {
            str(k): round(float(v), 6)
            for k, v in probs_dict.items()
            if float(v) > 1e-6
        }
    except Exception:
        return None


def execute_qiskit_code(code: str, shots: int = 1000) -> dict[str, Any]:
    """Validate and execute user Qiskit code on Qiskit AerSimulator.

    Returns measurement counts, probabilities, circuit ASCII, structured gates,
    and exact theoretical probabilities of the submitted circuit.
    """
    if not code or not code.strip():
        raise SandboxValidationError("Circuit code cannot be empty.")
    if len(code) > settings.MAX_CODE_LENGTH:
        raise SandboxValidationError(
            f"Code exceeds maximum length of {settings.MAX_CODE_LENGTH} characters."
        )
    if shots < settings.MIN_SHOTS or shots > settings.MAX_SHOTS:
        raise SandboxValidationError(
            f"Shots must be between {settings.MIN_SHOTS} and {settings.MAX_SHOTS}."
        )

    try:
        tree = ast.parse(code, mode="exec")
    except SyntaxError as exc:
        raise SandboxValidationError(
            f"Python SyntaxError on line {exc.lineno}: {exc.msg}"
        ) from exc

    _SafeCodeVisitor().visit(tree)

    safe_builtins = dict(ALLOWED_BUILTINS)
    safe_builtins["__import__"] = _safe_import
    safe_builtins["range"] = _bounded_range

    exec_env: dict[str, Any] = {
        "__builtins__": safe_builtins,
        "QuantumCircuit": QuantumCircuit,
        "QuantumRegister": QuantumRegister,
        "ClassicalRegister": ClassicalRegister,
        "transpile": transpile,
        "AerSimulator": AerSimulator,
        "math": math,
        "np": _SafeNumpyModule,
        "pi": math.pi,
    }

    stdout_buffer = io.StringIO()
    try:
        compiled = compile(tree, "<qelvora_lab>", "exec")
        with redirect_stdout(stdout_buffer):
            exec(compiled, exec_env, exec_env)  # noqa: S102 - guarded by AST + restricted builtins
    except SandboxValidationError:
        raise
    except Exception as exc:
        raise RuntimeError(f"{type(exc).__name__}: {exc}") from exc

    # Locate the QuantumCircuit created by the student
    qc: QuantumCircuit | None = None
    for preferred in ("qc", "circuit", "q_circuit"):
        candidate = exec_env.get(preferred)
        if isinstance(candidate, QuantumCircuit):
            qc = candidate
            break

    if qc is None:
        circuits = [v for v in exec_env.values() if isinstance(v, QuantumCircuit)]
        if circuits:
            qc = circuits[-1]

    if qc is None:
        raise SandboxValidationError(
            "No QuantumCircuit object found. Please define your circuit in a variable named 'qc' "
            "(for example: qc = QuantumCircuit(1, 1))."
        )

    if qc.num_qubits < 1:
        raise SandboxValidationError("Your QuantumCircuit must contain at least 1 qubit.")
    if qc.num_qubits > settings.MAX_QUBITS:
        raise SandboxValidationError(
            f"Circuit uses {qc.num_qubits} qubits, exceeding the sandbox limit of {settings.MAX_QUBITS} qubits."
        )
    if len(qc.data) > settings.MAX_GATES:
        raise SandboxValidationError(
            f"Circuit has {len(qc.data)} instructions, exceeding the limit of {settings.MAX_GATES}."
        )

    has_measure = any(inst.operation.name == "measure" for inst in qc.data)
    if not has_measure:
        raise SandboxValidationError(
            "Your circuit does not contain any measurements! Add qc.measure(...) or qc.measure_all() "
            "so Qiskit Aer can record measurement counts."
        )

    # Execute on real Qiskit AerSimulator
    simulator = AerSimulator()
    transpiled = transpile(qc, simulator)
    job = simulator.run(transpiled, shots=shots)
    result = job.result()
    raw_counts = result.get_counts(transpiled)

    # Normalize keys to strings and sort deterministically
    counts: dict[str, int] = {
        str(k): int(v) for k, v in sorted(raw_counts.items(), key=lambda kv: str(kv[0]))
    }
    total_shots = sum(counts.values()) or shots
    probabilities: dict[str, float] = {
        k: round(v / total_shots, 6) for k, v in counts.items()
    }

    gate_ops = _extract_circuit_diagram_data(qc)
    gate_names = [
        op["name"] for op in gate_ops if op["name"] not in {"measure", "barrier"}
    ]
    circuit_text = str(qc.draw(output="text", fold=-1))
    theoretical_probs = _compute_theoretical_probabilities(qc)

    return {
        "status": "success",
        "simulator": "qiskit_aer.AerSimulator",
        "shots": total_shots,
        "num_qubits": qc.num_qubits,
        "num_clbits": qc.num_clbits,
        "depth": qc.depth(),
        "gates": gate_names,
        "circuit_ops": gate_ops,
        "circuit_diagram_text": circuit_text,
        "counts": counts,
        "probabilities": probabilities,
        "theoretical_circuit_probabilities": theoretical_probs,
        "stdout": stdout_buffer.getvalue().strip(),
    }
