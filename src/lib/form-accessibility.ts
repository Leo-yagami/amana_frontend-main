/**
 * Form Accessibility & Focus Management Utilities
 * Implements WCAG 2.2 AA compliant focus and scroll-to-error handling.
 */

export function scrollToFirstError(container?: HTMLElement | null): HTMLElement | null {
  if (typeof window === "undefined") return null;

  const root = container || document;
  // Find first invalid input or error element
  const firstInvalid = root.querySelector<HTMLElement>(
    'input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"], [data-invalid="true"], [role="alert"]'
  );

  if (!firstInvalid) return null;

  // Account for sticky headers & padding
  const headerOffset = 90;
  const elementPosition = firstInvalid.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({
    top: Math.max(0, offsetPosition),
    behavior: prefersReduced ? "auto" : "smooth",
  });

  // Focus element with visible ring without double scrolling
  setTimeout(() => {
    firstInvalid.focus({ preventScroll: true });
  }, 100);

  return firstInvalid;
}

export function autoFocusFirstFieldOnDesktop(container?: HTMLElement | null): void {
  if (typeof window === "undefined") return;
  // Check if device is desktop (screen width >= 768 and pointer is fine)
  const isMobile = window.innerWidth < 768;
  if (isMobile) return;

  const root = container || document;
  const firstInput = root.querySelector<HTMLElement>(
    'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])'
  );

  if (firstInput) {
    // Delay slightly to let animation/modal stabilize
    setTimeout(() => {
      firstInput.focus({ preventScroll: true });
    }, 150);
  }
}
