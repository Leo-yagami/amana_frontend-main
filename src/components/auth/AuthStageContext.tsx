import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { AuthStage } from "./AuthShell";

interface AuthStageContextType {
  stage: AuthStage;
  setStage: (stage: AuthStage) => void;
  /** Register the "go home" handler that the Amana emblem uses */
  onLogoClick: (() => void) | undefined;
  setOnLogoClick: (handler: (() => void) | undefined) => void;
}

const AuthStageContext = createContext<AuthStageContextType>({
  stage: "login",
  setStage: () => {},
  onLogoClick: undefined,
  setOnLogoClick: () => {},
});

export const useAuthStage = () => useContext(AuthStageContext);

export const AuthStageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  // Child sub-views (like Forgot Password or OTP inside Login or Signup) can override the stage
  const [overrideStage, setOverrideStage] = useState<AuthStage | null>(null);

  // Logo click handler registered by the active page component
  const [onLogoClick, setOnLogoClickState] = useState<(() => void) | undefined>(undefined);

  // When location changes between /login and /signup, clear any child override immediately
  useEffect(() => {
    setOverrideStage(null);
  }, [location.pathname]);

  // Synchronously determine active stage based on route or active override
  const stage: AuthStage =
    overrideStage ||
    (location.pathname.startsWith("/signup") ? "signup" : "login");

  const setStage = (newStage: AuthStage) => {
    setOverrideStage(newStage);
  };

  const setOnLogoClick = useCallback((handler: (() => void) | undefined) => {
    setOnLogoClickState(() => handler);
  }, []);

  return (
    <AuthStageContext.Provider value={{ stage, setStage, onLogoClick, setOnLogoClick }}>
      {children}
    </AuthStageContext.Provider>
  );
};
