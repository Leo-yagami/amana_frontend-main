import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTx } from "./shell-kit";
import "./dashboard-seamless.css";
import "./dashboard-seamless.light.css";

const LOGGED_OUT_KEY = "amana-has-logged-out";
const EXIT_MS = 150;
const SCROLL_KEYS = ["Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

type LenisLike = { stop?: () => void; start?: () => void };

const focusableButtons = (root: HTMLElement | null) =>
  Array.from(root?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);

/**
 * Brief, tactile spinner beat before sign-out navigation starts so `.dash2-btn-spin`
 * registers smoothly (~200ms) without locking the user in a multi-second fake delay.
 */
export async function pauseForSignOutFeedback(): Promise<void> {
  let hasLoggedOut = false;
  try {
    hasLoggedOut = Boolean(sessionStorage.getItem(LOGGED_OUT_KEY));
    sessionStorage.setItem(LOGGED_OUT_KEY, "true");
  } catch {
    /* ignore restricted storage */
  }
  const prefersReduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const delayMs = prefersReduced ? 120 : hasLoggedOut ? 140 : 240;
  await new Promise<void>((resolve) => window.setTimeout(resolve, delayMs));
}

export interface SignOutDialogProps {
  open: boolean;
  busy: boolean;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Shared accessible sign-out confirmation dialog styled with Emil Kowalski modal physics:
 * centered origin, crisp ease-drawer enter (260ms), faster ease-out exit (140ms),
 * non-reflow GPU busy spinner, focus trapping, and scroll-lock cleanup.
 */
export function SignOutDialog({
  open,
  busy,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: SignOutDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!wasOpenRef.current) return;
    setClosing(true);
    const id = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, EXIT_MS);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <SignOutDialogLayer
      closing={closing}
      busy={busy}
      title={title}
      description={description}
      cancelLabel={cancelLabel}
      confirmLabel={confirmLabel}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
    document.body,
  );
}

function SignOutDialogLayer({
  closing,
  busy,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: Omit<SignOutDialogProps, "open"> & { closing: boolean }) {
  const tx = useTx();
  const titleId = useId();
  const descId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  // Move initial focus to Cancel (safe default) and restore focus cleanly on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    cancelBtnRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  // Scroll lock across main scroller, window, and Lenis (non-passive native listeners avoid console warnings).
  useEffect(() => {
    const mainEl = document.querySelector("main");
    const savedMain = mainEl ? mainEl.scrollTop : 0;
    const savedWindow = window.scrollY;
    const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
    const lenis = w.lenis || w.__lenis;

    document.body.classList.add("modal-scroll-lock");
    document.documentElement.classList.add("modal-scroll-lock");
    lenis?.stop?.();

    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });

    return () => {
      document.body.classList.remove("modal-scroll-lock");
      document.documentElement.classList.remove("modal-scroll-lock");
      if (mainEl) mainEl.scrollTop = savedMain;
      window.scrollTo(0, savedWindow);
      lenis?.start?.();
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
    };
  }, []);

  // Keyboard: Escape cancels (when idle), Tab stays inside dialog, background scroll keys stay blocked.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (!busy && !closing) onCancel();
        return;
      }
      if (e.key === "Tab") {
        const nodes = focusableButtons(cardRef.current);
        if (!nodes.length) {
          e.preventDefault();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement as HTMLButtonElement | null;
        if (!active || !nodes.includes(active)) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
        return;
      }
      if (
        SCROLL_KEYS.includes(e.code) &&
        !(e.target as HTMLElement | null)?.closest?.("button, input, textarea")
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [busy, closing, onCancel]);

  return (
    <div
      className="dash2-modal-root fixed inset-0 z-[999999] flex select-none items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6"
      data-state={closing ? "closing" : "open"}
      data-lenis-prevent
      style={{ touchAction: "none" }}
    >
      <div
        className="dash2-modal-scrim fixed inset-0 bg-black/50 dark:bg-black/65 backdrop-blur-md"
        onClick={() => !busy && !closing && onCancel()}
        aria-hidden="true"
      />

      <div
        ref={cardRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="dash2-modal relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl border border-border dark:border-white/15 bg-card/95 dark:bg-card/85 p-6 sm:p-7 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55)] dark:ring-1 dark:ring-white/10 backdrop-blur-2xl"
      >
        <div
          className="dash2-modal-glow pointer-events-none absolute -left-20 -top-20 h-44 w-44 rounded-full bg-destructive/15 dark:bg-destructive/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 dark:via-white/25 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-3 text-left">
          <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/15 text-destructive shadow-inner">
            <LogOut className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 id={titleId} className="text-xl font-bold tracking-tight text-foreground">
            {title}
          </h3>
          <p id={descId} className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="relative z-10 mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            ref={cancelBtnRef}
            type="button"
            variant="plain"
            disabled={busy}
            onClick={onCancel}
            className="form-btn-cancel h-10 sm:h-9 px-4 rounded-xl text-sm font-medium touch-manipulation select-none"
          >
            {cancelLabel || tx("dashboard.sidebar.cancel", "Cancel")}
          </Button>
          <Button
            type="button"
            variant="plain"
            disabled={busy}
            aria-busy={busy}
            onClick={onConfirm}
            className="form-btn-destructive h-10 sm:h-9 px-5 min-w-[132px] justify-center overflow-hidden rounded-xl text-sm font-semibold touch-manipulation select-none"
          >
            <span className="dash2-btn-label">
              <span className="dash2-btn-spin" aria-hidden="true">
                <Loader2
                  className="h-4 w-4 animate-spin text-current"
                  style={{ animationDuration: "0.65s" }}
                />
              </span>
              <span>{confirmLabel}</span>
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
