import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useQelvora } from "../context/QelvoraContext";

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authLoading } = useQelvora();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-cyan-300">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <span className="text-sm font-medium">Verifying QELVORA session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?mode=login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};
