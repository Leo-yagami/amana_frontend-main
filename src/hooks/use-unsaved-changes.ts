import { useEffect, useState, useCallback, useRef } from "react";

interface UseUnsavedChangesOptions {
  isDirty: boolean;
  message?: string;
  onConfirmDiscard?: () => void;
}

export function useUnsavedChanges({
  isDirty,
  message = "You have unsaved changes. Are you sure you want to discard them?",
  onConfirmDiscard,
}: UseUnsavedChangesOptions) {
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const historyPushedRef = useRef<boolean>(false);

  // 1. Intercept tab close / refresh
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = message;
      return message;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty, message]);

  // 2. Intercept mobile back button & swipe back
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isDirty && !historyPushedRef.current) {
      // Push history state to trap back button
      window.history.pushState({ amanaFormTrap: true }, "");
      historyPushedRef.current = true;
    } else if (!isDirty && historyPushedRef.current) {
      historyPushedRef.current = false;
    }

    const handlePopState = (e: PopStateEvent) => {
      if (isDirty) {
        // Prevent immediate navigation, show confirmation
        e.preventDefault();
        setShowConfirmModal(true);
        // Re-push history entry so next back also gets intercepted if user cancels
        window.history.pushState({ amanaFormTrap: true }, "");
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isDirty]);

  // Trigger modal before an explicit user navigation / cancel / close action
  const requestSafeClose = useCallback(
    (actionIfClean: () => void) => {
      if (!isDirty) {
        actionIfClean();
      } else {
        pendingActionRef.current = actionIfClean;
        setShowConfirmModal(true);
      }
    },
    [isDirty]
  );

  const confirmDiscard = useCallback(() => {
    setShowConfirmModal(false);
    historyPushedRef.current = false;
    if (onConfirmDiscard) {
      onConfirmDiscard();
    }
    if (pendingActionRef.current) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      action();
    }
  }, [onConfirmDiscard]);

  const cancelDiscard = useCallback(() => {
    setShowConfirmModal(false);
    pendingActionRef.current = null;
  }, []);

  return {
    showConfirmModal,
    requestSafeClose,
    confirmDiscard,
    cancelDiscard,
  };
}
