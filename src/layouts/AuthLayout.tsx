import React from "react";
import { Outlet } from "react-router-dom";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthStageProvider, useAuthStage } from "@/components/auth/AuthStageContext";

const AuthLayoutInner: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { stage, onLogoClick } = useAuthStage();

  return (
    <AuthShell stage={stage} onLogoClick={onLogoClick}>
      {children || <Outlet />}
    </AuthShell>
  );
};

export const AuthLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <AuthStageProvider>
      <AuthLayoutInner>{children}</AuthLayoutInner>
    </AuthStageProvider>
  );
};
