import type {
  AiExplainResponse,
  AnalysisResult,
  ChatMessage,
  HealthStatus,
  LabPreset,
  SimulationRunResponse,
  StudentProgress,
  Topic,
  UserProfile,
} from "./types";

const API_BASE = import.meta.env.VITE_API_BASE || "";

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }

  if (!res.ok) {
    const detail = data?.detail;
    const msg =
      typeof detail === "string"
        ? detail
        : detail?.message || data?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, detail);
  }
  return data as T;
}

export const api = {
  health: () => request<HealthStatus>("/api/health"),

  topics: () => request<{ topics: Topic[]; lab_presets?: LabPreset[] }>("/api/topics"),

  topic: (topicId: string) => request<{ topic: Topic }>(`/api/topics/${topicId}`),

  register: (email: string, password: string, full_name: string) =>
    request<{
      auth_mode: "supabase" | "demo_local";
      supabase_connected: boolean;
      confirmation_required?: boolean;
      access_token: string;
      user: UserProfile;
      progress: StudentProgress;
    }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name }),
    }),

  login: (email: string, password: string) =>
    request<{
      auth_mode: "supabase" | "demo_local";
      supabase_connected: boolean;
      access_token: string;
      user: UserProfile;
      progress: StudentProgress;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: (token: string | null) =>
    request<{ status: string }>(
      "/api/auth/logout",
      { method: "POST" },
      token
    ),

  me: (token: string) =>
    request<{
      auth_mode: "supabase" | "demo_local";
      supabase_connected: boolean;
      user: UserProfile;
      progress: StudentProgress;
    }>("/api/auth/me", {}, token),

  updateProgress: (
    token: string,
    payload: {
      current_topic?: string;
      mark_lesson_complete?: string;
      mark_experiment_complete?: string;
      mark_needs_revision?: string;
      clear_revision?: string;
      quiz_topic_id?: string;
      quiz_selected_index?: number;
      quiz_correct?: boolean;
    }
  ) =>
    request<{ progress: StudentProgress }>(
      "/api/progress/update",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  runSimulator: (
    topic_id: string,
    code: string,
    shots: number,
    token?: string | null
  ) =>
    request<SimulationRunResponse>(
      "/api/simulator/run",
      {
        method: "POST",
        body: JSON.stringify({ topic_id, code, shots }),
      },
      token
    ),

  analyzeResult: (
    payload: {
      topic_id: string;
      shots: number;
      counts: Record<string, number>;
      probabilities: Record<string, number>;
      gates: string[];
      circuit_ops: any[];
      num_qubits: number;
      theoretical_circuit_probabilities: Record<string, number> | null;
      user_choice?: "matches" | "different";
      error_message?: string | null;
    },
    token?: string | null
  ) =>
    request<{ analysis: AnalysisResult; progress: StudentProgress | null }>(
      "/api/analyze",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  explainResult: (payload: {
    topic_id: string;
    topic_title: string;
    code: string;
    gates: string[];
    circuit_ops: any[];
    num_qubits: number;
    shots: number;
    expected_distribution: Record<string, number>;
    actual_counts: Record<string, number>;
    actual_probabilities: Record<string, number>;
    theoretical_circuit_probabilities: Record<string, number> | null;
    error_message?: string | null;
    user_claim?: string | null;
    language: "en" | "te" | "both";
  }) =>
    request<AiExplainResponse>("/api/ai/explain", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  chatTutor: (payload: {
    message: string;
    language: "en" | "te";
    context: Record<string, any>;
    history: ChatMessage[];
  }) =>
    request<{
      ai_connected: boolean;
      provider: string;
      notice: string;
      reply: string;
    }>("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
