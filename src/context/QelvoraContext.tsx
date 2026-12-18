import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import type {
  HealthStatus,
  LabEditorState,
  LabPreset,
  SimulationRunResponse,
  StudentProgress,
  Topic,
  UserProfile,
} from "../types";

interface QelvoraContextValue {
  health: HealthStatus | null;
  topics: Topic[];
  labPresets: LabPreset[];
  topicsLoading: boolean;
  token: string | null;
  user: UserProfile | null;
  progress: StudentProgress | null;
  authLoading: boolean;
  authMode: "supabase" | "demo_local";
  supabaseConnected: boolean;
  labStates: Record<string, LabEditorState>;
  lastOutputs: Record<string, SimulationRunResponse>;
  setSession: (
    token: string,
    user: UserProfile,
    progress: StudentProgress,
    authMode: "supabase" | "demo_local",
    supabaseConnected: boolean
  ) => void;
  logout: () => Promise<void>;
  refreshProgress: () => Promise<void>;
  updateProgress: (payload: {
    current_topic?: string;
    mark_lesson_complete?: string;
    mark_experiment_complete?: string;
    mark_needs_revision?: string;
    clear_revision?: string;
    quiz_topic_id?: string;
    quiz_selected_index?: number;
    quiz_correct?: boolean;
  }) => Promise<StudentProgress | null>;
  getLabState: (topic: Topic) => LabEditorState;
  setLabState: (topicId: string, state: LabEditorState) => void;
  resetLabState: (topic: Topic) => void;
  saveSimulationOutput: (topicId: string, output: SimulationRunResponse) => void;
  setProgressDirectly: (progress: StudentProgress) => void;
}

const QelvoraContext = createContext<QelvoraContextValue | undefined>(undefined);

const TOKEN_KEY = "qelvora_access_token";
const LAB_STORAGE_KEY = "qelvora_lab_states";
const OUTPUT_STORAGE_KEY = "qelvora_last_outputs";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const QelvoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [labPresets, setLabPresets] = useState<LabPreset[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [authMode, setAuthMode] = useState<"supabase" | "demo_local">("demo_local");
  const [supabaseConnected, setSupabaseConnected] = useState(false);

  const [labStates, setLabStates] = useState<Record<string, LabEditorState>>(() =>
    loadJson<Record<string, LabEditorState>>(LAB_STORAGE_KEY, {})
  );
  const [lastOutputs, setLastOutputs] = useState<Record<string, SimulationRunResponse>>(() =>
    loadJson<Record<string, SimulationRunResponse>>(OUTPUT_STORAGE_KEY, {})
  );

  useEffect(() => {
    api
      .health()
      .then((h) => {
        setHealth(h);
        setAuthMode(h.auth_mode);
        setSupabaseConnected(h.supabase_connected);
      })
      .catch(() => {});

    api
      .topics()
      .then((res) => {
        setTopics(res.topics);
        setLabPresets(res.lab_presets || []);
      })
      .catch(() => {})
      .finally(() => setTopicsLoading(false));
  }, []);

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api
      .me(token)
      .then((res) => {
        setUser(res.user);
        setProgress(res.progress);
        setAuthMode(res.auth_mode);
        setSupabaseConnected(res.supabase_connected);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setProgress(null);
      })
      .finally(() => setAuthLoading(false));
  }, [token]);

  const setSession = useCallback(
    (
      newToken: string,
      newUser: UserProfile,
      newProgress: StudentProgress,
      mode: "supabase" | "demo_local",
      sbConnected: boolean
    ) => {
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(newUser);
      setProgress(newProgress);
      setAuthMode(mode);
      setSupabaseConnected(sbConnected);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.logout(token);
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setProgress(null);
  }, [token]);

  const refreshProgress = useCallback(async () => {
    if (!token) return;
    const res = await api.me(token);
    setProgress(res.progress);
  }, [token]);

  const updateProgress = useCallback(
    async (payload: {
      current_topic?: string;
      mark_lesson_complete?: string;
      mark_experiment_complete?: string;
      mark_needs_revision?: string;
      clear_revision?: string;
      quiz_topic_id?: string;
      quiz_selected_index?: number;
      quiz_correct?: boolean;
    }) => {
      if (!token) return null;
      const res = await api.updateProgress(token, payload);
      setProgress(res.progress);
      return res.progress;
    },
    [token]
  );

  const getLabState = useCallback(
    (topic: Topic): LabEditorState => {
      return (
        labStates[topic.id] || {
          code: topic.practical_example.starter_code,
          shots: topic.practical_example.default_shots,
        }
      );
    },
    [labStates]
  );

  const setLabState = useCallback((topicId: string, state: LabEditorState) => {
    setLabStates((prev) => {
      const next = { ...prev, [topicId]: state };
      try {
        sessionStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const resetLabState = useCallback((topic: Topic) => {
    const defaultState: LabEditorState = {
      code: topic.practical_example.starter_code,
      shots: topic.practical_example.default_shots,
    };
    setLabState(topic.id, defaultState);
  }, [setLabState]);

  const saveSimulationOutput = useCallback((topicId: string, output: SimulationRunResponse) => {
    setLastOutputs((prev) => {
      const next = { ...prev, [topicId]: output };
      try {
        sessionStorage.setItem(OUTPUT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <QelvoraContext.Provider
      value={{
        health,
        topics,
        labPresets,
        topicsLoading,
        token,
        user,
        progress,
        authLoading,
        authMode,
        supabaseConnected,
        labStates,
        lastOutputs,
        setSession,
        logout,
        refreshProgress,
        updateProgress,
        getLabState,
        setLabState,
        resetLabState,
        saveSimulationOutput,
        setProgressDirectly: setProgress,
      }}
    >
      {children}
    </QelvoraContext.Provider>
  );
};

export function useQelvora() {
  const ctx = useContext(QelvoraContext);
  if (!ctx) throw new Error("useQelvora must be used inside QelvoraProvider");
  return ctx;
}
