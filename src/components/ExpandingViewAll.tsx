/**
 * ExpandingViewAll
 * ----------------
 * A "View all" trigger that morphs directly into an accessible modal dialog.
 * Supports:
 *  - variant="default": Preserves the original standard card design and GSAP animation.
 *  - variant="editorial": Minimalist, tactile design inspired by Emil Kowalski's
 *    design engineering and animation principles, matching the Newsreader serif,
 *    subtle paper tone, stitched divider, and snappier spring-like FLIP transition.
 */

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { X, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// --- body scroll lock, safe across multiple simultaneous instances ---
let scrollLockCount = 0;
function lockBodyScroll() {
  if (scrollLockCount === 0) document.body.style.overflow = "hidden";
  scrollLockCount++;
}
function unlockBodyScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) document.body.style.overflow = "";
}

let idCounter = 0;

type Phase = "closed" | "opening" | "open" | "closing";

export interface ExpandingViewAllProps {
  /** Trigger label. Defaults to "View all". */
  label?: string;
  /** Modal heading. */
  title: string;
  /** Optional subheading under the title. */
  description?: string;
  /** Modal body content. */
  children: ReactNode;
  /** Icon shown next to the label (defaults to ArrowUpRight). */
  icon?: LucideIcon;
  /** Extra classes for the trigger button. */
  className?: string;
  /** Modal's max width/height in px (it stays responsive below these). */
  maxWidth?: number;
  maxHeight?: number;
  /** Design variant: "default" (preserves existing card look) or "editorial" (minimalist Dashboard5 vibe). */
  variant?: "default" | "editorial";
}

