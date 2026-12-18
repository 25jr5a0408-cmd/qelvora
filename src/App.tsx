import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { QelvoraProvider } from "./context/QelvoraContext";
import { AboutPage } from "./pages/AboutPage";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EntanglementExperimentPage } from "./pages/EntanglementExperimentPage";
import { LabPage } from "./pages/LabPage";
import { LessonPage } from "./pages/LessonPage";
import { OutputPage } from "./pages/OutputPage";
import { ProgressPage } from "./pages/ProgressPage";
import { SuperpositionExperimentPage } from "./pages/SuperpositionExperimentPage";
import { TutorPage } from "./pages/TutorPage";
import { WelcomePage } from "./pages/WelcomePage";

export const App: React.FC = () => {
  return (
    <QelvoraProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/about" element={<AboutPage />} />

              {/* Learning Library & Experiments */}
              <Route path="/learn" element={<Navigate to="/learn/intro-quantum-computing" replace />} />
              <Route path="/learn/:topicId" element={<LessonPage />} />
              <Route path="/experiments/superposition" element={<SuperpositionExperimentPage />} />
              <Route path="/experiments/entanglement" element={<EntanglementExperimentPage />} />

              {/* Practical Lab, Result Analysis & AI Tutor */}
              <Route path="/lab" element={<Navigate to="/lab/superposition" replace />} />
              <Route path="/lab/:topicId" element={<LabPage />} />
              <Route path="/analysis" element={<Navigate to="/output/superposition" replace />} />
              <Route path="/output/:topicId" element={<OutputPage />} />
              <Route path="/tutor" element={<TutorPage />} />

              {/* Protected Student Pages */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <ProgressPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="border-t border-cyan-500/15 bg-[#040817]/90 py-5 text-center text-xs text-slate-400">
            <span className="font-semibold text-cyan-300">QELVORA</span> — Explore Quantum. Build
            Intelligence. | Powered by FastAPI &amp; Qiskit Aer (Classical Simulator)
          </footer>
        </div>
      </BrowserRouter>
    </QelvoraProvider>
  );
};

export default App;
