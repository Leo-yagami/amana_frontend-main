import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("HeroSection9 & Transition Recovery under Systematic Debugging / Emil Kowalski polish", () => {
  const heroPath = path.resolve(__dirname, "../HeroSection9.tsx");
  const heroContent = fs.readFileSync(heroPath, "utf8");

  const viewTransitionPath = path.resolve(__dirname, "../../ViewTransition.tsx");
  const viewTransitionContent = fs.readFileSync(viewTransitionPath, "utf8");

  const coordinatorPath = path.resolve(__dirname, "../../AnimationCoordinator.tsx");
  const coordinatorContent = fs.readFileSync(coordinatorPath, "utf8");

  const loginPath = path.resolve(__dirname, "../../../pages/Login.tsx");
  const loginContent = fs.readFileSync(loginPath, "utf8");

  const signupPath = path.resolve(__dirname, "../../../pages/Signup.tsx");
  const signupContent = fs.readFileSync(signupPath, "utf8");

  describe("1. ViewTransition.tsx TransitionLink claim scoping", () => {
    it("does not call claim() unconditionally before checking login / unauthenticated routes", () => {
      // In TransitionLink handleClick, claim() must NOT be called before the login/unauthenticated check
      const handleClickMatch = viewTransitionContent.match(/handleClick\s*=\s*useCallback\([\s\S]*?\n\s*\);/);
      expect(handleClickMatch).not.toBeNull();
      const handleClickBody = handleClickMatch![0];

      // Verify that claim() does not precede the login check
      const claimIdx = handleClickBody.indexOf("claim();");
      const loginCheckIdx = handleClickBody.indexOf("playFadeTransition");
      
      // Either claim() is not before playFadeTransition, or claim() is only inside the specific branches
      if (claimIdx !== -1 && loginCheckIdx !== -1) {
        expect(claimIdx).toBeGreaterThan(loginCheckIdx);
      }
    });

    it("ensures playFadeTransition is used for clean login routing", () => {
      expect(viewTransitionContent).toContain("playFadeTransition");
    });
  });

  describe("2. AnimationCoordinator.tsx unclaim & timeout safety", () => {
    it("exposes unclaim in context and hook interface", () => {
      expect(coordinatorContent).toMatch(/unclaim:\s*\(\)\s*=>\s*void/);
      expect(coordinatorContent).toMatch(/unclaim\s*=\s*useCallback/);
    });

    it("includes a claim safety auto-release timeout so orphaned claims never lock animations indefinitely", () => {
      expect(coordinatorContent).toMatch(/claimTimeoutRef/);
      expect(coordinatorContent).toMatch(/setTimeout\(/);
    });
  });

  describe("3. HeroSection9.tsx defensive safety net", () => {
    it("has an active safety net timeout in useEffect to guarantee the hero is never permanently hidden", () => {
      // Find the active (non-commented) safety timer in HeroSection9
      const activeLines = heroContent
        .split("\n")
        .filter((line) => !line.trimStart().startsWith("//"))
        .join("\n");

      expect(activeLines).toMatch(/hasRunRef\.current[\s\S]*?(?:runAnimation|applyFinalState)/);
    });
  });

  describe("4. Login.tsx and Signup.tsx back button transition polish", () => {
    it("unclaims coordinator and navigates smoothly using playFadeTransition on Login back button", () => {
      const handleBackMatch = loginContent.match(/handleBackButtonClick\s*=\s*[\s\S]*?\n\s*\};/);
      expect(handleBackMatch).not.toBeNull();
      const handleBackBody = handleBackMatch![0];

      expect(handleBackBody).toContain("unclaim()");
      expect(handleBackBody).toContain("playFadeTransition");
    });

    it("unclaims coordinator and navigates smoothly on Signup back button", () => {
      const handleBackMatch = signupContent.match(/handleBackButtonClick\s*=\s*[\s\S]*?\n\s*\};/);
      expect(handleBackMatch).not.toBeNull();
      const handleBackBody = handleBackMatch![0];

      expect(handleBackBody).toContain("unclaim()");
      expect(handleBackBody).toContain("playFadeTransition");
    });
  });
});