export default function ExpandingViewAll({
  label = "View all",
  title,
  description,
  children,
  icon: Icon = ArrowUpRight,
  className = "",
  maxWidth = 680,
  maxHeight = 620,
  variant = "default",
}: ExpandingViewAllProps) {
  const [phase, setPhase] = useState<Phase>("closed");
  const isAnimating = useRef(false);
  const reducedMotion = useRef(false);
  const dialogTitleId = useRef(`expanding-view-all-title-${++idCounter}`);

  const isEditorial = variant === "editorial";

  const triggerRef = useRef<HTMLButtonElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    reducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  const chars = useMemo(() => label.split(""), [label]);
  if (charRefs.current.length !== chars.length) {
    charRefs.current.length = chars.length;
  }

  function getTargetRect() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(maxWidth, vw * 0.92);
    const height = Math.min(maxHeight, vh * 0.86);
    return { width, height, left: (vw - width) / 2, top: (vh - height) / 2 };
  }

  function open() {
    if (phase !== "closed" || isAnimating.current) return;
    isAnimating.current = true;
    setPhase("opening");
  }

  function close() {
    if (phase !== "open" || isAnimating.current) return;
    isAnimating.current = true;
    setPhase("closing");
  }

  // ---- opening choreography ----
  useLayoutEffect(() => {
    if (phase !== "opening") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    const arrow = arrowRef.current;
    if (!trigger || !container || !backdrop || !content) return;

    const startRect = trigger.getBoundingClientRect();
    const target = getTargetRect();
    const validChars = charRefs.current.filter(Boolean) as HTMLSpanElement[];

    gsap.set(container, {
      top: startRect.top,
      left: startRect.left,
      width: startRect.width,
      height: startRect.height,
      borderRadius: isEditorial ? 12 : 14,
      visibility: "visible",
      opacity: 0,
    });
    gsap.set(content, {
      opacity: 0,
      y: isEditorial ? 12 : 24,
      filter: isEditorial ? "blur(3px)" : "blur(6px)",
    });
    gsap.set(backdrop, { autoAlpha: 0 });

    const finish = () => {
      isAnimating.current = false;
      setPhase("open");
      lockBodyScroll();
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    };

    if (reducedMotion.current) {
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(trigger, { autoAlpha: 0 }, 0);
      tl.to(
        container,
        { ...target, opacity: 1, borderRadius: isEditorial ? 20 : 24, duration: 0.18, ease: "power2.out" },
        0
      );
      tl.to(backdrop, { autoAlpha: 1, duration: 0.15 }, 0);
      tl.to(
        content,
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.18 },
        0.05
      );
      return () => {
        tl.kill();
      };
    }

    if (isEditorial) {
      // ── Editorial Animation: Calibrated to Emil Kowalski & /animate principles ──
      const tl = gsap.timeline({ onComplete: finish });

      // 1. Immediate tactile press feedback (80ms)
      tl.to(trigger, { scale: 0.97, duration: 0.08, ease: "power2.out" }, 0);

      // 2. Letters lift away briskly
      if (validChars.length) {
        tl.to(
          validChars,
          {
            y: -16,
            opacity: 0,
            duration: 0.2,
            ease: "power2.in",
            stagger: { each: 0.012, from: "start" },
          },
          0.04
        );
      }

      // 3. Arrow tucks away
      if (arrow) {
        tl.to(
          arrow,
          { opacity: 0, scale: 0.6, rotation: 30, duration: 0.16, ease: "power2.in" },
          0.05
        );
      }

      // 4. Container crossfades seamlessly with trigger
      tl.to(container, { opacity: 1, duration: 0.1, ease: "power1.out" }, 0.14);
      tl.to(trigger, { autoAlpha: 0, duration: 0.1, ease: "power1.out" }, 0.14);

      // 5. Container expands in 0.42s with custom curve (down from sluggish 0.85s)
      tl.to(
        container,
        {
          ...target,
          borderRadius: 20,
          duration: 0.42,
          ease: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
        0.14
      );

      // 6. Backdrop breathes in
      tl.to(backdrop, { autoAlpha: 1, duration: 0.28, ease: "power2.out" }, 0.16);

      // 7. Content settles in parallel with subtle blur bridge
      tl.to(
        content,
        { opacity: 1, duration: 0.24, ease: "power2.out" },
        0.26
      ).to(
        content,
        { y: 0, filter: "blur(0px)", duration: 0.32, ease: "cubic-bezier(0.16, 1, 0.3, 1)" },
        0.26
      );

      return () => {
        tl.kill();
      };
    }

    // ── Default original animation timeline ──
    const tl = gsap.timeline({ onComplete: finish });

    // anticipatory press, like the button is winding up
    tl.to(trigger, { scale: 0.96, duration: 0.1, ease: "power2.in" }, 0).to(
      trigger,
      { scale: 1, duration: 0.18, ease: "power2.out" },
      0.1
    );

    // characters lift away one by one
    if (validChars.length) {
      tl.to(
        validChars,
        {
          y: -22,
          opacity: 0,
          duration: 0.4,
          ease: "power3.in",
          stagger: { each: 0.025, from: "start" },
        },
        0.05
      );
    }

    // arrow tucks itself away
    if (arrow) {
      tl.to(
        arrow,
        { opacity: 0, scale: 0.5, rotation: 45, duration: 0.35, ease: "power2.in" },
        0.12
      );
    }

    // container fades in just as it starts expanding
    tl.to(container, { opacity: 1, duration: 0.18, ease: "power1.out" }, 0.4);
    tl.to(trigger, { autoAlpha: 0, duration: 0.18, ease: "power1.out" }, 0.4);

    // the button becomes the modal
    tl.to(
      container,
      { ...target, borderRadius: 24, duration: 0.85, ease: "expo.inOut" },
      0.42
    );

    // backdrop breathes in
    tl.to(backdrop, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0.48);

    // content materializes into place
    tl.to(content, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.82).to(
      content,
      { y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" },
      0.82
    );

    return () => {
      tl.kill();
    };
  }, [phase, isEditorial]);

  // ---- closing choreography ----
  useLayoutEffect(() => {
    if (phase !== "closing") return;
    const trigger = triggerRef.current;
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const content = contentRef.current;
    const arrow = arrowRef.current;
    if (!trigger || !container || !backdrop || !content) return;

    const target = trigger.getBoundingClientRect();
    const validChars = charRefs.current.filter(Boolean) as HTMLSpanElement[];

    gsap.set(validChars, { y: isEditorial ? -16 : -22, opacity: 0 });
    if (arrow) gsap.set(arrow, { opacity: 0, scale: 0.5, rotation: isEditorial ? 30 : 45 });

    const finish = () => {
      isAnimating.current = false;
      setPhase("closed");
      unlockBodyScroll();
      trigger.focus();
    };

    if (reducedMotion.current) {
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(content, { opacity: 0, duration: 0.12 }, 0);
      tl.to(backdrop, { autoAlpha: 0, duration: 0.15 }, 0);
      tl.to(
        container,
        {
          top: target.top,
          left: target.left,
          width: target.width,
          height: target.height,
          borderRadius: isEditorial ? 12 : 14,
          opacity: 0,
          duration: 0.18,
          ease: "power2.in",
        },
        0
      );
      tl.set(trigger, { autoAlpha: 1 }, 0.16);
      tl.to(validChars, { y: 0, opacity: 1, duration: 0.12 }, 0.16);
      if (arrow) tl.to(arrow, { opacity: 1, scale: 1, rotation: 0, duration: 0.12 }, 0.16);
      return () => {
        tl.kill();
      };
    }

    if (isEditorial) {
      // ── Editorial Closing: Snappy 0.32s exit ──
      const tl = gsap.timeline({ onComplete: finish });

      tl.to(
        content,
        { opacity: 0, y: 10, filter: "blur(2px)", duration: 0.14, ease: "power2.in" },
        0
      );
      tl.to(backdrop, { autoAlpha: 0, duration: 0.24, ease: "power2.in" }, 0.04);
      tl.to(
        container,
        {
          top: target.top,
          left: target.left,
          width: target.width,
          height: target.height,
          borderRadius: 12,
          duration: 0.32,
          ease: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
        0.04
      );

      tl.to(container, { opacity: 0, duration: 0.1, ease: "power1.in" }, 0.22);
      tl.to(trigger, { autoAlpha: 1, duration: 0.1, ease: "power1.out" }, 0.23);

      if (validChars.length) {
        tl.to(
          validChars,
          {
            y: 0,
            opacity: 1,
            duration: 0.22,
            ease: "power2.out",
            stagger: { each: 0.012, from: "end" },
          },
          0.24
        );
      }
      if (arrow) {
        tl.to(
          arrow,
          { opacity: 1, scale: 1, rotation: 0, duration: 0.22, ease: "power2.out" },
          0.26
        );
      }

      return () => {
        tl.kill();
      };
    }

    // ── Default original closing timeline ──
    const tl = gsap.timeline({ onComplete: finish });

    tl.to(
      content,
      { opacity: 0, y: 16, filter: "blur(4px)", duration: 0.25, ease: "power2.in" },
      0
    );
    tl.to(backdrop, { autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 0.05);
    tl.to(
      container,
      {
        top: target.top,
        left: target.left,
        width: target.width,
        height: target.height,
        borderRadius: 14,
        duration: 0.7,
        ease: "expo.inOut",
      },
      0.15
    );

    tl.to(container, { opacity: 0, duration: 0.15, ease: "power1.in" }, 0.55);
    tl.to(trigger, { autoAlpha: 1, duration: 0.15, ease: "power1.out" }, 0.6);

    if (validChars.length) {
      tl.to(
        validChars,
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          ease: "back.out(1.5)",
          stagger: { each: 0.025, from: "end" },
        },
        0.68
      );
    }
    if (arrow) {
      tl.to(
        arrow,
        { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: "back.out(1.6)" },
        0.82
      );
    }

    return () => {
      tl.kill();
    };
  }, [phase, isEditorial]);

  // keep centered if the viewport resizes while open
  useEffect(() => {
    if (phase !== "open") return;
    function onResize() {
      const target = getTargetRect();
      gsap.to(containerRef.current, { ...target, duration: 0.3, ease: "power2.out" });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [phase]);

  // escape to close + focus trap while open
  useEffect(() => {
    if (phase !== "open") return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
        return;
      }
      if (e.key === "Tab" && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const list = Array.from(focusable);
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // release the scroll lock if the component unmounts mid-open
  useEffect(() => {
    return () => {
      if (phase === "open" || phase === "opening") unlockBodyScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showPortal = phase !== "closed";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={phase !== "closed"}
        className={cn(
          isEditorial
            // ? "group inline-flex items-center gap-1.5 text-xs font-medium text-foreground/60 transition-all duration-150 hover:text-foreground active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20 rounded-md px-2 py-1"
            ? "group inline-flex items-center gap-1.5 text-xs font-medium text-foreground/60 transition-all duration-150 hover:text-foreground active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20 rounded-md px-2 py-1"
            : "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <span className="relative inline-flex h-5 overflow-hidden">
          {chars.map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                charRefs.current[i] = el;
              }}
              className="inline-block"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </span>
        <span ref={arrowRef} className="inline-flex">
          <Icon className={isEditorial ? "h-3.5 w-3.5 text-foreground/40 group-hover:text-foreground transition-colors" : "h-4 w-4"} />
        </span>
      </button>

      {showPortal &&
        createPortal(
          <>
            <div
              ref={backdropRef}
              onClick={close}
              className={cn(
                "fixed inset-0 z-[998]",
                // isEditorial ? "bg-black/60 dark:bg-black/75 backdrop-blur-md" : "bg-background/70 backdrop-blur-md"
                isEditorial ? "bg-black/30 dark:bg-black/75 backdrop-blur-md" : "bg-background/70 backdrop-blur-md"
              )}
              style={{ visibility: "hidden", opacity: 0 }}
              aria-hidden="true"
            />
            <div
              ref={containerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId.current}
              className={cn(
                "fixed z-[999] flex flex-col overflow-hidden",
                isEditorial
                  ? "rounded-2xl border border-foreground/15 bg-[#fbfaf6]/95 dark:bg-[#0c0e14]/95 text-foreground backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.04)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.06)]"
                  : "rounded-2xl border border-border bg-card shadow-2xl"
              )}
              style={{
                visibility: "hidden",
                willChange: "top, left, width, height, border-radius, opacity",
              }}
            >
              <div
                ref={contentRef}
                data-lenis-prevent
                className={cn(
                  "flex-1 overflow-y-auto",
                  isEditorial ? "p-5 sm:p-8 scrollbar-thin" : "p-6 sm:p-8"
                )}
              >
                {isEditorial ? (
                  <div className="relative mb-6 pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3
                          id={dialogTitleId.current}
                          className="font-serif font-light text-2xl tracking-tight text-foreground sm:text-3xl"
                          style={{ fontFamily: 'var(--serif, "Newsreader", Georgia, serif)' }}
                        >
                          {title}
                        </h3>
                        {description && (
                          <p
                            className="mt-1 text-xs text-foreground/60 tracking-normal sm:text-sm"
                            style={{ fontFamily: 'var(--sans, "Hanken Grotesk", sans-serif)' }}
                          >
                            {description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono px-2 py-0.5 rounded border border-foreground/15 text-foreground/40 bg-foreground/[0.04]">
                          ESC
                        </kbd>
                        <button
                          ref={closeBtnRef}
                          type="button"
                          onClick={close}
                          aria-label="Close dialog"
                          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-foreground/15 text-foreground/60 transition-all duration-150 hover:bg-foreground/[0.08] hover:text-foreground hover:border-foreground/30 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <X className="h-3.5 w-3.5 stroke-[2]" />
                        </button>
                      </div>
                    </div>
                    {/* Stitched divider rule matching Dashboard5 */}
                    <div
                      className="absolute bottom-0 left-0 right-0 h-px"
                      style={{
                        background:
                          "linear-gradient(90deg, var(--seam, hsl(var(--foreground) / 0.18)) 50%, transparent 0) 0 0/12px 1px repeat-x",
                      }}
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3
                        id={dialogTitleId.current}
                        className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                      >
                        {title}
                      </h3>
                      {description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {description}
                        </p>
                      )}
                    </div>
                    <button
                      ref={closeBtnRef}
                      type="button"
                      onClick={close}
                      aria-label="Close"
                      className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-200 hover:rotate-90 hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {children}
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
