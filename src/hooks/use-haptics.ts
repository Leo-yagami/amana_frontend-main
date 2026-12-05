/**
 * Accessible, subtle haptics utility.
 * Feature-detected and non-blocking. Safe for all browsers and devices.
 */
export function triggerHaptic(type: "light" | "medium" | "success" | "error" | "warning" = "light"): void {
  if (typeof window === "undefined" || !("vibrate" in navigator)) {
    return;
  }
  try {
    switch (type) {
      case "light":
        navigator.vibrate(8);
        break;
      case "medium":
        navigator.vibrate(15);
        break;
      case "success":
        navigator.vibrate([12, 40, 14]);
        break;
      case "warning":
        navigator.vibrate([18, 30, 18]);
        break;
      case "error":
        navigator.vibrate([24, 35, 24, 35, 30]);
        break;
    }
  } catch {
    // Silently ignore if device/browser disallows vibration
  }
}

export function useHaptics() {
  return {
    light: () => triggerHaptic("light"),
    medium: () => triggerHaptic("medium"),
    success: () => triggerHaptic("success"),
    warning: () => triggerHaptic("warning"),
    error: () => triggerHaptic("error"),
  };
}
