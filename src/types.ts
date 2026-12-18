export interface DefinitionItem {
  term: string;
  definition: string;
}

export interface PracticalExample {
  experiment_id: string;
  experiment_name: string;
  description: string;
  default_shots: number;
  starter_code: string;
  expected_distribution: Record<string, number>;
  expected_summary: string;
  key_learning_points: string[];
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface LabPreset {
  id: string;
  title: string;
  topic_id: string;
  description: string;
  code: string;
}

export interface Topic {
  id: string;
  order: number;
  title: string;
  short_title: string;
  category: string;
  difficulty: string;
  estimated_minutes: number;
  has_priority_lab: boolean;
  summary: string;
  introduction: string;
  learning_objectives: string[];
  beginner_explanation: string;
  math_representation: string;
  real_world_analogy: string;
  important_definitions: DefinitionItem[];
  diagram: Record<string, any>;
  step_by_step_theory: string[];
  practical_example: PracticalExample;
  expected_output: string;
  quiz: LessonQuiz;
}

export interface UserProfile {
  user_id: string;
  email: string;
  full_name: string;
}

export interface ExperimentAttempt {
  topic_id: string;
  topic_title: string;
  shots: number;
  counts: Record<string, number>;
  timestamp: string;
}

export interface QuizScoreEntry {
  selected_index: number;
  correct: boolean;
  timestamp: string;
}

export interface ActivityEntry {
  type: string;
  topic_id: string;
  label: string;
  timestamp: string;
}

export interface StudentProgress {
  user_id: string;
  email: string;
  full_name: string;
  completed_lessons: string[];
  completed_experiments: string[];
  current_topic: string;
  topics_requiring_revision: string[];
  experiment_attempts: ExperimentAttempt[];
  quiz_scores?: Record<string, QuizScoreEntry>;
  recent_activities?: ActivityEntry[];
  learning_progress: number;
  updated_at: string;
}

export interface HealthStatus {
  status: string;
  app: string;
  version: string;
  auth_mode: "supabase" | "demo_local";
  supabase_connected: boolean;
  ai_connected: boolean;
  ai_provider: string;
  simulator: string;
  topic_count: number;
}

export interface CircuitOp {
  name: string;
  label: string;
  qubits: number[];
  clbits: number[];
  params: (number | string)[];
}

export interface SimulationData {
  status: string;
  simulator: string;
  shots: number;
  num_qubits: number;
  num_clbits: number;
  depth: number;
  gates: string[];
  circuit_ops: CircuitOp[];
  circuit_diagram_text: string;
  counts: Record<string, number>;
  probabilities: Record<string, number>;
  theoretical_circuit_probabilities: Record<string, number> | null;
  stdout: string;
}

export interface StatisticalDetail {
  state: string;
  expected_probability: number;
  actual_probability: number;
  expected_count: number;
  actual_count: number;
  std_error: number;
  z_score: number;
}

export interface AnalysisResult {
  status: string;
  is_consistent_with_expected: boolean;
  is_valid_probabilistic_result: boolean;
  mark_complete_eligible: boolean;
  headline: string;
  summary: string;
  statistical_details: StatisticalDetail[];
  possible_reasons: string[];
  likely_mistakes: string[];
  theory_refresher: string;
  key_learning_points: string[];
  recommended_action: string;
}

export interface SimulationRunResponse {
  topic_id: string;
  topic_title: string;
  experiment_name: string;
  expected_distribution: Record<string, number>;
  expected_summary: string;
  expected_output: string;
  simulation: SimulationData;
  initial_analysis: AnalysisResult;
  progress: StudentProgress | null;
  executed_code?: string;
}

export interface ExplanationSection {
  question: string;
  answer: string;
}

export interface AiExplainResponse {
  ai_connected: boolean;
  provider: string;
  notice: string;
  english: ExplanationSection[];
  telugu: ExplanationSection[] | null;
  analysis: AnalysisResult;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LabEditorState {
  code: string;
  shots: number;
}
