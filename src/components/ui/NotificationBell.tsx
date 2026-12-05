// import { useState, useRef, useEffect, useCallback, useImperativeHandle, forwardRef, type ComponentType } from "react";
// import { useNavigate } from "react-router-dom";
// import gsap from "gsap";
// import { Bell, X, CheckCheck, Film, ShieldCheck, Megaphone, Clock, HeartHandshake, type LucideProps } from "lucide-react";
// import { notificationApi } from "@/services/api.service";

// type NotificationType = "release" | "approved" | "announcement" | "promised" | "donation" | "received";

// interface Notification {
//   id: string;
//   type: NotificationType;
//   title: string;
//   body: string;
//   date: Date;
//   read: boolean;
//   donationId?: string;
// }

// interface ToastData {
//   id: string;
//   type: NotificationType;
//   title: string;
//   body: string;
//   duration: number;
// }

// /** What the API actually sends (api.service types this as the DOM's Notification[]). */
// interface ApiNotification {
//   _id: string;
//   type: string;
//   title: string;
//   body?: string;
//   donationId?: string;
//   read: boolean;
//   createdAt: string;
// }

// export interface NotificationBellHandle {
//   pushNotification: (opts: { type?: NotificationType; title: string; body?: string; toastDuration?: number }) => void;
//   addNotification: (opts: { type?: NotificationType; title: string; body?: string }) => void;
// }

// const TYPE_META: Record<NotificationType, { Icon: ComponentType<LucideProps>; tint: string; bg: string }> = {
//   release: { Icon: Film, tint: "hsl(var(--warning))", bg: "hsl(var(--warning) / 0.1)" },
//   approved: { Icon: ShieldCheck, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
//   announcement: { Icon: Megaphone, tint: "hsl(var(--info))", bg: "hsl(var(--info) / 0.1)" },
//   promised: { Icon: Clock, tint: "hsl(var(--warning))", bg: "hsl(var(--warning) / 0.1)" },
//   donation: { Icon: HeartHandshake, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
//   received: { Icon: ShieldCheck, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
// };

// function timeAgo(date: Date) {
//   const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
//   if (seconds < 30) return "just now";
//   const units: [string, number][] = [
//     ["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60],
//   ];
//   for (const [label, secs] of units) {
//     const val = Math.floor(seconds / secs);
//     if (val >= 1) return `${val}${label} ago`;
//   }
//   return "just now";
// }

// function usePrefersReducedMotion() {
//   const [reduced, setReduced] = useState(false);
//   useEffect(() => {
//     const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
//     setReduced(mq.matches);
//     const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
//     mq.addEventListener?.("change", handler);
//     return () => mq.removeEventListener?.("change", handler);
//   }, []);
//   return reduced;
// }

// /* ── Toast ──────────────────────────────────────────────────────────── */

// function Toast({ toast, onDismiss, reducedMotion }: { toast: ToastData; onDismiss: (id: string) => void; reducedMotion: boolean }) {
//   const wrapRef = useRef<HTMLLIElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const railRef = useRef<HTMLDivElement>(null);
//   const remaining = useRef(toast.duration);
//   const startedAt = useRef<number | null>(null);
//   const rafId = useRef(0);
//   const dismissedRef = useRef(false);

//   const meta = TYPE_META[toast.type] || TYPE_META.announcement;

//   const runExit = useCallback(() => {
//     if (dismissedRef.current) return;
//     dismissedRef.current = true;
//     cancelAnimationFrame(rafId.current);

//     if (!reducedMotion) {
//       const tl = gsap.timeline({ onComplete: () => onDismiss(toast.id) });
//       tl.to(cardRef.current, { x: 40, opacity: 0, duration: 0.28, ease: "power2.in" })
//         .to(wrapRef.current, { height: 0, marginTop: 0, duration: 0.24, ease: "power2.inOut" }, "-=0.1");
//     } else {
//       onDismiss(toast.id);
//     }
//   }, [reducedMotion, onDismiss, toast.id]);

//   const runTick = useCallback((now: number) => {
//     if (startedAt.current === null) startedAt.current = now;
//     const elapsed = now - startedAt.current;
//     const pct = Math.max(0, 1 - elapsed / remaining.current);
//     gsap.set(railRef.current, { scaleX: pct });
//     if (pct <= 0) { runExit(); return; }
//     rafId.current = requestAnimationFrame(runTick);
//   }, [runExit]);

//   useEffect(() => {
//     const el = cardRef.current;
//     const wrap = wrapRef.current;
//     if (!el || !wrap) return;
//     const fullHeight = el.scrollHeight;

//     if (!reducedMotion) {
//       gsap.set(wrap, { height: 0 });
//       gsap.fromTo(el, { opacity: 0, y: 22, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" });
//       gsap.to(wrap, { height: fullHeight, duration: 0.4, ease: "power3.out" });
//     }

//     rafId.current = requestAnimationFrame(runTick);
//     return () => cancelAnimationFrame(rafId.current);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const pause = () => {
//     cancelAnimationFrame(rafId.current);
//     if (startedAt.current !== null) {
//       const remainingFraction = Number(gsap.getProperty(railRef.current, "scaleX"));
//       remaining.current = remaining.current * remainingFraction;
//     }
//     startedAt.current = null;
//   };

//   const resume = () => {
//     rafId.current = requestAnimationFrame(runTick);
//   };

//   return (
//     <li ref={wrapRef} style={{ overflow: "hidden", marginTop: 10 }} className="pointer-events-auto">
//       <div
//         ref={cardRef}
//         role="status"
//         onMouseEnter={pause}
//         onMouseLeave={resume}
//         onFocus={pause}
//         onBlur={resume}
//         tabIndex={0}
//         className="relative w-80 max-w-[92vw] rounded-2xl shadow-2xl overflow-hidden focus:outline-none bg-card border border-border"
//       >
//         <div className="flex items-start gap-3 p-4 pr-3">
//           <div
//             className="flex items-center justify-center rounded-full shrink-0"
//             style={{ width: 34, height: 34, background: meta.bg, color: meta.tint }}
//           >
//             <meta.Icon size={17} strokeWidth={2.25} />
//           </div>
//           <div className="min-w-0 flex-1 pt-0.5">
//             <p className="text-sm font-semibold leading-snug truncate text-foreground">{toast.title}</p>
//             {toast.body && (
//               <p className="text-xs mt-0.5 leading-snug line-clamp-2 text-muted-foreground">{toast.body}</p>
//             )}
//           </div>
//           <button
//             onClick={runExit}
//             aria-label="Dismiss notification"
//             className="shrink-0 rounded-full p-1 -mt-1 -mr-1 transition-colors text-muted-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
//           >
//             <X size={15} />
//           </button>
//         </div>
//         <div className="h-[3px] w-full bg-border">
//           <div ref={railRef} className="h-full origin-left" style={{ background: meta.tint, transform: "scaleX(1)" }} />
//         </div>
//       </div>
//     </li>
//   );
// }

// /* ── Toast Stack ────────────────────────────────────────────────────── */

// function ToastStack({ toasts, onDismiss, reducedMotion }: { toasts: ToastData[]; onDismiss: (id: string) => void; reducedMotion: boolean }) {
//   return (
//     <div aria-live="polite" aria-atomic="false" className="fixed bottom-5 right-5 z-[80] flex flex-col items-end pointer-events-none">
//       <ul className="flex flex-col items-end list-none m-0 p-0">
//         {toasts.map((t) => (
//           <Toast key={t.id} toast={t} onDismiss={onDismiss} reducedMotion={reducedMotion} />
//         ))}
//       </ul>
//     </div>
//   );
// }

// /* ── Notification Item ──────────────────────────────────────────────── */

// const NotificationItem = forwardRef<HTMLLIElement, { 
//   item: Notification; 
//   onSelect: (item: Notification) => void; 
//   itemIndex: number; 
//   activeIndex: number 
// }>(
//   function NotificationItem({ item, onSelect, itemIndex, activeIndex }, ref) {
//     const meta = TYPE_META[item.type] || TYPE_META.announcement;
//     const isActive = itemIndex === activeIndex;

//     return (
//       <li ref={ref} role="none">
//         <button
//           role="menuitem"
//           tabIndex={isActive ? 0 : -1}
//           onClick={() => onSelect(item)}
//           className={`w-full text-left flex gap-3 px-4 py-3 transition-colors duration-150 focus:outline-none hover:bg-muted${
//             isActive ? " " : ""
//           }`}
//           style={{
//             borderLeft: `3px solid ${item.read ? "transparent" : meta.tint}`,
//           }}
//         >
//           <div
//             className="flex items-center justify-center rounded-full shrink-0"
//             style={{ width: 32, height: 32, background: meta.bg, color: meta.tint }}
//           >
//             <meta.Icon size={16} strokeWidth={2.25} />
//           </div>
//           <div className="min-w-0 flex-1">
//             <div className="flex items-center gap-2">
//               <p className="text-sm leading-snug flex-1 truncate text-foreground" style={{ fontWeight: item.read ? 500 : 700 }}>
//                 {item.title}
//               </p>
//               {!item.read && (
//                 <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full shrink-0 bg-accent" />
//               )}
//             </div>
//             <p className="text-xs mt-0.5 leading-snug line-clamp-2 text-muted-foreground">{item.body}</p>
//             <p className="text-[11px] mt-1 text-muted-foreground/60">{timeAgo(item.date)}</p>
//           </div>
//         </button>
//       </li>
//     );
//   }
// );

// /* ── Notification Panel ─────────────────────────────────────────────── */

// function NotificationPanel({
//   open, align, notifications, onSelect, onMarkAllRead, onRequestClose, reducedMotion, anchorRef, panelId,
// }: {
//   open: boolean; align: "left" | "right"; notifications: Notification[];
//   onSelect: (item: Notification) => void; onMarkAllRead: () => void; onRequestClose: () => void;
//   reducedMotion: boolean; anchorRef: React.RefObject<HTMLButtonElement | null>; panelId: string;
// }) {
//   const panelRef = useRef<HTMLDivElement>(null);
//   const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
//   const [activeIndex, setActiveIndex] = useState(-1);

//   const unreadCount = notifications.filter((n) => !n.read).length;

//   useEffect(() => {
//     const panel = panelRef.current;
//     if (!panel) return;

//     if (reducedMotion) {
//       panel.style.visibility = open ? "visible" : "hidden";
//       panel.style.pointerEvents = open ? "auto" : "none";
//       panel.style.opacity = open ? "1" : "0";
//       return;
//     }

//     if (open) {
//       const tl = gsap.timeline();
//       tl.set(panel, { visibility: "visible", pointerEvents: "auto" })
//         .fromTo(panel, { opacity: 0, scale: 0.92, y: -10 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "power4.out" }, 0);
//       const items = itemRefs.current.filter(Boolean);
//       if (items.length) {
//         tl.fromTo(items, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.035, ease: "power3.out" }, 0.08);
//       }
//       setActiveIndex(0);
//     } else {
//       gsap.to(panel, {
//         opacity: 0, scale: 0.94, y: -8, duration: 0.2, ease: "power2.in",
//         onComplete: () => { gsap.set(panel, { visibility: "hidden", pointerEvents: "none" }); },
//       });
//       setActiveIndex(-1);
//     }
//   }, [open, reducedMotion]);

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (!open) return;
//     const count = notifications.length;
//     if (e.key === "Escape") { e.preventDefault(); onRequestClose(); anchorRef.current?.focus(); }
//     else if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => (count ? (i + 1) % count : -1)); }
//     else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => (count ? (i - 1 + count) % count : -1)); }
//     else if (e.key === "Home") { e.preventDefault(); setActiveIndex(count ? 0 : -1); }
//     else if (e.key === "End") { e.preventDefault(); setActiveIndex(count ? count - 1 : -1); }
//     else if (e.key === "Tab") { onRequestClose(); }
//   };

//   useEffect(() => {
//     if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
//       itemRefs.current[activeIndex]?.querySelector("button")?.focus();
//     }
//   }, [activeIndex]);

//   return (
//     <div
//     data-lenis-prevent
//       ref={panelRef}
//       id={panelId}
//       role="menu"
//       aria-label="Notifications"
//       onKeyDown={handleKeyDown}
//       className={`z-[70] rounded-2xl overflow-hidden bg-card border border-border shadow-xl fixed left-2 right-2 top-16 w-auto mt-0 sm:absolute sm:top-full sm:w-[22rem] sm:max-w-[92vw] sm:mt-3 ${
//         align === "left" ? "sm:right-auto sm:left-0" : "sm:left-auto sm:right-0"
//       }`}
//       style={{
//         transformOrigin: align === "left" ? "top left" : "top right",
//         visibility: "hidden",
//         opacity: 0,
//       }}
//     >
//       <div className="flex items-center justify-between px-4 py-3 border-b border-border">
//         <h2 className="text-sm font-bold text-foreground">Notifications</h2>
//         {unreadCount > 0 && (
//           <button
//             onClick={onMarkAllRead}
//             className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-1 transition-colors text-accent hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
//           >
//             <CheckCheck size={13} />
//             Mark all read
//           </button>
//         )}
//       </div>

//       <ul className="max-h-96 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
//         {notifications.length === 0 ? (
//           <li className="px-6 py-10 text-center">
//             <div className="mx-auto mb-3 flex items-center justify-center rounded-full" style={{ width: 44, height: 44, background: "hsl(var(--muted))" }}>
//               <Bell size={19} className="text-muted-foreground" />
//             </div>
//             <p className="text-sm font-semibold text-foreground">You&apos;re all caught up</p>
//             <p className="text-xs mt-1 text-muted-foreground">New activity will show up here.</p>
//           </li>
//         ) : (
//           notifications.map((item, i) => (
//             <NotificationItem
//               key={item.id}
//               ref={(el) => { itemRefs.current[i] = el; }}
//               item={item}
//               itemIndex={i}
//               activeIndex={activeIndex}
//               onSelect={onSelect}
//             />
//           ))
//         )}
//       </ul>
//     </div>
//   );
// }

// /* ── Notification Bell ──────────────────────────────────────────────── */

// const NotificationBell = forwardRef<NotificationBellHandle, {
//   initialNotifications?: Notification[];
//   align?: "left" | "right";
//   onOpenChange?: (open: boolean) => void;
//   className?: string;
//   pollInterval?: number;
// }>(function NotificationBell({
//   initialNotifications, align = "right", onOpenChange, className = "", pollInterval = 30000,
// }, ref) {
//   const navigate = useNavigate();
//   const reducedMotion = usePrefersReducedMotion();

//   const [notifications, setNotifications] = useState<Notification[]>(initialNotifications || []);
//   const [open, setOpen] = useState(false);
//   const [toastList, setToastList] = useState<ToastData[]>([]);

//   const wrapRef = useRef<HTMLDivElement>(null);
//   const buttonRef = useRef<HTMLButtonElement>(null);
//   const iconRef = useRef<HTMLSpanElement>(null);
//   const badgeRef = useRef<HTMLSpanElement>(null);
//   const rippleRef = useRef<HTMLSpanElement>(null);
//   const panelId = useRef(`notif-panel-${Math.random().toString(36).slice(2, 9)}`).current;
//   const seenNotificationIds = useRef<Set<string>>(new Set());
//   const isAuthenticated = useRef(!!localStorage.getItem('token'));

//   const unreadCount = notifications.filter((n) => !n.read).length;

//   const closePanel = useCallback(() => { setOpen(false); onOpenChange?.(false); }, [onOpenChange]);
//   const togglePanel = useCallback(() => { setOpen((prev) => { const next = !prev; onOpenChange?.(next); return next; }); }, [onOpenChange]);

//   useEffect(() => {
//     if (!open) return;
//     const handlePointer = (e: MouseEvent | TouchEvent) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
//     };
//     const handleKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") { closePanel(); buttonRef.current?.focus(); }
//     };
//     document.addEventListener("mousedown", handlePointer);
//     document.addEventListener("touchstart", handlePointer);
//     document.addEventListener("keydown", handleKey);
//     return () => {
//       document.removeEventListener("mousedown", handlePointer);
//       document.removeEventListener("touchstart", handlePointer);
//       document.removeEventListener("keydown", handleKey);
//     };
//   }, [open, closePanel]);

//   // const handleHoverIn = () => {
//   //   if (reducedMotion) return;
//   //   gsap.killTweensOf(iconRef.current);
//   //   gsap.to(iconRef.current, { rotation: 14, duration: 0.16, ease: "power2.out", transformOrigin: "50% 0%" });
//   // };

//   // const handleHoverOut = () => {
//   //   if (reducedMotion) return;
//   //   gsap.to(iconRef.current, { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.4)", transformOrigin: "50% 0%" });
//   // };

//   // const handlePressIn = () => {
//   //   if (reducedMotion) return;
//   //   gsap.killTweensOf(buttonRef.current);
//   //   gsap.to(buttonRef.current, { scale: 0.86, duration: 0.1, ease: "power2.out" });
//   // };

//   // const handlePressOut = () => {
//   //   if (reducedMotion) return;
//   //   gsap.to(buttonRef.current, { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.35)" });
//   // };

//   const handleClick = () => { togglePanel(); };

//   const ringBell = useCallback(() => {
//     if (reducedMotion) return;
//     gsap.killTweensOf(iconRef.current);
//     gsap.fromTo(iconRef.current, { rotation: -22 }, { rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.28)", transformOrigin: "50% 0%" });
//     if (rippleRef.current) {
//       gsap.fromTo(rippleRef.current, { scale: 0.4, opacity: 0.55 }, { scale: 2.4, opacity: 0, duration: 0.75, ease: "power2.out" });
//     }
//     if (badgeRef.current) {
//       gsap.fromTo(badgeRef.current, { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(2.6)", delay: 0.05 });
//     }
//   }, [reducedMotion]);

//   const wiggleBell = useCallback(() => {
//     if (reducedMotion) return;
//     gsap.killTweensOf(iconRef.current);
//     gsap.fromTo(iconRef.current, { rotation: -15 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.4)", transformOrigin: "50% 0%" });
//     if (rippleRef.current) {
//       gsap.fromTo(rippleRef.current, { scale: 0.4, opacity: 0.35 }, { scale: 1.8, opacity: 0, duration: 0.5, ease: "power2.out" });
//     }
//     if (badgeRef.current) {
//       gsap.fromTo(badgeRef.current, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2)", delay: 0.03 });
//     }
//   }, [reducedMotion]);

//   const markAllRead = async () => {
//     setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
//     try {
//       await notificationApi.markAllRead();
//     } catch (err) {
//       console.error("Failed to mark all read:", err);
//     }
//   };

//   const handleSelect = async (item: Notification) => {
//     setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    
//     if (item.donationId) {
//       navigate(`/dashboard/donations/${item.donationId}`);
//     }
    
//     try {
//       await notificationApi.markRead(item.id);
//     } catch (err) {
//       console.error("Failed to mark notification read:", err);
//     }
//   };

//   const dismissToast = useCallback((id: string) => { setToastList((prev) => prev.filter((t) => t.id !== id)); }, []);

//   const pushNotification = useCallback(({ type = "announcement", title, body, toastDuration = 5000, showToast = true }: {
//     type?: NotificationType; title: string; body?: string; toastDuration?: number; showToast?: boolean;
//   }) => {
//     const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
//     const entry: Notification = { id, type, title, body: body || "", date: new Date(), read: false };
//     setNotifications((prev) => [entry, ...prev]);
//     seenNotificationIds.current.add(id);
//     if (showToast) {
//       setToastList((prev) => [...prev, { id, type, title, body: body || "", duration: toastDuration }]);
//       ringBell();
//     } else {
//       wiggleBell();
//     }
//   }, [ringBell, wiggleBell]);

//   const addNotification = useCallback(({ type = "announcement", title, body }: {
//     type?: NotificationType; title: string; body?: string;
//   }) => {
//     pushNotification({ type, title, body, showToast: false });
//   }, [pushNotification]);

//   useImperativeHandle(ref, () => ({ pushNotification, addNotification }), [pushNotification, addNotification]);

//   /* ── Backend Polling ─────────────────────────────────────────────── */

//   useEffect(() => {
//     if (!isAuthenticated.current) return;

//     const fetchNotifications = async () => {
//       try {
//         const res = await notificationApi.getAll();
//         // const apiNotifs = Array.isArray(res.data) ? res.data : [];
//         // const mapped: Notification[] = apiNotifs.map((n: { _id: string; type: string; title: string; body: string; donationId?: string; read: boolean; createdAt: string }) => ({
//         const apiNotifs = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//         const mapped: Notification[] = apiNotifs.map((n) => ({
//           id: n._id,
//           type: n.type as NotificationType,
//           title: n.title,
//           body: n.body || "",
//           donationId: n.donationId,
//           date: new Date(n.createdAt),
//           read: n.read,
//         }));

//         setNotifications((prev) => {
//           const existingIds = new Set(prev.map((n) => n.id));
//           const knownIds = new Set([...existingIds, ...seenNotificationIds.current]);
//           const merged = [...prev];
//           for (const n of mapped) {
//             if (!existingIds.has(n.id)) {
//               merged.push(n);
//               if (!knownIds.has(n.id) && !n.read) {
//                 if (n.type === "donation" || n.type === "received") {
//                   wiggleBell();
//                 } else {
//                   setToastList((tl) => [...tl, { id: n.id, type: n.type, title: n.title, body: n.body, duration: 5000 }]);
//                   ringBell();
//                 }
//               }
//               knownIds.add(n.id);
//             }
//           }
//           seenNotificationIds.current = knownIds;
//           merged.sort((a, b) => b.date.getTime() - a.date.getTime());
//           return merged;
//         });
//       } catch (err) {
//         console.error("Failed to fetch notifications:", err);
//       }
//     };

//     const checkDuePromised = async () => {
//       try {
//         const res = await notificationApi.checkDuePromised();
//         // const newNotifs = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//         const newNotifs = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//         if (newNotifs.length === 0) return;
//         // const mapped: Notification[] = newNotifs.map((n: { _id: string; title: string; body: string; donationId?: string; createdAt: string }) => ({
//         const mapped: Notification[] = newNotifs.map((n) => ({
//           id: n._id,
//           type: "promised" as NotificationType,
//           title: n.title,
//           body: n.body || "",
//           donationId: n.donationId,
//           date: new Date(n.createdAt),
//           read: false,
//         }));

//         setNotifications((prev) => {
//           const existingIds = new Set(prev.map((n) => n.id));
//           const merged = [...prev];
//           for (const n of mapped) {
//             if (!existingIds.has(n.id)) {
//               merged.push(n);
//               seenNotificationIds.current.add(n.id);
//               setToastList((tl) => [...tl, { id: n.id, type: n.type, title: n.title, body: n.body, duration: 7000 }]);
//               ringBell();
//             }
//           }
//           merged.sort((a, b) => b.date.getTime() - a.date.getTime());
//           return merged;
//         });
//       } catch (err) {
//         console.error("Failed to check due promised donations:", err);
//       }
//     };

//     fetchNotifications();
//     checkDuePromised();

//     const interval = setInterval(() => {
//       fetchNotifications();
//       checkDuePromised();
//     }, pollInterval);

//     return () => clearInterval(interval);
//   }, [pollInterval, ringBell, wiggleBell]);

//   return (
//     <>
//       <div ref={wrapRef} className={`relative inline-block ${className}`}>
//         <button
//           ref={buttonRef}
//           type="button"
//           aria-haspopup="menu"
//           aria-expanded={open}
//           aria-controls={panelId}
//           aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
//           onClick={handleClick}
//           // onMouseEnter={handleHoverIn}
//           // onMouseLeave={handleHoverOut}
//           // onMouseDown={handlePressIn}
//           // onMouseUp={handlePressOut}
//           // onTouchStart={handlePressIn}
//           // onTouchEnd={handlePressOut}
//           className="relative flex items-center justify-center rounded-full h-10 w-10 text-foreground hover:bg-muted transition-colors focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
//         >
//           <span
//             ref={rippleRef}
//             aria-hidden="true"
//             className="absolute rounded-full pointer-events-none"
//             style={{ width: 26, height: 26, background: "hsl(var(--warning))", opacity: 0 }}
//           />
//           <span ref={iconRef} className="relative flex" style={{ willChange: "transform" }}>
//             <Bell size={22} strokeWidth={2} />
//           </span>
//           {unreadCount > 0 && (
//             <span
//               ref={badgeRef}
//               aria-hidden="true"
//               className="absolute flex items-center justify-center rounded-full text-[10px] font-bold bg-accent text-accent-foreground shadow-sm"
//               style={{ top: 2, right: 2, minWidth: 16, height: 16, padding: "0 3px" }}
//             >
//               {unreadCount > 9 ? "9+" : unreadCount}
//             </span>
//           )}
//         </button>

//         <NotificationPanel
//           open={open}
//           align={align}
//           notifications={notifications}
//           onSelect={handleSelect}
//           onMarkAllRead={markAllRead}
//           onRequestClose={closePanel}
//           reducedMotion={reducedMotion}
//           anchorRef={buttonRef}
//           panelId={panelId}
//         />
//       </div>

//       <ToastStack toasts={toastList} onDismiss={dismissToast} reducedMotion={reducedMotion} />
//     </>
//   );
// });

// export { NotificationBell };
// export default NotificationBell;

// import { useState, useRef, useEffect, useCallback, useMemo, useImperativeHandle, forwardRef, type ComponentType } from "react";
// import type { MouseEvent as ReactMouseEvent } from "react";
// import { createPortal } from "react-dom";
// import { useLocation, useNavigate } from "react-router-dom";
// import gsap from "gsap";
// import { Bell, X, CheckCheck, Film, ShieldCheck, Megaphone, Clock, HeartHandshake, ArrowUpRight, type LucideProps } from "lucide-react";
// import { notificationApi } from "@/services/api.service";
// import { cn } from "@/lib/utils";

// type NotificationType = "release" | "approved" | "announcement" | "promised" | "donation" | "received";

// // (named BellNotification so it can't be confused with the DOM's global `Notification`)
// interface BellNotification {
//   id: string;
//   type: NotificationType;
//   title: string;
//   body: string;
//   date: Date;
//   read: boolean;
//   donationId?: string;
// }

// interface ToastData {
//   id: string;
//   type: NotificationType;
//   title: string;
//   body: string;
//   duration: number;
//   donationId?: string;
// }

// /** What the API actually sends (api.service types this as the DOM's Notification[]). */
// interface ApiNotification {
//   _id: string;
//   type: string;
//   title: string;
//   body?: string;
//   donationId?: string;
//   read: boolean;
//   createdAt: string;
// }

// export interface NotificationBellHandle {
//   pushNotification: (opts: { type?: NotificationType; title: string; body?: string; toastDuration?: number }) => void;
//   addNotification: (opts: { type?: NotificationType; title: string; body?: string }) => void;
// }

// /** read notifications beyond this stay folded until "Show older" is pressed */
// const EARLIER_LIMIT = 12;

// const TYPE_META: Record<NotificationType, { Icon: ComponentType<LucideProps>; tint: string; bg: string }> = {
//   release: { Icon: Film, tint: "hsl(var(--warning))", bg: "hsl(var(--warning) / 0.1)" },
//   approved: { Icon: ShieldCheck, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
//   announcement: { Icon: Megaphone, tint: "hsl(var(--info))", bg: "hsl(var(--info) / 0.1)" },
//   promised: { Icon: Clock, tint: "hsl(var(--warning))", bg: "hsl(var(--warning) / 0.1)" },
//   donation: { Icon: HeartHandshake, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
//   received: { Icon: ShieldCheck, tint: "hsl(var(--success))", bg: "hsl(var(--success) / 0.1)" },
// };

// function timeAgo(date: Date) {
//   const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
//   if (seconds < 30) return "just now";
//   const units: [string, number][] = [
//     ["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60],
//   ];
//   for (const [label, secs] of units) {
//     const val = Math.floor(seconds / secs);
//     if (val >= 1) return `${val}${label} ago`;
//   }
//   return "just now";
// }

// const safeISO = (date: Date) => (Number.isNaN(date.getTime()) ? undefined : date.toISOString());

// function usePrefersReducedMotion() {
//   const [reduced, setReduced] = useState(false);
//   useEffect(() => {
//     const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
//     setReduced(mq.matches);
//     const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
//     mq.addEventListener?.("change", handler);
//     return () => mq.removeEventListener?.("change", handler);
//   }, []);
//   return reduced;
// }

// /* ── Toast ──────────────────────────────────────────────────────────── */

// function Toast({
//   toast, onDismiss, onOpen, reducedMotion,
// }: {
//   toast: ToastData; onDismiss: (id: string) => void; onOpen: (toast: ToastData) => void; reducedMotion: boolean;
// }) {
//   const wrapRef = useRef<HTMLLIElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const railRef = useRef<HTMLDivElement>(null);
//   const remaining = useRef(toast.duration);
//   const startedAt = useRef<number | null>(null);
//   const rafId = useRef(0);
//   const dismissedRef = useRef(false);

//   const meta = TYPE_META[toast.type] || TYPE_META.announcement;

//   const runExit = useCallback(() => {
//     if (dismissedRef.current) return;
//     dismissedRef.current = true;
//     cancelAnimationFrame(rafId.current);

//     if (!reducedMotion) {
//       const tl = gsap.timeline({ onComplete: () => onDismiss(toast.id) });
//       tl.to(cardRef.current, { x: 24, opacity: 0, duration: 0.18, ease: "power2.out" })
//         .to(wrapRef.current, { height: 0, marginTop: 0, duration: 0.18, ease: "power2.out" }, "-=0.06");
//     } else {
//       onDismiss(toast.id);
//     }
//   }, [reducedMotion, onDismiss, toast.id]);

//   const runTick = useCallback((now: number) => {
//     if (startedAt.current === null) startedAt.current = now;
//     const elapsed = now - startedAt.current;
//     const pct = Math.max(0, 1 - elapsed / remaining.current);
//     gsap.set(railRef.current, { scaleX: pct });
//     if (pct <= 0) { runExit(); return; }
//     rafId.current = requestAnimationFrame(runTick);
//   }, [runExit]);

//   useEffect(() => {
//     const el = cardRef.current;
//     const wrap = wrapRef.current;
//     if (!el || !wrap) return;
//     const fullHeight = el.scrollHeight;

//     if (!reducedMotion) {
//       // arrives on a plain ease-out, no overshoot and no scale: it's a notice, not a celebration
//       gsap.set(wrap, { height: 0 });
//       gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.32, ease: "power3.out" });
//       gsap.to(wrap, { height: fullHeight, duration: 0.3, ease: "power3.out" });
//     }

//     rafId.current = requestAnimationFrame(runTick);
//     return () => cancelAnimationFrame(rafId.current);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const pause = () => {
//     cancelAnimationFrame(rafId.current);
//     if (startedAt.current !== null) {
//       const remainingFraction = Number(gsap.getProperty(railRef.current, "scaleX"));
//       remaining.current = remaining.current * remainingFraction;
//     }
//     startedAt.current = null;
//   };

//   const resume = () => {
//     rafId.current = requestAnimationFrame(runTick);
//   };

//   const body = (
//     <>
//       <span
//         className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
//         style={{ background: meta.bg, color: meta.tint }}
//       >
//         <meta.Icon size={16} strokeWidth={2} aria-hidden="true" />
//       </span>
//       <span className="min-w-0 flex-1 pt-0.5">
//         <span className="block truncate text-sm font-semibold leading-snug text-foreground">{toast.title}</span>
//         {toast.body && (
//           <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted-foreground">{toast.body}</span>
//         )}
//       </span>
//     </>
//   );

//   return (
//     <li ref={wrapRef} style={{ overflow: "hidden", marginTop: 10 }} className="pointer-events-auto">
//       <div
//         ref={cardRef}
//         role="status"
//         onMouseEnter={pause}
//         onMouseLeave={resume}
//         onFocus={pause}
//         onBlur={resume}
//         className="relative w-[22rem] max-w-[92vw] overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
//       >
//         <div className="flex items-start gap-3 p-3.5 pr-2.5">
//           {toast.donationId ? (
//             // actionable: opens the donation and clears the toast
//             <button
//               type="button"
//               onClick={() => { onOpen(toast); runExit(); }}
//               className="-m-1 flex min-w-0 flex-1 items-start gap-3 rounded-xl p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//             >
//               {body}
//             </button>
//           ) : (
//             <div className="flex min-w-0 flex-1 items-start gap-3">{body}</div>
//           )}
//           <button
//             type="button"
//             onClick={runExit}
//             aria-label="Dismiss notification"
//             className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//           >
//             <X size={15} />
//           </button>
//         </div>
//         <div className="h-[2px] w-full bg-border">
//           <div ref={railRef} className="h-full origin-left" style={{ background: meta.tint, transform: "scaleX(1)" }} />
//         </div>
//       </div>
//     </li>
//   );
// }

// /* ── Toast Stack ────────────────────────────────────────────────────── */

// function ToastStack({
//   toasts, onDismiss, onOpen, reducedMotion,
// }: {
//   toasts: ToastData[]; onDismiss: (id: string) => void; onOpen: (toast: ToastData) => void; reducedMotion: boolean;
// }) {
//   return (
//     <div aria-live="polite" aria-atomic="false" className="fixed bottom-5 right-5 z-[80] flex flex-col items-end pointer-events-none">
//       <ul className="flex flex-col items-end list-none m-0 p-0">
//         {toasts.map((t) => (
//           <Toast key={t.id} toast={t} onDismiss={onDismiss} onOpen={onOpen} reducedMotion={reducedMotion} />
//         ))}
//       </ul>
//     </div>
//   );
// }

// /* ── Notification row ───────────────────────────────────────────────── */

// function NotificationRow({ item, onSelect }: { item: BellNotification; onSelect: (item: BellNotification) => void }) {
//   const meta = TYPE_META[item.type] || TYPE_META.announcement;
//   const unread = !item.read;

//   return (
//     <li data-notif-row>
//       <button
//         type="button"
//         onClick={() => onSelect(item)}
//         className="group relative flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.05] active:scale-[0.985] active:bg-foreground/[0.07] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring touch-manipulation select-none"
//       >
//         <span
//           className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 motion-reduce:transition-none"
//           style={{ background: meta.bg, color: meta.tint }}
//         >
//           <meta.Icon size={16} strokeWidth={2} aria-hidden="true" />
//         </span>

//         <span className="min-w-0 flex-1">
//           <span className="flex items-center gap-2">
//             <span
//               className={cn(
//                 "flex-1 truncate text-sm leading-snug",
//                 unread ? "font-semibold text-foreground" : "font-medium text-foreground/80",
//               )}
//             >
//               {item.title}
//             </span>
//             {unread && <span aria-label="Unread" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
//           </span>
//           {item.body && (
//             <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted-foreground">{item.body}</span>
//           )}
//           <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/70">
//             <time dateTime={safeISO(item.date)} title={item.date.toLocaleString()}>
//               {timeAgo(item.date)}
//             </time>
//             {item.donationId && (
//               <ArrowUpRight
//                 size={12}
//                 aria-hidden="true"
//                 className="opacity-0 transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 group-focus-visible:opacity-100"
//               />
//             )}
//           </span>
//         </span>
//       </button>
//     </li>
//   );
// }

// /* ── Notification Panel ─────────────────────────────────────────────── */

// const GroupHeading = ({ children }: { children: string }) => (
//   <h3 className="px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{children}</h3>
// );

// function NotificationPanel({
//   open, align, notifications, onSelect, onMarkAllRead, panelId, panelRef, reducedMotion,
// }: {
//   open: boolean; align: "left" | "right"; notifications: BellNotification[];
//   onSelect: (item: BellNotification) => void; onMarkAllRead: () => void;
//   panelId: string; panelRef: React.RefObject<HTMLDivElement | null>; reducedMotion: boolean;
// }) {
//   const [showAllEarlier, setShowAllEarlier] = useState(false);

//   const unread = useMemo(() => notifications.filter((n) => !n.read), [notifications]);
//   const earlier = useMemo(() => notifications.filter((n) => n.read), [notifications]);

//   // fold the long tail again whenever the panel is put away
//   useEffect(() => {
//     if (!open) setShowAllEarlier(false);
//   }, [open]);

//   // Subtle staggered list entrance on open (<= 180ms + 22ms stagger, capped at first 6 rows)
//   useEffect(() => {
//     if (!open || reducedMotion || !panelRef.current) return;
//     const rows = Array.from(panelRef.current.querySelectorAll<HTMLElement>("[data-notif-row]")).slice(0, 6);
//     if (!rows.length) return;
//     const tween = gsap.fromTo(
//       rows,
//       { opacity: 0, y: 5 },
//       {
//         opacity: 1,
//         y: 0,
//         duration: 0.18,
//         stagger: 0.022,
//         ease: "power3.out",
//         overwrite: "auto",
//         clearProps: "opacity,transform",
//       },
//     );
//     return () => {
//       tween.kill();
//     };
//   }, [open, reducedMotion, panelRef]);

//   const visibleEarlier = showAllEarlier ? earlier : earlier.slice(0, EARLIER_LIMIT);
//   const hiddenCount = earlier.length - visibleEarlier.length;
//   const showHeadings = unread.length > 0 && earlier.length > 0;

//   return (
//     <div
//       ref={panelRef}
//       id={panelId}
//       role="dialog"
//       aria-label="Notifications"
//       className={cn(
//         "z-[70] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]",
//         "fixed left-2 right-2 top-16 sm:absolute sm:top-full sm:mt-2 sm:w-[24rem] sm:max-w-[calc(100vw-1rem)]",
//         align === "left" ? "origin-top-left sm:left-0 sm:right-auto" : "origin-top-right sm:left-auto sm:right-0",
//         // frequent popover: short, strong ease-out, scales from the bell; leaves faster than it arrives
//         "transition-[opacity,transform,visibility] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
//         open
//           ? "visible translate-y-0 scale-100 opacity-100 duration-[160ms]"
//           : "pointer-events-none invisible -translate-y-1 scale-[0.96] opacity-0 duration-[110ms]",
//       )}
//     >
//       <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3.5">
//         <div className="flex items-center gap-2">
//           <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
//           {unread.length > 0 && (
//             <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
//               {unread.length} new
//             </span>
//           )}
//         </div>
//         <button
//           type="button"
//           onClick={onMarkAllRead}
//           disabled={unread.length === 0}
//           className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-accent transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/10 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 touch-manipulation select-none"
//         >
//           <CheckCheck size={14} aria-hidden="true" />
//           Mark all read
//         </button>
//       </div>

//       <div
//         data-lenis-prevent
//         className="max-h-[min(26rem,calc(100dvh-9rem))] overflow-y-auto overscroll-contain px-1.5 pb-1.5 [scrollbar-width:thin]"
//       >
//         {notifications.length === 0 ? (
//           <div className="px-6 py-10 text-center">
//             <div
//               className="mx-auto mb-3 flex items-center justify-center rounded-full"
//               style={{ width: 44, height: 44, background: "hsl(var(--muted))" }}
//             >
//               <Bell size={19} className="text-muted-foreground" aria-hidden="true" />
//             </div>
//             <p className="text-sm font-semibold text-foreground">You&apos;re all caught up</p>
//             <p className="mt-1 text-xs text-muted-foreground">New activity will show up here.</p>
//           </div>
//         ) : (
//           <>
//             {unread.length > 0 && (
//               <section aria-label="New">
//                 {showHeadings && <GroupHeading>New</GroupHeading>}
//                 <ul>
//                   {unread.map((item) => (
//                     <NotificationRow key={item.id} item={item} onSelect={onSelect} />
//                   ))}
//                 </ul>
//               </section>
//             )}

//             {earlier.length > 0 && (
//               <section aria-label="Earlier">
//                 {showHeadings && <GroupHeading>Earlier</GroupHeading>}
//                 <ul>
//                   {visibleEarlier.map((item) => (
//                     <NotificationRow key={item.id} item={item} onSelect={onSelect} />
//                   ))}
//                 </ul>
//                 {hiddenCount > 0 && (
//                   <button
//                     type="button"
//                     onClick={() => setShowAllEarlier(true)}
//                     className="mx-auto my-1.5 block rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.06] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation select-none"
//                   >
//                     Show {hiddenCount} older
//                   </button>
//                 )}
//               </section>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// /* ── Notification Bell ──────────────────────────────────────────────── */

// const NotificationBell = forwardRef<NotificationBellHandle, {
//   initialNotifications?: BellNotification[];
//   align?: "left" | "right";
//   onOpenChange?: (open: boolean) => void;
//   className?: string;
//   pollInterval?: number;
// }>(function NotificationBell({
//   initialNotifications, align = "right", onOpenChange, className = "", pollInterval = 30000,
// }, ref) {
//   const navigate = useNavigate();
//   const { pathname } = useLocation();
//   const reducedMotion = usePrefersReducedMotion();

//   const [notifications, setNotifications] = useState<BellNotification[]>(initialNotifications || []);
//   const [open, setOpen] = useState(false);
//   const [toastList, setToastList] = useState<ToastData[]>([]);

//   const wrapRef = useRef<HTMLDivElement>(null);
//   const buttonRef = useRef<HTMLButtonElement>(null);
//   const panelRef = useRef<HTMLDivElement>(null);
//   const iconRef = useRef<HTMLSpanElement>(null);
//   const badgeRef = useRef<HTMLSpanElement>(null);
//   const rippleRef = useRef<HTMLSpanElement>(null);
//   const panelId = useRef(`notif-panel-${Math.random().toString(36).slice(2, 9)}`).current;
//   const seenNotificationIds = useRef<Set<string>>(new Set());
//   const isAuthenticated = useRef(!!localStorage.getItem('token'));
//   const openedByKeyboard = useRef(false);
//   const lastPath = useRef(pathname);

//   const unreadCount = notifications.filter((n) => !n.read).length;

//   const closePanel = useCallback(() => { setOpen(false); onOpenChange?.(false); }, [onOpenChange]);
//   const togglePanel = useCallback(() => { setOpen((prev) => { const next = !prev; onOpenChange?.(next); return next; }); }, [onOpenChange]);

//   // outside press, Escape, or focus moving elsewhere puts the panel away
//   useEffect(() => {
//     if (!open) return;
//     const handlePointer = (e: MouseEvent | TouchEvent) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
//     };
//     const handleKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") { closePanel(); buttonRef.current?.focus(); }
//     };
//     const handleFocusIn = (e: FocusEvent) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
//     };
//     document.addEventListener("mousedown", handlePointer);
//     document.addEventListener("touchstart", handlePointer);
//     document.addEventListener("keydown", handleKey);
//     document.addEventListener("focusin", handleFocusIn);
//     return () => {
//       document.removeEventListener("mousedown", handlePointer);
//       document.removeEventListener("touchstart", handlePointer);
//       document.removeEventListener("keydown", handleKey);
//       document.removeEventListener("focusin", handleFocusIn);
//     };
//   }, [open, closePanel]);

//   // navigating anywhere (a result, the rail, back/forward) puts the panel away
//   useEffect(() => {
//     if (lastPath.current === pathname) return;
//     lastPath.current = pathname;
//     if (open) closePanel();
//   }, [pathname, open, closePanel]);

//   // opened from the keyboard: move into the panel. Opened with the mouse: leave focus on the bell.
//   useEffect(() => {
//     if (!open || !openedByKeyboard.current) return;
//     panelRef.current?.querySelector<HTMLElement>("button:not(:disabled)")?.focus({ preventScroll: true });
//   }, [open]);

//   const tapBell = useCallback((opening: boolean) => {
//     if (reducedMotion) return;
//     gsap.killTweensOf([iconRef.current, rippleRef.current, badgeRef.current]);
//     if (iconRef.current) {
//       if (opening) {
//         gsap.fromTo(
//           iconRef.current,
//           { rotation: -18, scale: 0.92 },
//           {
//             rotation: 0,
//             scale: 1,
//             duration: 0.65,
//             ease: "elastic.out(1, 0.32)",
//             transformOrigin: "50% 15%",
//             clearProps: "transform",
//           },
//         );
//       } else {
//         gsap.fromTo(
//           iconRef.current,
//           { rotation: 9, scale: 0.96 },
//           {
//             rotation: 0,
//             scale: 1,
//             duration: 0.24,
//             ease: "power2.out",
//             transformOrigin: "50% 15%",
//             clearProps: "transform",
//           },
//         );
//       }
//     }
//     if (opening && rippleRef.current) {
//       gsap.fromTo(
//         rippleRef.current,
//         { scale: 0.5, opacity: 0.34 },
//         { scale: 1.65, opacity: 0, duration: 0.32, ease: "power2.out", clearProps: "opacity,transform" },
//       );
//     }
//     if (opening && badgeRef.current) {
//       gsap.fromTo(
//         badgeRef.current,
//         { scale: 1.35 },
//         { scale: 1, duration: 0.26, ease: "back.out(2.2)", clearProps: "transform" },
//       );
//     }
//   }, [reducedMotion]);

//   // detail === 0 means the click came from Enter/Space, not a pointer
//   const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
//     openedByKeyboard.current = e.detail === 0;
//     tapBell(!open);
//     togglePanel();
//   };

//   const ringBell = useCallback(() => {
//     if (reducedMotion) return;
//     gsap.killTweensOf(iconRef.current);
//     gsap.fromTo(iconRef.current, { rotation: -22 }, { rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.28)", transformOrigin: "50% 0%" });
//     if (rippleRef.current) {
//       gsap.fromTo(rippleRef.current, { scale: 0.4, opacity: 0.55 }, { scale: 2.4, opacity: 0, duration: 0.75, ease: "power2.out" });
//     }
//     if (badgeRef.current) {
//       gsap.fromTo(badgeRef.current, { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(2.6)", delay: 0.05 });
//     }
//   }, [reducedMotion]);

//   const wiggleBell = useCallback(() => {
//     if (reducedMotion) return;
//     gsap.killTweensOf(iconRef.current);
//     gsap.fromTo(iconRef.current, { rotation: -15 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.4)", transformOrigin: "50% 0%" });
//     if (rippleRef.current) {
//       gsap.fromTo(rippleRef.current, { scale: 0.4, opacity: 0.35 }, { scale: 1.8, opacity: 0, duration: 0.5, ease: "power2.out" });
//     }
//     if (badgeRef.current) {
//       gsap.fromTo(badgeRef.current, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2)", delay: 0.03 });
//     }
//   }, [reducedMotion]);

//   const markAllRead = async () => {
//     setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
//     try {
//       await notificationApi.markAllRead();
//     } catch (err) {
//       console.error("Failed to mark all read:", err);
//     }
//   };

//   const markRead = useCallback(async (id: string) => {
//     setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
//     if (id.startsWith("n-")) return; // created locally via pushNotification: nothing on the server to update
//     try {
//       await notificationApi.markRead(id);
//     } catch (err) {
//       console.error("Failed to mark notification read:", err);
//     }
//   }, []);

//   // opening a notification: clear it, and if it points somewhere, go there and put the panel away
//   const handleSelect = useCallback((item: BellNotification) => {
//     if (!item.read) void markRead(item.id);
//     if (item.donationId) {
//       navigate(`/dashboard/donations/${item.donationId}`);
//       closePanel();
//     }
//   }, [markRead, navigate, closePanel]);

//   const openToast = useCallback((toast: ToastData) => {
//     if (!toast.donationId) return;
//     void markRead(toast.id);
//     navigate(`/dashboard/donations/${toast.donationId}`);
//   }, [markRead, navigate]);

//   const dismissToast = useCallback((id: string) => { setToastList((prev) => prev.filter((t) => t.id !== id)); }, []);

//   const pushNotification = useCallback(({ type = "announcement", title, body, toastDuration = 5000, showToast = true }: {
//     type?: NotificationType; title: string; body?: string; toastDuration?: number; showToast?: boolean;
//   }) => {
//     const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
//     const entry: BellNotification = { id, type, title, body: body || "", date: new Date(), read: false };
//     setNotifications((prev) => [entry, ...prev]);
//     seenNotificationIds.current.add(id);
//     if (showToast) {
//       setToastList((prev) => [...prev, { id, type, title, body: body || "", duration: toastDuration }]);
//       ringBell();
//     } else {
//       wiggleBell();
//     }
//   }, [ringBell, wiggleBell]);

//   const addNotification = useCallback(({ type = "announcement", title, body }: {
//     type?: NotificationType; title: string; body?: string;
//   }) => {
//     pushNotification({ type, title, body, showToast: false });
//   }, [pushNotification]);

//   useImperativeHandle(ref, () => ({ pushNotification, addNotification }), [pushNotification, addNotification]);

//   /* ── Backend Polling ─────────────────────────────────────────────── */

//   useEffect(() => {
//     if (!isAuthenticated.current) return;

//     const fetchNotifications = async () => {
//       try {
//         const res = await notificationApi.getAll();
//         const apiNotifs = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//         const mapped: BellNotification[] = apiNotifs.map((n) => ({
//           id: n._id,
//           type: n.type as NotificationType,
//           title: n.title,
//           body: n.body || "",
//           donationId: n.donationId,
//           date: new Date(n.createdAt),
//           read: n.read,
//         }));

//         setNotifications((prev) => {
//           const existingIds = new Set(prev.map((n) => n.id));
//           const knownIds = new Set([...existingIds, ...seenNotificationIds.current]);
//           const merged = [...prev];
//           for (const n of mapped) {
//             if (!existingIds.has(n.id)) {
//               merged.push(n);
//               if (!knownIds.has(n.id) && !n.read) {
//                 if (n.type === "donation" || n.type === "received") {
//                   wiggleBell();
//                 } else {
//                   setToastList((tl) => [...tl, { id: n.id, type: n.type, title: n.title, body: n.body, donationId: n.donationId, duration: 5000 }]);
//                   ringBell();
//                 }
//               }
//               knownIds.add(n.id);
//             }
//           }
//           seenNotificationIds.current = knownIds;
//           merged.sort((a, b) => b.date.getTime() - a.date.getTime());
//           return merged;
//         });
//       } catch (err) {
//         console.error("Failed to fetch notifications:", err);
//       }
//     };

//     const checkDuePromised = async () => {
//       try {
//         const res = await notificationApi.checkDuePromised();
//         const newNotifs = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//         if (newNotifs.length === 0) return;
//         const mapped: BellNotification[] = newNotifs.map((n) => ({
//           id: n._id,
//           type: "promised" as NotificationType,
//           title: n.title,
//           body: n.body || "",
//           donationId: n.donationId,
//           date: new Date(n.createdAt),
//           read: false,
//         }));

//         setNotifications((prev) => {
//           const existingIds = new Set(prev.map((n) => n.id));
//           const merged = [...prev];
//           for (const n of mapped) {
//             if (!existingIds.has(n.id)) {
//               merged.push(n);
//               seenNotificationIds.current.add(n.id);
//               setToastList((tl) => [...tl, { id: n.id, type: n.type, title: n.title, body: n.body, donationId: n.donationId, duration: 7000 }]);
//               ringBell();
//             }
//           }
//           merged.sort((a, b) => b.date.getTime() - a.date.getTime());
//           return merged;
//         });
//       } catch (err) {
//         console.error("Failed to check due promised donations:", err);
//       }
//     };

//     fetchNotifications();
//     checkDuePromised();

//     const interval = setInterval(() => {
//       fetchNotifications();
//       checkDuePromised();
//     }, pollInterval);

//     return () => clearInterval(interval);
//   }, [pollInterval, ringBell, wiggleBell]);

//   return (
//     <>
//       <div ref={wrapRef} className={cn("relative inline-flex items-center justify-center", className)}>
//         <button
//           ref={buttonRef}
//           type="button"
//           aria-haspopup="dialog"
//           aria-expanded={open}
//           aria-controls={panelId}
//           aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
//           onClick={handleClick}
//           className="group relative flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.08] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] aria-expanded:bg-foreground/[0.08] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring touch-manipulation select-none"
//         >
//           <span
//             ref={rippleRef}
//             aria-hidden="true"
//             className="absolute rounded-full pointer-events-none"
//             style={{ width: 26, height: 26, background: "hsl(var(--accent))", opacity: 0 }}
//           />
//           <span ref={iconRef} className="relative flex">
//             <Bell
//               size={20}
//               strokeWidth={1.5}
//               aria-hidden="true"
//               className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 motion-reduce:transition-none"
//             />
//           </span>
//           {/* unread = a quiet dot; the count lives in the panel header and the aria-label */}
//           {unreadCount > 0 && (
//             <span
//               ref={badgeRef}
//               aria-hidden="true"
//               className="absolute right-[9px] top-[9px] h-2 w-2 rounded-full bg-accent ring-2 ring-background"
//             />
//           )}
//         </button>

//         <NotificationPanel
//           open={open}
//           align={align}
//           notifications={notifications}
//           onSelect={handleSelect}
//           onMarkAllRead={markAllRead}
//           panelId={panelId}
//           panelRef={panelRef}
//           reducedMotion={reducedMotion}
//         />
//       </div>

//       {typeof document !== "undefined"
//         ? createPortal(
//             <ToastStack toasts={toastList} onDismiss={dismissToast} onOpen={openToast} reducedMotion={reducedMotion} />,
//             document.body,
//           )
//         : null}
//     </>
//   );
// });

// export { NotificationBell };
// export default NotificationBell;

/**
 * NotificationBell · "lit wick"
 *
 * One idea: unread is a lit wick. It burns on the left edge of a row, in the bell, and on the
 * bulletin that drops out of it; reading puts it out. Everything else stays quiet: one typeface,
 * sentence case, no icon tiles, and an accent that only ever means "lit".
 *
 * Motion goes where something happened TO you (arrival, reading, clearing) and is withheld from
 * what you do all day (open, close, tabs, hover). Keyboard-initiated open/close doesn't animate.
 * GSAP choreographs arrival and clearing, CSS owns hover/press/state, and the two never share a
 * property. GSAP only tweens numbers, never hsl(var(--x)) colors.
 *
 * Public API is unchanged (same props, same imperative handle); `triggerClassName` is new and optional.
 */
// import {
//   forwardRef,
//   memo,
//   useCallback,
//   useEffect,
//   useId,
//   useImperativeHandle,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   type ComponentType,
//   type KeyboardEvent as ReactKeyboardEvent,
//   type MouseEvent as ReactMouseEvent,
//   type Ref,
//   type RefObject,
// } from "react";
// import { createPortal } from "react-dom";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import {
//   ArrowUpRight,
//   Check,
//   CheckCheck,
//   Clock,
//   Film,
//   HeartHandshake,
//   Megaphone,
//   RotateCw,
//   ShieldCheck,
//   X,
//   type LucideProps,
// } from "lucide-react";
// import { notificationApi } from "@/services/api.service";
// import { cn } from "@/lib/utils";

// type NotificationType = "release" | "approved" | "announcement" | "promised" | "donation" | "received";
// type Filter = "all" | "unread";
// type Bucket = "today" | "yesterday" | "earlier";
// type Tr = (key: string, fallback: string, vars?: Record<string, unknown>) => string;

// // (named BellNotification so it can't be confused with the DOM's global `Notification`)
// interface BellNotification {
//   id: string;
//   type: NotificationType;
//   title: string;
//   body: string;
//   date: Date;
//   read: boolean;
//   donationId?: string;
// }

// /** What the API actually sends (api.service types this as the DOM's Notification[]). */
// interface ApiNotification {
//   _id: string;
//   type: string;
//   title: string;
//   body?: string;
//   donationId?: string;
//   read: boolean;
//   createdAt: string;
// }

// /** What the bulletin is showing: the newest arrival, plus how many others landed with it. */
// interface Notice {
//   id: string;
//   entry: BellNotification;
//   extra: number;
//   duration: number;
//   anchor: { top: number; right: number } | null;
// }

// export interface NotificationBellHandle {
//   pushNotification: (opts: { type?: NotificationType; title: string; body?: string; toastDuration?: number }) => void;
//   addNotification: (opts: { type?: NotificationType; title: string; body?: string }) => void;
// }

// /** rows rendered before "Show older" */
// const PAGE = 30;
// const DESKTOP = "(min-width: 640px)";

// /** donations and receipts are frequent: they light the bell, they never interrupt */
// const QUIET: ReadonlySet<NotificationType> = new Set<NotificationType>(["donation", "received"]);

// const KIND: Record<NotificationType, { Icon: ComponentType<LucideProps>; tint: string; fallback: string }> = {
//   release: { Icon: Film, tint: "hsl(var(--warning))", fallback: "Release" },
//   approved: { Icon: ShieldCheck, tint: "hsl(var(--success))", fallback: "Approved" },
//   announcement: { Icon: Megaphone, tint: "hsl(var(--info))", fallback: "Announcement" },
//   promised: { Icon: Clock, tint: "hsl(var(--warning))", fallback: "Promise due" },
//   donation: { Icon: HeartHandshake, tint: "hsl(var(--success))", fallback: "Donation" },
//   received: { Icon: ShieldCheck, tint: "hsl(var(--success))", fallback: "Received" },
// };

// const isKind = (v: string): v is NotificationType => Object.prototype.hasOwnProperty.call(KIND, v);

// const fromApi = (n: ApiNotification): BellNotification => ({
//   id: n._id,
//   type: isKind(n.type) ? n.type : "announcement",
//   title: n.title,
//   body: n.body || "",
//   donationId: n.donationId,
//   date: new Date(n.createdAt),
//   read: n.read,
// });

// const byNewest = (a: BellNotification, b: BellNotification) => (b.date.getTime() || 0) - (a.date.getTime() || 0);
// const sortNewest = (list: BellNotification[]) => [...list].sort(byNewest);

// /**
//  * One damped swing: the bell's only free-running motion, played once per arrival.
//  * Overshoots and settles on exactly 0 (cos hits a zero crossing at p = 1).
//  */
// const swing = (p: number) => 1 - Math.exp(-3 * p) * Math.cos(p * Math.PI * 4.5);

// /* ── Time ───────────────────────────────────────────────────────────── */

// const safeISO = (date: Date) => (Number.isNaN(date.getTime()) ? undefined : date.toISOString());

// function fmtFull(date: Date, lang: string) {
//   try {
//     return date.toLocaleString(lang);
//   } catch {
//     return date.toLocaleString();
//   }
// }

// const rtfCache = new Map<string, Intl.RelativeTimeFormat>();
// function rtf(lang: string, style: "long" | "narrow") {
//   const key = `${lang}|${style}`;
//   let f = rtfCache.get(key);
//   if (!f) {
//     try {
//       f = new Intl.RelativeTimeFormat(lang, { numeric: "auto", style });
//     } catch {
//       f = new Intl.RelativeTimeFormat("en", { numeric: "auto", style });
//     }
//     rtfCache.set(key, f);
//   }
//   return f;
// }

// const AGO: [Intl.RelativeTimeFormatUnit, number, string][] = [
//   ["year", 31536000, "y"],
//   ["month", 2592000, "mo"],
//   ["day", 86400, "d"],
//   ["hour", 3600, "h"],
//   ["minute", 60, "m"],
// ];

// /** "now", "5m", "2h", "3d" in English; the browser's own narrow relative format for every other language (am included) */
// function formatAgo(date: Date, lang: string, nowMs: number) {
//   const seconds = Math.floor((nowMs - date.getTime()) / 1000);
//   if (Number.isNaN(seconds)) return "";
//   if (seconds >= 45) {
//     for (const [unit, size, short] of AGO) {
//       const n = Math.floor(seconds / size);
//       if (n >= 1) return /^en(-|$)/i.test(lang) ? `${n}${short}` : rtf(lang, "narrow").format(-n, unit);
//     }
//   }
//   return rtf(lang, "long").format(0, "second");
// }

// function bucketOf(date: Date, startOfToday: number): Bucket {
//   const t = date.getTime();
//   if (Number.isNaN(t) || t < startOfToday - 86_400_000) return "earlier";
//   return t >= startOfToday ? "today" : "yesterday";
// }

// /* ── Hooks ──────────────────────────────────────────────────────────── */

// function useMediaQuery(query: string) {
//   const [matches, setMatches] = useState(
//     () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches,
//   );
//   useEffect(() => {
//     const mq = window.matchMedia(query);
//     const on = () => setMatches(mq.matches);
//     on();
//     mq.addEventListener("change", on);
//     return () => mq.removeEventListener("change", on);
//   }, [query]);
//   return matches;
// }

// const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

// function usePageVisible() {
//   const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
//   useEffect(() => {
//     const on = () => setVisible(!document.hidden);
//     document.addEventListener("visibilitychange", on);
//     return () => document.removeEventListener("visibilitychange", on);
//   }, []);
//   return visible;
// }

// /** a clock that only ticks while `intervalMs` is set, so a closed panel costs nothing */
// function useNow(intervalMs: number | null) {
//   const [now, setNow] = useState(() => Date.now());
//   useEffect(() => {
//     if (!intervalMs) return;
//     setNow(Date.now());
//     const id = window.setInterval(() => setNow(Date.now()), intervalMs);
//     return () => window.clearInterval(id);
//   }, [intervalMs]);
//   return now;
// }

// interface SwipeOptions {
//   axis: "x" | "y";
//   /** +1 = right / down, -1 = left / up: the direction that commits */
//   dir: 1 | -1;
//   /** px of travel that commits */
//   threshold: number;
//   disabled?: boolean;
//   /** "return" springs back after a commit; "hold" leaves the element for the caller to animate away */
//   afterCommit: "return" | "hold";
//   onStart?: () => void;
//   onProgress?: (progress: number) => void;
//   onEnd?: (committed: boolean) => void;
//   onCommit: () => void;
// }

// /**
//  * Touch/pen swipe with the details that make it feel native: direction lock (vertical scroll is
//  * never stolen), pointer capture, one finger only, friction against and past the commit point,
//  * velocity-based commit (a quick flick is enough), and a drag never doubles as a tap.
//  * Mouse is deliberately excluded: desktop has the hover action.
//  */
// function useSwipe(ref: RefObject<HTMLElement | null>, options: SwipeOptions) {
//   const latest = useRef(options);
//   useEffect(() => {
//     latest.current = options;
//   });

//   useEffect(() => {
//     const el = ref.current;
//     if (!el) return;
//     let pointerId = -1;
//     let mode: "idle" | "pending" | "drag" = "idle";
//     let x0 = 0;
//     let y0 = 0;
//     let t0 = 0;
//     let travel = 0;

//     const rest = () => {
//       gsap.to(el, { x: 0, y: 0, duration: 0.3, ease: "expo.out", overwrite: "auto", clearProps: "transform" });
//     };

//     const onDown = (e: PointerEvent) => {
//       if (latest.current.disabled || mode !== "idle" || !e.isPrimary || e.pointerType === "mouse") return;
//       pointerId = e.pointerId;
//       mode = "pending";
//       x0 = e.clientX;
//       y0 = e.clientY;
//       t0 = e.timeStamp;
//       travel = 0;
//     };

//     const onMove = (e: PointerEvent) => {
//       if (mode === "idle" || e.pointerId !== pointerId) return;
//       const o = latest.current;
//       const main = o.axis === "x" ? e.clientX - x0 : e.clientY - y0;
//       const cross = o.axis === "x" ? e.clientY - y0 : e.clientX - x0;
//       if (mode === "pending") {
//         if (Math.abs(cross) > 10 && Math.abs(cross) > Math.abs(main)) {
//           mode = "idle"; // that's a scroll, not ours
//           return;
//         }
//         if (Math.abs(main) < 8 || Math.abs(main) < Math.abs(cross) * 1.2) return;
//         mode = "drag";
//         try {
//           el.setPointerCapture(pointerId);
//         } catch {
//           /* pointer already gone */
//         }
//         o.onStart?.();
//       }
//       travel = main;
//       const t = main * o.dir; // positive = toward the commit direction
//       const shown = t < 0 ? t * 0.12 : t <= o.threshold ? t : o.threshold + (t - o.threshold) * 0.2;
//       gsap.set(el, { [o.axis]: shown * o.dir });
//       o.onProgress?.(Math.min(1, Math.max(0, t) / o.threshold));
//     };

//     const finish = (e: PointerEvent, cancelled: boolean) => {
//       if (e.pointerId !== pointerId) return;
//       const o = latest.current;
//       const wasDragging = mode === "drag";
//       mode = "idle";
//       if (!wasDragging) return;
//       try {
//         el.releasePointerCapture(pointerId);
//       } catch {
//         /* already released */
//       }
//       const t = travel * o.dir;
//       const velocity = Math.abs(travel) / Math.max(1, e.timeStamp - t0); // px/ms
//       const commit = !cancelled && (t >= o.threshold || (t > 24 && velocity > 0.11));
//       const swallow = (ev: Event) => {
//         ev.stopPropagation();
//         ev.preventDefault();
//       };
//       el.addEventListener("click", swallow, { capture: true, once: true });
//       window.setTimeout(() => el.removeEventListener("click", swallow, true), 0);
//       o.onEnd?.(commit);
//       if (commit) {
//         o.onCommit();
//         if (o.afterCommit === "return") rest();
//       } else {
//         rest();
//       }
//     };

//     const onUp = (e: PointerEvent) => finish(e, false);
//     const onCancel = (e: PointerEvent) => finish(e, true);
//     el.addEventListener("pointerdown", onDown);
//     el.addEventListener("pointermove", onMove);
//     el.addEventListener("pointerup", onUp);
//     el.addEventListener("pointercancel", onCancel);
//     return () => {
//       el.removeEventListener("pointerdown", onDown);
//       el.removeEventListener("pointermove", onMove);
//       el.removeEventListener("pointerup", onUp);
//       el.removeEventListener("pointercancel", onCancel);
//       gsap.killTweensOf(el);
//     };
//   }, [ref]);
// }

// /* ── Bell glyph ─────────────────────────────────────────────────────── */

// /** lucide's bell geometry, split so the clapper can lag the body when it rings */
// function BellGlyph({ clapperRef }: { clapperRef: Ref<SVGPathElement> }) {
//   return (
//     <svg
//       width="20"
//       height="20"
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="1.6"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//       focusable="false"
//     >
//       <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
//       <path ref={clapperRef} d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
//     </svg>
//   );
// }

// /* ── Entry ──────────────────────────────────────────────────────────── */

// interface EntryProps {
//   item: BellNotification;
//   now: number;
//   lang: string;
//   expanded: boolean;
//   /** folding away (Unread view, just read) */
//   leaving: boolean;
//   /** arrived while the panel was open */
//   fresh: boolean;
//   /** cascade offset in ms while "Mark all read" sweeps */
//   sweepDelay: number;
//   reducedMotion: boolean;
//   tr: Tr;
//   onSelect: (item: BellNotification) => void;
//   onMarkRead: (item: BellNotification, viaKeyboard: boolean) => void;
//   onExited: (id: string) => void;
// }

// const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

// const Entry = memo(function Entry({
//   item, now, lang, expanded, leaving, fresh, sweepDelay, reducedMotion, tr, onSelect, onMarkRead, onExited,
// }: EntryProps) {
//   const kind = KIND[item.type];
//   const unread = !item.read;
//   const expandable = !item.donationId && !!item.body;
//   const liRef = useRef<HTMLLIElement>(null);
//   const faceRef = useRef<HTMLDivElement>(null);
//   const hintRef = useRef<HTMLDivElement>(null);
//   const washRef = useRef<HTMLSpanElement>(null);

//   // touch: swipe left to read. The hint underneath is driven imperatively: no React state per pointermove.
//   useSwipe(faceRef, {
//     axis: "x",
//     dir: -1,
//     threshold: 76,
//     disabled: !unread || leaving,
//     afterCommit: "return",
//     onProgress: (p) => {
//       const hint = hintRef.current;
//       if (!hint) return;
//       hint.style.transition = "none";
//       hint.style.opacity = String(p);
//     },
//     onEnd: () => {
//       const hint = hintRef.current;
//       if (!hint) return;
//       hint.style.transition = "opacity 220ms cubic-bezier(0.23,1,0.32,1)";
//       hint.style.opacity = "0";
//     },
//     onCommit: () => onMarkRead(item, false),
//   });

//   // Unread view: once read, the row folds away instead of snapping out and shifting the list
//   useEffect(() => {
//     if (!leaving) return;
//     const li = liRef.current;
//     if (!li) return;
//     if (reducedMotion) {
//       onExited(item.id);
//       return;
//     }
//     const tween = gsap.to(li, {
//       height: 0,
//       opacity: 0,
//       duration: 0.2,
//       delay: 0.12 + sweepDelay / 1000,
//       ease: "power2.out",
//       onComplete: () => onExited(item.id),
//     });
//     return () => {
//       tween.kill();
//       gsap.set(li, { clearProps: "height,opacity" });
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [leaving]);

//   // arrived while you were looking: settle in, and leave a wash that fades (opacity only, the colour is static CSS)
//   useEffect(() => {
//     if (!fresh || reducedMotion) return;
//     const face = faceRef.current;
//     const wash = washRef.current;
//     if (!face || !wash) return;
//     const tl = gsap.timeline();
//     tl.fromTo(face, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.out", clearProps: "opacity,transform" }, 0).fromTo(
//       wash,
//       { opacity: 1 },
//       { opacity: 0, duration: 1.1, ease: "power2.out" },
//       0,
//     );
//     return () => {
//       tl.kill();
//     };
//   }, [fresh, reducedMotion]);

//   const label = tr(`notifications.kind.${item.type}`, kind.fallback);
//   const markFromButton = (e: ReactMouseEvent<HTMLButtonElement>) => onMarkRead(item, e.detail === 0);

//   return (
//     <li ref={liRef} data-leaving={leaving ? "true" : undefined} className="relative data-[leaving=true]:pointer-events-none data-[leaving=true]:overflow-hidden">
//       <div
//         ref={hintRef}
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 flex items-center justify-end gap-1.5 rounded-xl bg-accent/15 pr-5 text-xs font-medium text-accent opacity-0"
//       >
//         <Check size={14} strokeWidth={2.25} />
//         {tr("notifications.markRead", "Mark as read")}
//       </div>

//       <div ref={faceRef} className="group relative touch-pan-y rounded-xl bg-card">
//         <span aria-hidden="true" ref={washRef} className="pointer-events-none absolute inset-0 rounded-xl bg-accent/[0.12] opacity-0" />

//         {/* the wick: lit while unread, out once read */}
//         <span
//           aria-hidden="true"
//           style={sweepDelay ? { transitionDelay: `${sweepDelay}ms` } : undefined}
//           className={cn(
//             "pointer-events-none absolute bottom-3 left-1 top-3 w-[2px] origin-center rounded-full bg-accent transition-[transform,opacity] duration-200 motion-reduce:transition-[opacity]",
//             EASE,
//             unread ? "scale-y-100 opacity-100 shadow-[0_0_10px_hsl(var(--accent)/0.7)]" : "scale-y-50 opacity-0",
//           )}
//         />

//         <button
//           type="button"
//           data-entry=""
//           data-id={item.id}
//           aria-expanded={expandable ? expanded : undefined}
//           onClick={() => onSelect(item)}
//           className={cn(
//             "block w-full scroll-mt-8 rounded-xl py-2.5 pl-4 pr-3 text-left outline-none transition-[background-color,transform] duration-150",
//             EASE,
//             "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.04] active:scale-[0.985] active:bg-foreground/[0.06] motion-reduce:active:scale-100",
//             "focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring touch-manipulation [@media(pointer:coarse)]:select-none",
//           )}
//         >
//           <span className="flex items-center gap-1.5 text-[11.5px] font-medium leading-none" style={{ color: kind.tint }}>
//             <kind.Icon size={12} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
//             <span className={cn("truncate transition-opacity duration-200", !unread && "opacity-70")}>{label}</span>
//             <time
//               dateTime={safeISO(item.date)}
//               title={fmtFull(item.date, lang)}
//               className={cn(
//                 "ml-auto shrink-0 pl-2 tabular-nums text-muted-foreground transition-opacity duration-150",
//                 unread && "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-0 group-[:has(:focus-visible)]:opacity-0",
//               )}
//             >
//               {formatAgo(item.date, lang, now)}
//             </time>
//           </span>

//           <span className="mt-1.5 flex items-start gap-2">
//             <span
//               className={cn(
//                 "line-clamp-2 min-w-0 flex-1 text-[13.5px] font-medium leading-snug transition-colors duration-200",
//                 unread ? "text-foreground" : "text-foreground/60",
//               )}
//             >
//               {unread && <span className="sr-only">{tr("notifications.unread", "Unread")}. </span>}
//               {item.title}
//             </span>
//             {item.donationId && (
//               <ArrowUpRight
//                 size={13}
//                 aria-hidden="true"
//                 className={cn(
//                   "mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-[:has(:focus-visible)]:opacity-100",
//                   "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100",
//                 )}
//               />
//             )}
//           </span>

//           {item.body && (
//             <span className={cn("mt-0.5 text-[12.5px] leading-snug text-muted-foreground", expanded ? "block" : "line-clamp-2")}>
//               {item.body}
//             </span>
//           )}
//         </button>

//         {/* desktop: the time gives way to a read action on hover/focus. On touch this is inert; swipe instead. */}
//         {unread && (
//           <button
//             type="button"
//             onClick={markFromButton}
//             aria-label={tr("notifications.markRead", "Mark as read")}
//             title={tr("notifications.markRead", "Mark as read")}
//             className={cn(
//               "pointer-events-none absolute right-2 top-1 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color,transform] duration-150",
//               EASE,
//               "group-[:has(:focus-visible)]:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100",
//               "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/15 [@media(hover:hover)_and_(pointer:fine)]:hover:text-accent active:scale-[0.92] motion-reduce:active:scale-100",
//               "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
//             )}
//           >
//             <Check size={14} strokeWidth={2.25} aria-hidden="true" />
//           </button>
//         )}
//       </div>
//     </li>
//   );
// });

// /* ── Panel ──────────────────────────────────────────────────────────── */

// function Skeleton() {
//   return (
//     <div aria-hidden="true" className="px-1.5 py-1">
//       {[0, 1, 2].map((i) => (
//         <div key={i} className="animate-pulse space-y-2 px-3 py-3 motion-reduce:animate-none">
//           <div className="h-2.5 w-20 rounded-full bg-foreground/[0.07]" />
//           <div className="h-3 w-3/4 rounded-full bg-foreground/[0.07]" />
//           <div className="h-2.5 w-1/2 rounded-full bg-foreground/[0.05]" />
//         </div>
//       ))}
//     </div>
//   );
// }

// function EmptyState({ caughtUp, celebrate, title, body }: { caughtUp: boolean; celebrate: boolean; title: string; body: string }) {
//   const wrapRef = useRef<HTMLDivElement>(null);
//   const checkRef = useRef<SVGPathElement>(null);

//   // the one flourish in the panel: clearing the last unread draws the check in (layout effect: no flash of the finished state)
//   useLayoutEffect(() => {
//     if (!celebrate) return;
//     const wrap = wrapRef.current;
//     const check = checkRef.current;
//     if (!wrap || !check) return;
//     const tl = gsap.timeline();
//     tl.fromTo(wrap, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.out" }).fromTo(
//       check,
//       { strokeDashoffset: 1 },
//       { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" },
//       0.1,
//     );
//     return () => {
//       tl.kill();
//     };
//   }, [celebrate]);

//   return (
//     <div ref={wrapRef} className="px-6 py-9 text-center">
//       {caughtUp && (
//         <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="mx-auto mb-3 text-accent">
//           <circle cx="20" cy="20" r="19" stroke="currentColor" strokeOpacity="0.3" />
//           <path
//             ref={checkRef}
//             d="M12.5 20.5l5 5 10-11"
//             stroke="currentColor"
//             strokeWidth="1.75"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             pathLength={1}
//             strokeDasharray={1}
//             strokeDashoffset={celebrate ? 1 : 0}
//           />
//         </svg>
//       )}
//       <p className="text-sm font-medium text-foreground">{title}</p>
//       <p className="mt-1 text-xs text-muted-foreground">{body}</p>
//     </div>
//   );
// }

// interface PanelProps {
//   open: boolean;
//   instant: boolean;
//   align: "left" | "right";
//   items: BellNotification[];
//   freshIds: ReadonlySet<string>;
//   status: "loading" | "ready" | "error";
//   lang: string;
//   tr: Tr;
//   reducedMotion: boolean;
//   panelId: string;
//   panelRef: RefObject<HTMLDivElement | null>;
//   anchorRef: RefObject<HTMLElement | null>;
//   onSelect: (item: BellNotification) => void;
//   onMarkRead: (id: string) => void;
//   onMarkAllRead: () => void;
//   onRetry: () => void;
// }

// function Panel({
//   open, instant, align, items, freshIds, status, lang, tr, reducedMotion, panelId, panelRef, anchorRef,
//   onSelect, onMarkRead, onMarkAllRead, onRetry,
// }: PanelProps) {
//   const [filter, setFilter] = useState<Filter>("all");
//   const [expandedId, setExpandedId] = useState<string | null>(null);
//   const [exiting, setExiting] = useState<ReadonlySet<string>>(() => new Set());
//   const [sweeping, setSweeping] = useState(false);
//   const [shown, setShown] = useState(PAGE);
//   const [cleared, setCleared] = useState(false);
//   const listRef = useRef<HTMLDivElement>(null);
//   const filterRef = useRef<HTMLDivElement>(null);
//   const firstFilter = useRef(true);
//   const now = useNow(open ? 30_000 : null);

//   const unreadCount = useMemo(() => items.reduce((n, i) => n + (i.read ? 0 : 1), 0), [items]);
//   const prevUnread = useRef(unreadCount);

//   // scale from the bell, not from the panel's corner: measured, so it holds on mobile where the panel spans the width
//   useLayoutEffect(() => {
//     if (!open) return;
//     const panel = panelRef.current;
//     const anchor = anchorRef.current;
//     if (!panel || !anchor) return;
//     const p = panel.getBoundingClientRect();
//     const a = anchor.getBoundingClientRect();
//     panel.style.transformOrigin = `${Math.round(a.left + a.width / 2 - p.left)}px 0px`;
//   }, [open, panelRef, anchorRef]);

//   // put everything back when the panel is put away
//   useEffect(() => {
//     if (open) return;
//     setExpandedId(null);
//     setExiting((prev) => (prev.size ? new Set() : prev));
//     setShown(PAGE);
//     setCleared(false);
//     if (listRef.current) listRef.current.scrollTop = 0;
//   }, [open]);

//   useEffect(() => {
//     if (open && prevUnread.current > 0 && unreadCount === 0) setCleared(true);
//     prevUnread.current = unreadCount;
//   }, [unreadCount, open]);

//   // switching tabs: a quick settle on the list, and start from the top
//   useEffect(() => {
//     setExiting((prev) => (prev.size ? new Set() : prev));
//     if (firstFilter.current) {
//       firstFilter.current = false;
//       return;
//     }
//     const list = listRef.current;
//     if (!list) return;
//     list.scrollTop = 0;
//     if (reducedMotion) return;
//     gsap.fromTo(list, { opacity: 0.35 }, { opacity: 1, duration: 0.16, ease: "power2.out", overwrite: "auto" });
//   }, [filter, reducedMotion]);

//   const rows = useMemo(
//     () => (filter === "unread" ? items.filter((n) => !n.read || exiting.has(n.id) || n.id === expandedId) : items),
//     [items, filter, exiting, expandedId],
//   );
//   const visible = useMemo(() => rows.slice(0, shown), [rows, shown]);
//   const hiddenCount = rows.length - visible.length;

//   const startOfToday = useMemo(() => new Date(now).setHours(0, 0, 0, 0), [now]);
//   const groups = useMemo(() => {
//     const out: { bucket: Bucket; rows: { item: BellNotification; rank: number }[] }[] = [];
//     visible.forEach((item, rank) => {
//       const bucket = bucketOf(item.date, startOfToday);
//       const last = out[out.length - 1];
//       if (last && last.bucket === bucket) last.rows.push({ item, rank });
//       else out.push({ bucket, rows: [{ item, rank }] });
//     });
//     return out;
//   }, [visible, startOfToday]);

//   const focusNeighbour = useCallback((id: string) => {
//     const list = listRef.current;
//     if (!list) return;
//     const entries = Array.from(list.querySelectorAll<HTMLElement>("[data-entry]"));
//     const i = entries.findIndex((el) => el.dataset.id === id);
//     (entries[i + 1] ?? entries[i - 1] ?? list).focus({ preventScroll: true });
//   }, []);

//   const markRow = useCallback(
//     (item: BellNotification, viaKeyboard: boolean) => {
//       if (viaKeyboard) focusNeighbour(item.id); // the row is about to fold: keep keyboard focus alive
//       if (filter === "unread") setExiting((prev) => new Set(prev).add(item.id));
//       onMarkRead(item.id);
//     },
//     [filter, focusNeighbour, onMarkRead],
//   );

//   const select = useCallback(
//     (item: BellNotification) => {
//       if (item.donationId) {
//         onSelect(item);
//         return;
//       }
//       if (!item.body) {
//         if (!item.read) markRow(item, false);
//         return;
//       }
//       // announcements have nowhere to go: tapping one opens it in place, and reading it counts
//       const opening = expandedId !== item.id;
//       setExpandedId(opening ? item.id : null);
//       if (opening && !item.read) onMarkRead(item.id);
//       const folding = opening ? expandedId : item.id; // in Unread, whichever read row just closed folds away
//       if (filter === "unread" && folding) setExiting((prev) => new Set(prev).add(folding));
//     },
//     [expandedId, filter, markRow, onMarkRead, onSelect],
//   );

//   const exited = useCallback(
//     (id: string) =>
//       setExiting((prev) => {
//         if (!prev.has(id)) return prev;
//         const next = new Set(prev);
//         next.delete(id);
//         return next;
//       }),
//     [],
//   );

//   const markAll = () => {
//     const ids = items.filter((n) => !n.read).map((n) => n.id);
//     if (!ids.length) return;
//     setSweeping(true);
//     window.setTimeout(() => setSweeping(false), 800);
//     if (filter === "unread") setExiting((prev) => new Set([...prev, ...ids]));
//     onMarkAllRead();
//   };

//   const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
//     const entries = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-entry]"));
//     if (!entries.length) return;
//     const at = entries.indexOf(document.activeElement as HTMLElement);
//     if (e.key === "ArrowUp" && at <= 0) {
//       if (at === 0) {
//         e.preventDefault();
//         filterRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
//       }
//       return;
//     }
//     const next =
//       e.key === "ArrowDown" ? Math.min(entries.length - 1, at + 1) : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : entries.length - 1;
//     e.preventDefault();
//     entries[next]?.focus();
//   };

//   const groupLabel = (b: Bucket) =>
//     b === "today" ? tr("notifications.group.today", "Today") : b === "yesterday" ? tr("notifications.group.yesterday", "Yesterday") : tr("notifications.group.earlier", "Earlier");

//   const loading = status === "loading" && items.length === 0;
//   const failed = status === "error" && items.length === 0;

//   return (
//     <div
//       ref={panelRef}
//       id={panelId}
//       role="dialog"
//       aria-label={tr("notifications.title", "Notifications")}
//       onKeyDown={onKeyDown}
//       className={cn(
//         "z-[70] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]",
//         "fixed left-2 right-2 top-16 sm:absolute sm:top-full sm:mt-2 sm:w-[25rem] sm:max-w-[calc(100vw-1rem)]",
//         align === "left" ? "sm:left-0 sm:right-auto" : "sm:left-auto sm:right-0",
//         // a popover you open all day: short, strong ease-out, leaves faster than it arrives, and never animates from the keyboard
//         "transition-[opacity,transform,visibility] motion-reduce:transition-[opacity,visibility]",
//         EASE,
//         open ? "visible translate-y-0 scale-100 opacity-100" : "pointer-events-none invisible -translate-y-1 scale-[0.97] opacity-0",
//         instant ? "duration-0" : open ? "duration-[160ms]" : "duration-[110ms]",
//       )}
//     >
//       <div className="border-b border-border px-4 pb-3 pt-3.5">
//         <div className="flex items-center justify-between gap-3">
//           <h2 className="font-display text-[15px] font-semibold tracking-tight text-foreground">{tr("notifications.title", "Notifications")}</h2>
//           <button
//             type="button"
//             onClick={markAll}
//             disabled={unreadCount === 0}
//             className={cn(
//               "-mr-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-accent transition-[background-color,transform,opacity] duration-150",
//               EASE,
//               "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/10 active:scale-[0.97] motion-reduce:active:scale-100",
//               "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 touch-manipulation select-none",
//             )}
//           >
//             <CheckCheck size={14} aria-hidden="true" />
//             {tr("notifications.markAllRead", "Mark all read")}
//           </button>
//         </div>

//         <div
//           ref={filterRef}
//           role="group"
//           aria-label={tr("notifications.filter", "Filter notifications")}
//           className="relative mt-2.5 grid grid-cols-2 rounded-lg bg-foreground/[0.05] p-0.5"
//         >
//           <span
//             aria-hidden="true"
//             className={cn(
//               "pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-md bg-background shadow-sm ring-1 ring-border transition-transform duration-200 motion-reduce:transition-none",
//               EASE,
//               filter === "unread" ? "translate-x-full" : "translate-x-0",
//             )}
//           />
//           {(["all", "unread"] as const).map((f) => (
//             <button
//               key={f}
//               type="button"
//               aria-pressed={filter === f}
//               onClick={() => setFilter(f)}
//               className={cn(
//                 "relative z-[1] flex h-7 items-center justify-center gap-1.5 rounded-md text-xs font-medium outline-none transition-[color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100",
//                 "focus-visible:ring-2 focus-visible:ring-ring",
//                 filter === f ? "text-foreground" : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
//               )}
//             >
//               {f === "all" ? tr("notifications.filter.all", "All") : tr("notifications.filter.unread", "Unread")}
//               {f === "unread" && unreadCount > 0 && <span className="tabular-nums text-accent">{unreadCount}</span>}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Lenis must leave this scroller alone */}
//       <div
//         ref={listRef}
//         tabIndex={-1}
//         data-lenis-prevent
//         aria-busy={loading}
//         className="max-h-[min(28rem,calc(100dvh-10rem))] overflow-y-auto overscroll-contain px-1.5 pb-1.5 outline-none [scrollbar-width:thin]"
//       >
//         {loading ? (
//           <Skeleton />
//         ) : failed ? (
//           <div className="px-6 py-9 text-center">
//             <p className="text-sm font-medium text-foreground">{tr("notifications.error.title", "Couldn't load notifications")}</p>
//             <p className="mt-1 text-xs text-muted-foreground">{tr("notifications.error.body", "Check your connection and try again.")}</p>
//             <button
//               type="button"
//               onClick={onRetry}
//               className={cn(
//                 "mt-3 inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-150",
//                 EASE,
//                 "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.05] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
//               )}
//             >
//               <RotateCw size={13} aria-hidden="true" />
//               {tr("notifications.retry", "Try again")}
//             </button>
//           </div>
//         ) : groups.length === 0 ? (
//           filter === "unread" ? (
//             <EmptyState
//               caughtUp
//               celebrate={cleared && !reducedMotion}
//               title={tr("notifications.empty.unreadTitle", "You're all caught up")}
//               body={tr("notifications.empty.unreadBody", "New activity will show up here.")}
//             />
//           ) : (
//             <EmptyState
//               caughtUp={false}
//               celebrate={false}
//               title={tr("notifications.empty.allTitle", "Nothing here yet")}
//               body={tr("notifications.empty.allBody", "Donation updates and announcements will show up here.")}
//             />
//           )
//         ) : (
//           <>
//             {groups.map((g) => (
//               <section key={g.bucket}>
//                 <h3 className="sticky top-0 z-[1] bg-card px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">{groupLabel(g.bucket)}</h3>
//                 <ul>
//                   {g.rows.map(({ item, rank }) => (
//                     <Entry
//                       key={item.id}
//                       item={item}
//                       now={now}
//                       lang={lang}
//                       expanded={expandedId === item.id}
//                       leaving={filter === "unread" && item.read && exiting.has(item.id)}
//                       fresh={freshIds.has(item.id)}
//                       sweepDelay={sweeping ? Math.min(rank, 8) * 35 : 0}
//                       reducedMotion={reducedMotion}
//                       tr={tr}
//                       onSelect={select}
//                       onMarkRead={markRow}
//                       onExited={exited}
//                     />
//                   ))}
//                 </ul>
//               </section>
//             ))}
//             {hiddenCount > 0 && (
//               <button
//                 type="button"
//                 onClick={() => setShown((s) => s + PAGE)}
//                 className={cn(
//                   "mx-auto my-1.5 block rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-[background-color,color,transform] duration-150",
//                   EASE,
//                   "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.06] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100",
//                   "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation select-none",
//                 )}
//               >
//                 {tr("notifications.showOlder", "Show {{count}} older", { count: hiddenCount })}
//               </button>
//             )}
//             {status === "error" && (
//               <p className="px-3 py-2 text-center text-xs text-muted-foreground">
//                 {tr("notifications.refreshFailed", "Couldn't refresh.")}{" "}
//                 <button
//                   type="button"
//                   onClick={onRetry}
//                   className="rounded font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//                 >
//                   {tr("notifications.retry", "Try again")}
//                 </button>
//               </p>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// /* ── Bulletin ───────────────────────────────────────────────────────── */

// interface BulletinCardProps {
//   notice: Notice;
//   /** bumps every time the panel opens: the bulletin folds into it */
//   closeSignal: number;
//   reducedMotion: boolean;
//   isDesktop: boolean;
//   lang: string;
//   tr: Tr;
//   onGone: () => void;
//   onOpen: (entry: BellNotification) => void;
//   onMore: () => void;
// }

// function BulletinCard({ notice, closeSignal, reducedMotion, isDesktop, lang, tr, onGone, onOpen, onMore }: BulletinCardProps) {
//   const cardRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const railRef = useRef<HTMLDivElement>(null);
//   const timer = useRef<gsap.core.Tween | null>(null);
//   const leaveTween = useRef<gsap.core.Tween | null>(null);
//   const holds = useRef({ pointer: false, focus: false, touch: false });
//   const visible = usePageVisible();
//   const visibleRef = useRef(visible);
//   const first = useRef(true);
//   const bornAt = useRef(closeSignal);
//   const { entry } = notice;
//   const kind = KIND[entry.type];

//   // hover, focus, a finger on it, or a hidden tab all stop the clock; nothing expires unseen
//   const syncTimer = useCallback(() => {
//     const h = holds.current;
//     if (h.pointer || h.focus || h.touch || !visibleRef.current) timer.current?.pause();
//     else timer.current?.resume();
//   }, []);

//   const leave = useCallback(
//     (swiped: boolean) => {
//       if (leaveTween.current) return;
//       timer.current?.kill();
//       const card = cardRef.current;
//       if (!card) {
//         onGone();
//         return;
//       }
//       // exits are faster than entrances; a swipe carries on in the direction it was thrown
//       const to = reducedMotion
//         ? { opacity: 0, duration: 0.12 }
//         : swiped
//           ? isDesktop
//             ? { x: 140, opacity: 0, duration: 0.18 }
//             : { y: -120, opacity: 0, duration: 0.2 }
//           : isDesktop
//             ? { y: -8, opacity: 0, duration: 0.16 }
//             : { yPercent: -110, opacity: 0, duration: 0.2 };
//       leaveTween.current = gsap.to(card, { ...to, ease: "power2.out", onComplete: onGone });
//     },
//     [isDesktop, onGone, reducedMotion],
//   );

//   // enter: drops out of the bell on desktop, slides down from the top edge on a phone
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     if (!card) return;
//     if (reducedMotion) gsap.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "power2.out" });
//     else if (isDesktop) gsap.fromTo(card, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.24, ease: "power3.out" });
//     else gsap.fromTo(card, { opacity: 0, yPercent: -110 }, { opacity: 1, yPercent: 0, duration: 0.3, ease: "power3.out" });
//     return () => {
//       gsap.killTweensOf(card);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   useEffect(() => {
//     visibleRef.current = visible;
//     syncTimer();
//   }, [visible, syncTimer]);

//   // runs for the first arrival and again whenever a newer one replaces it
//   useEffect(() => {
//     const card = cardRef.current;
//     const rail = railRef.current;
//     if (!card || !rail) return;
//     if (!first.current) {
//       if (leaveTween.current) {
//         leaveTween.current.kill();
//         leaveTween.current = null;
//         gsap.to(card, { opacity: 1, x: 0, y: 0, yPercent: 0, duration: 0.18, ease: "power3.out", overwrite: "auto" });
//       }
//       if (!reducedMotion && bodyRef.current) {
//         gsap.fromTo(bodyRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.2, ease: "power3.out", overwrite: "auto" });
//       }
//     }
//     first.current = false;
//     timer.current?.kill();
//     gsap.set(rail, { scaleX: 1 });
//     timer.current = gsap.to(rail, { scaleX: 0, duration: notice.duration / 1000, ease: "none", onComplete: () => leave(false) });
//     syncTimer();
//     return () => {
//       timer.current?.kill();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [notice.id]);

//   useEffect(() => {
//     if (closeSignal !== bornAt.current) leave(false);
//   }, [closeSignal, leave]);

//   useSwipe(cardRef, {
//     axis: isDesktop ? "x" : "y",
//     dir: isDesktop ? 1 : -1,
//     threshold: 56,
//     afterCommit: "hold",
//     onStart: () => {
//       holds.current.touch = true;
//       syncTimer();
//     },
//     onEnd: (committed) => {
//       holds.current.touch = false;
//       if (!committed) syncTimer();
//     },
//     onCommit: () => leave(true),
//   });

//   const label = tr(`notifications.kind.${entry.type}`, kind.fallback);

//   return (
//     <div
//       ref={cardRef}
//       onPointerEnter={(e) => {
//         if (e.pointerType !== "mouse") return;
//         holds.current.pointer = true;
//         syncTimer();
//       }}
//       onPointerLeave={(e) => {
//         if (e.pointerType !== "mouse") return;
//         holds.current.pointer = false;
//         syncTimer();
//       }}
//       onFocus={() => {
//         holds.current.focus = true;
//         syncTimer();
//       }}
//       onBlur={(e) => {
//         if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
//         holds.current.focus = false;
//         syncTimer();
//       }}
//       onKeyDown={(e) => {
//         if (e.key !== "Escape") return;
//         e.stopPropagation();
//         leave(false);
//       }}
//       className={cn("pointer-events-auto relative", isDesktop ? "touch-pan-y" : "touch-pan-x")}
//     >
//       <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_44px_-18px_rgba(0,0,0,0.5)]">
//         <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[2px] bg-accent shadow-[0_0_10px_hsl(var(--accent)/0.7)]" />

//         <div ref={bodyRef} className="flex items-start gap-1 py-2.5 pl-4 pr-2">
//           <button
//             type="button"
//             onClick={() => {
//               leave(false);
//               onOpen(entry);
//             }}
//             className="min-w-0 flex-1 rounded-xl py-0.5 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation"
//           >
//             <span className="flex items-center gap-1.5 text-[11.5px] font-medium leading-none" style={{ color: kind.tint }}>
//               <kind.Icon size={12} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
//               <span className="truncate">{label}</span>
//               <span className="ml-auto shrink-0 pl-2 tabular-nums text-muted-foreground">{formatAgo(entry.date, lang, Date.now())}</span>
//             </span>
//             <span className="mt-1.5 line-clamp-2 text-[13.5px] font-medium leading-snug text-foreground">{entry.title}</span>
//             {entry.body && <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{entry.body}</span>}
//           </button>
//           <button
//             type="button"
//             onClick={() => leave(false)}
//             aria-label={tr("notifications.dismiss", "Dismiss notification")}
//             className={cn(
//               "shrink-0 rounded-full p-1.5 text-muted-foreground transition-[background-color,color,transform] duration-150",
//               EASE,
//               "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.92] motion-reduce:active:scale-100",
//               "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
//             )}
//           >
//             <X size={14} aria-hidden="true" />
//           </button>
//         </div>

//         {notice.extra > 0 && (
//           <button
//             type="button"
//             onClick={() => {
//               leave(false);
//               onMore();
//             }}
//             className="block w-full border-t border-border px-4 py-2 text-left text-xs font-medium text-muted-foreground outline-none transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.04] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring touch-manipulation"
//           >
//             {tr("notifications.more", "{{count}} more", { count: notice.extra })}
//           </button>
//         )}

//         <div className="h-[2px] w-full bg-border">
//           <div ref={railRef} className="h-full origin-left bg-accent/70" />
//         </div>
//       </div>
//     </div>
//   );
// }

// /** the live region stays mounted so assistive tech registers each insertion; the card mounts on demand */
// function Bulletin(props: Omit<BulletinCardProps, "notice" | "isDesktop"> & { notice: Notice | null }) {
//   const isDesktop = useMediaQuery(DESKTOP);
//   const { notice, ...card } = props;
//   if (typeof document === "undefined") return null;
//   return createPortal(
//     <div
//       role="status"
//       aria-live="polite"
//       aria-atomic="true"
//       style={isDesktop && notice?.anchor ? { top: notice.anchor.top, right: notice.anchor.right } : undefined}
//       className="pointer-events-none fixed inset-x-2 top-[max(0.5rem,env(safe-area-inset-top))] z-[80] sm:inset-x-auto sm:right-4 sm:top-[4.25rem] sm:w-[22rem] sm:max-w-[calc(100vw-1rem)]"
//     >
//       {notice && <BulletinCard {...card} notice={notice} isDesktop={isDesktop} />}
//     </div>,
//     document.body,
//   );
// }

// /* ── Notification Bell ──────────────────────────────────────────────── */

// const NotificationBell = forwardRef<NotificationBellHandle, {
//   initialNotifications?: BellNotification[];
//   align?: "left" | "right";
//   onOpenChange?: (open: boolean) => void;
//   className?: string;
//   /** extra classes for the bell button itself, e.g. to match the header's outlined controls */
//   triggerClassName?: string;
//   pollInterval?: number;
// }>(function NotificationBell({
//   initialNotifications, align = "right", onOpenChange, className = "", triggerClassName, pollInterval = 30000,
// }, ref) {
//   const navigate = useNavigate();
//   const { pathname } = useLocation();
//   const reducedMotion = usePrefersReducedMotion();
//   const { t, i18n } = useTranslation();
//   const lang = i18n.language || "en";
//   // keyed strings fall back to the English given here until the locale (am included) has them
//   const tr = useCallback<Tr>(
//     (key, fallback, vars) => (t as unknown as (k: string, o: Record<string, unknown>) => string)(key, { defaultValue: fallback, ...vars }),
//     [t],
//   );

//   const [authed] = useState(() => typeof window !== "undefined" && !!window.localStorage.getItem("token"));
//   const [items, setItems] = useState<BellNotification[]>(() => sortNewest(initialNotifications ?? []));
//   const [open, setOpen] = useState(false);
//   const [instant, setInstant] = useState(false);
//   const [notice, setNotice] = useState<Notice | null>(null);
//   const [closeSignal, setCloseSignal] = useState(0);
//   const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
//   const [status, setStatus] = useState<"loading" | "ready" | "error">(authed ? "loading" : "ready");

//   const wrapRef = useRef<HTMLDivElement>(null);
//   const buttonRef = useRef<HTMLButtonElement>(null);
//   const panelRef = useRef<HTMLDivElement>(null);
//   const iconRef = useRef<HTMLSpanElement>(null);
//   const clapperRef = useRef<SVGPathElement>(null);
//   const haloRef = useRef<HTMLSpanElement>(null);
//   const panelId = useId();

//   // The list lives in a ref as well as in state so arrivals are diffed outside React updater functions
//   // (updaters must stay pure: side effects in them run twice under StrictMode).
//   const store = useRef(items);
//   const seen = useRef<Set<string>>(new Set(items.map((n) => n.id)));
//   const pending = useRef<Set<string>>(new Set());
//   const firstLoad = useRef(true);
//   const refresh = useRef<(() => Promise<void>) | null>(null);
//   const owed = useRef<"loud" | "quiet" | null>(null);
//   const openRef = useRef(open);
//   const keyboardOpen = useRef(false);
//   const lastPath = useRef(pathname);
//   const mounted = useRef(true);
//   const prevOpen = useRef(open);
//   const onOpenChangeRef = useRef(onOpenChange);

//   useLayoutEffect(() => {
//     openRef.current = open;
//     onOpenChangeRef.current = onOpenChange;
//   });

//   useEffect(() => {
//     mounted.current = true;
//     const els = [iconRef.current, clapperRef.current, haloRef.current].filter(Boolean) as Element[];
//     return () => {
//       mounted.current = false;
//       gsap.killTweensOf(els);
//     };
//   }, []);

//   const unreadCount = useMemo(() => items.reduce((n, i) => n + (i.read ? 0 : 1), 0), [items]);

//   const commit = useCallback((next: BellNotification[]) => {
//     store.current = next;
//     setItems(next);
//   }, []);

//   /* open / close ───────────────────────────────────────────────────── */

//   const closePanel = useCallback((viaKeyboard = false) => {
//     setInstant(viaKeyboard);
//     setOpen(false);
//   }, []);

//   const openPanel = useCallback(() => {
//     keyboardOpen.current = false;
//     setInstant(false);
//     setOpen(true);
//   }, []);

//   // one place tells the parent, so it can't fire twice
//   useEffect(() => {
//     if (prevOpen.current === open) return;
//     prevOpen.current = open;
//     onOpenChangeRef.current?.(open);
//     if (open) setCloseSignal((s) => s + 1);
//   }, [open]);

//   // outside press, Escape, or focus moving elsewhere puts the panel away
//   useEffect(() => {
//     if (!open) return;
//     const handlePointer = (e: MouseEvent | TouchEvent) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
//     };
//     const handleKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") {
//         closePanel(true);
//         buttonRef.current?.focus();
//       }
//     };
//     const handleFocusIn = (e: FocusEvent) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
//     };
//     document.addEventListener("mousedown", handlePointer);
//     document.addEventListener("touchstart", handlePointer);
//     document.addEventListener("keydown", handleKey);
//     document.addEventListener("focusin", handleFocusIn);
//     return () => {
//       document.removeEventListener("mousedown", handlePointer);
//       document.removeEventListener("touchstart", handlePointer);
//       document.removeEventListener("keydown", handleKey);
//       document.removeEventListener("focusin", handleFocusIn);
//     };
//   }, [open, closePanel]);

//   // navigating anywhere (a result, the rail, back/forward) puts the panel away
//   useEffect(() => {
//     if (lastPath.current === pathname) return;
//     lastPath.current = pathname;
//     if (open) closePanel();
//   }, [pathname, open, closePanel]);

//   // opened from the keyboard: land on the first entry. Opened with a pointer: leave focus on the bell.
//   useEffect(() => {
//     if (!open || !keyboardOpen.current) return;
//     const panel = panelRef.current;
//     (panel?.querySelector<HTMLElement>("[data-entry]") ?? panel?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus({ preventScroll: true });
//   }, [open]);

//   // detail === 0 means the click came from Enter/Space, not a pointer
//   const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
//     const viaKeyboard = e.detail === 0;
//     keyboardOpen.current = viaKeyboard;
//     setInstant(viaKeyboard);
//     setOpen((prev) => !prev);
//   };

//   /* the bell's own motion: arrival only ────────────────────────────── */

//   const ring = useCallback((strength: "loud" | "quiet") => {
//     if (reducedMotion) return;
//     const icon = iconRef.current;
//     const clapper = clapperRef.current;
//     const halo = haloRef.current;
//     if (!icon) return;
//     const amp = strength === "loud" ? 14 : 7;
//     const dur = strength === "loud" ? 0.7 : 0.5;
//     gsap.killTweensOf([icon, clapper].filter(Boolean) as Element[]);
//     gsap.fromTo(icon, { rotation: -amp }, { rotation: 0, duration: dur, ease: swing, transformOrigin: "50% 14%" });
//     if (clapper) gsap.fromTo(clapper, { x: amp / 10 }, { x: 0, duration: dur, ease: swing });
//     if (strength === "loud" && halo) {
//       gsap.killTweensOf(halo);
//       gsap.fromTo(halo, { scale: 1, opacity: 0.45 }, { scale: 2.2, opacity: 0, duration: 0.9, ease: "power3.out" });
//     }
//   }, [reducedMotion]);

//   // a bell that rang while nobody was looking rings once when they're back
//   useEffect(() => {
//     const onVisible = () => {
//       if (document.hidden || !owed.current) return;
//       const strength = owed.current;
//       owed.current = null;
//       ring(strength);
//     };
//     document.addEventListener("visibilitychange", onVisible);
//     return () => document.removeEventListener("visibilitychange", onVisible);
//   }, [ring]);

//   useEffect(() => {
//     if (!fresh.size) return;
//     const id = window.setTimeout(() => setFresh(new Set()), 1600);
//     return () => window.clearTimeout(id);
//   }, [fresh]);

//   /* arrivals ───────────────────────────────────────────────────────── */

//   const showBulletin = useCallback((entries: BellNotification[], duration: number) => {
//     const rect = buttonRef.current?.getBoundingClientRect();
//     const anchor = rect
//       ? { top: Math.round(rect.bottom + 8), right: Math.max(16, Math.round(document.documentElement.clientWidth - rect.right)) }
//       : null;
//     // several arrivals collapse into the newest, with a count: one bulletin, never a stack
//     setNotice((prev) => ({
//       id: entries[0].id,
//       entry: entries[0],
//       extra: entries.length - 1 + (prev ? prev.extra + 1 : 0),
//       duration,
//       anchor,
//     }));
//   }, []);

//   const announce = useCallback((entries: BellNotification[], duration: number) => {
//     const loud = entries.filter((e) => !QUIET.has(e.type));
//     if (document.hidden) {
//       owed.current = loud.length ? "loud" : (owed.current ?? "quiet");
//       return;
//     }
//     if (openRef.current) {
//       setFresh(new Set(entries.map((e) => e.id))); // they're looking at the list: it updates in place
//       return;
//     }
//     if (loud.length) {
//       showBulletin(loud, duration);
//       ring("loud");
//     } else {
//       ring("quiet");
//     }
//   }, [ring, showBulletin]);

//   const ingest = useCallback((incoming: BellNotification[], mode: "silent" | "announce", duration = 5000) => {
//     if (!mounted.current) return;
//     const byId = new Map(store.current.map((n) => [n.id, n]));
//     const arrivals: BellNotification[] = [];
//     let changed = false;
//     for (const n of incoming) {
//       const have = byId.get(n.id);
//       if (!have) {
//         byId.set(n.id, n);
//         changed = true;
//         if (!seen.current.has(n.id) && !n.read) arrivals.push(n);
//       } else if (n.read && !have.read && !pending.current.has(n.id)) {
//         byId.set(n.id, { ...have, read: true }); // read on another device
//         changed = true;
//       }
//       seen.current.add(n.id);
//     }
//     if (changed) commit(sortNewest([...byId.values()]));
//     if (mode === "announce" && arrivals.length) announce(arrivals.sort(byNewest), duration);
//   }, [announce, commit]);

//   /* reading ────────────────────────────────────────────────────────── */

//   const markRead = useCallback(async (id: string) => {
//     const target = store.current.find((n) => n.id === id);
//     if (!target || target.read) return;
//     commit(store.current.map((n) => (n.id === id ? { ...n, read: true } : n)));
//     if (id.startsWith("n-")) return; // created locally via pushNotification: nothing on the server to update
//     pending.current.add(id);
//     try {
//       await notificationApi.markRead(id);
//     } catch (err) {
//       console.error("Failed to mark notification read:", err);
//       commit(store.current.map((n) => (n.id === id ? { ...n, read: false } : n)));
//     } finally {
//       pending.current.delete(id);
//     }
//   }, [commit]);

//   const markAllRead = useCallback(async () => {
//     const ids = store.current.filter((n) => !n.read).map((n) => n.id);
//     if (!ids.length) return;
//     commit(store.current.map((n) => (n.read ? n : { ...n, read: true })));
//     ids.forEach((id) => pending.current.add(id));
//     try {
//       await notificationApi.markAllRead();
//     } catch (err) {
//       console.error("Failed to mark all read:", err);
//       const undo = new Set(ids);
//       commit(store.current.map((n) => (undo.has(n.id) ? { ...n, read: false } : n)));
//     } finally {
//       ids.forEach((id) => pending.current.delete(id));
//     }
//   }, [commit]);

//   // opening a notification: clear it, and if it points somewhere, go there and put the panel away
//   const handleSelect = useCallback((item: BellNotification) => {
//     void markRead(item.id);
//     if (item.donationId) {
//       navigate(`/dashboard/donations/${item.donationId}`);
//       closePanel();
//     }
//   }, [markRead, navigate, closePanel]);

//   const openFromBulletin = useCallback((entry: BellNotification) => {
//     if (entry.donationId) {
//       void markRead(entry.id);
//       navigate(`/dashboard/donations/${entry.donationId}`);
//     } else {
//       openPanel();
//     }
//   }, [markRead, navigate, openPanel]);

//   const dismissBulletin = useCallback(() => setNotice(null), []);

//   /* imperative handle ──────────────────────────────────────────────── */

//   const pushNotification = useCallback(({ type = "announcement", title, body, toastDuration = 5000, showToast = true }: {
//     type?: NotificationType; title: string; body?: string; toastDuration?: number; showToast?: boolean;
//   }) => {
//     const entry: BellNotification = {
//       id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
//       type: isKind(type) ? type : "announcement",
//       title,
//       body: body || "",
//       date: new Date(),
//       read: false,
//     };
//     seen.current.add(entry.id);
//     commit(sortNewest([entry, ...store.current]));
//     if (!showToast) ring("quiet");
//     else if (openRef.current) setFresh(new Set([entry.id]));
//     else {
//       showBulletin([entry], toastDuration);
//       ring("loud");
//     }
//   }, [commit, ring, showBulletin]);

//   const addNotification = useCallback(({ type = "announcement", title, body }: {
//     type?: NotificationType; title: string; body?: string;
//   }) => {
//     pushNotification({ type, title, body, showToast: false });
//   }, [pushNotification]);

//   useImperativeHandle(ref, () => ({ pushNotification, addNotification }), [pushNotification, addNotification]);

//   /* backend polling ────────────────────────────────────────────────── */

//   const fetchAll = useCallback(async () => {
//     try {
//       const res = await notificationApi.getAll();
//       if (!Array.isArray(res.data)) throw new Error("Unexpected notifications payload");
//       const mapped = (res.data as unknown as ApiNotification[]).map(fromApi);
//       // the first load only lights the bell: the old behaviour toasted every unread item on every page load
//       ingest(mapped, firstLoad.current ? "silent" : "announce");
//       firstLoad.current = false;
//       if (mounted.current) setStatus("ready");
//     } catch (err) {
//       console.error("Failed to fetch notifications:", err);
//       if (mounted.current) setStatus("error");
//     }
//   }, [ingest]);

//   const checkDue = useCallback(async () => {
//     try {
//       const res = await notificationApi.checkDuePromised();
//       const raw = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
//       if (!raw.length) return;
//       ingest(raw.map((n) => ({ ...fromApi(n), type: "promised" as const, read: false })), "announce", 7000);
//     } catch (err) {
//       console.error("Failed to check due promised donations:", err);
//     }
//   }, [ingest]);

//   useEffect(() => {
//     if (!authed) return;
//     let alive = true;
//     let timer = 0;
//     let busy = false;
//     let last = 0;

//     const run = async () => {
//       if (busy) return; // never stack requests on a slow connection
//       busy = true;
//       try {
//         await checkDue(); // due promises first, so they announce themselves before the first list load goes quiet
//         await fetchAll();
//       } finally {
//         busy = false;
//         last = Date.now();
//       }
//     };
//     refresh.current = run;

//     const loop = () => {
//       timer = window.setTimeout(async () => {
//         if (!document.hidden) await run(); // a background tab doesn't poll
//         if (alive) loop();
//       }, pollInterval);
//     };
//     const wake = () => {
//       if (!document.hidden && Date.now() - last > 5000) void run();
//     };

//     void run();
//     loop();
//     document.addEventListener("visibilitychange", wake);
//     window.addEventListener("online", wake);
//     return () => {
//       alive = false;
//       window.clearTimeout(timer);
//       document.removeEventListener("visibilitychange", wake);
//       window.removeEventListener("online", wake);
//     };
//   }, [authed, pollInterval, checkDue, fetchAll]);

//   const retry = useCallback(() => {
//     setStatus((s) => (s === "error" && store.current.length === 0 ? "loading" : s));
//     void refresh.current?.();
//   }, []);

//   return (
//     <>
//       <div ref={wrapRef} className={cn("relative inline-flex items-center justify-center", className)}>
//         <button
//           ref={buttonRef}
//           type="button"
//           aria-haspopup="dialog"
//           aria-expanded={open}
//           aria-controls={panelId}
//           aria-label={
//             unreadCount
//               ? tr("notifications.bellUnread", "Notifications, {{count}} unread", { count: unreadCount })
//               : tr("notifications.title", "Notifications")
//           }
//           onClick={handleClick}
//           className={cn(
//             "group relative flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 transition-[background-color,color,transform] duration-150",
//             EASE,
//             "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100",
//             "aria-expanded:bg-foreground/[0.07] aria-expanded:text-foreground focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring touch-manipulation select-none",
//             triggerClassName,
//           )}
//         >
//           <span ref={iconRef} className="relative flex">
//             <BellGlyph clapperRef={clapperRef} />
//           </span>
//           {/* the same wick, in miniature: lit while anything is unread; the count lives in the panel and the aria-label */}
//           <span
//             ref={haloRef}
//             aria-hidden="true"
//             className="pointer-events-none absolute right-[9px] top-[9px] h-2 w-2 rounded-full border border-accent opacity-0"
//           />
//           <span
//             aria-hidden="true"
//             className={cn(
//               "absolute right-[9px] top-[9px] h-2 w-2 rounded-full bg-accent ring-2 ring-background transition-[transform,opacity] duration-200 motion-reduce:transition-[opacity]",
//               EASE,
//               unreadCount > 0 ? "scale-100 opacity-100 shadow-[0_0_10px_hsl(var(--accent)/0.6)]" : "scale-50 opacity-0",
//             )}
//           />
//         </button>

//         <Panel
//           open={open}
//           instant={instant}
//           align={align}
//           items={items}
//           freshIds={fresh}
//           status={status}
//           lang={lang}
//           tr={tr}
//           reducedMotion={reducedMotion}
//           panelId={panelId}
//           panelRef={panelRef}
//           anchorRef={buttonRef}
//           onSelect={handleSelect}
//           onMarkRead={markRead}
//           onMarkAllRead={markAllRead}
//           onRetry={retry}
//         />
//       </div>

//       <Bulletin
//         notice={notice}
//         closeSignal={closeSignal}
//         reducedMotion={reducedMotion}
//         lang={lang}
//         tr={tr}
//         onGone={dismissBulletin}
//         onOpen={openFromBulletin}
//         onMore={openPanel}
//       />
//     </>
//   );
// });

// export { NotificationBell };
// export default NotificationBell;

/**
 * NotificationBell · "lit wick"
 *
 * One idea: unread is a lit wick. It burns on the left edge of a row, in the bell, and on the
 * bulletin that drops out of it; reading puts it out. Everything else stays quiet: one typeface,
 * sentence case, no icon tiles, and an accent that only ever means "lit".
 *
 * Motion goes where something happened TO you (arrival, reading, clearing) and is withheld from
 * what you do all day (open, close, tabs, hover). Keyboard-initiated open/close doesn't animate.
 * GSAP choreographs arrival and clearing, CSS owns hover/press/state, and the two never share a
 * property. GSAP only tweens numbers, never hsl(var(--x)) colors.
 *
 * Public API is unchanged (same props, same imperative handle); `triggerClassName` is new and optional.
 */
import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  Clock,
  Film,
  HeartHandshake,
  Megaphone,
  RotateCw,
  ShieldCheck,
  X,
  type LucideProps,
} from "lucide-react";
import { notificationApi } from "@/services/api.service";
import { cn } from "@/lib/utils";

type NotificationType = "release" | "approved" | "announcement" | "promised" | "donation" | "received";
type Filter = "all" | "unread";
type Bucket = "today" | "yesterday" | "earlier";
type Tr = (key: string, fallback: string, vars?: Record<string, unknown>) => string;

// (named BellNotification so it can't be confused with the DOM's global `Notification`)
interface BellNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  date: Date;
  read: boolean;
  donationId?: string;
}

/** What the API actually sends (api.service types this as the DOM's Notification[]). */
interface ApiNotification {
  _id: string;
  type: string;
  title: string;
  body?: string;
  donationId?: string;
  read: boolean;
  createdAt: string;
}

/** What the bulletin is showing: the newest arrival, plus how many others landed with it. */
interface Notice {
  id: string;
  entry: BellNotification;
  extra: number;
  duration: number;
  anchor: { top: number; right: number } | null;
}

export interface NotificationBellHandle {
  pushNotification: (opts: { type?: NotificationType; title: string; body?: string; toastDuration?: number }) => void;
  addNotification: (opts: { type?: NotificationType; title: string; body?: string }) => void;
}

/** rows rendered before "Show older" */
const PAGE = 30;
const DESKTOP = "(min-width: 640px)";

/** donations and receipts are frequent: they light the bell, they never interrupt */
const QUIET: ReadonlySet<NotificationType> = new Set<NotificationType>(["donation", "received"]);

const KIND: Record<NotificationType, { Icon: ComponentType<LucideProps>; tint: string; fallback: string }> = {
  release: { Icon: Film, tint: "hsl(var(--warning))", fallback: "Release" },
  approved: { Icon: ShieldCheck, tint: "hsl(var(--success))", fallback: "Approved" },
  announcement: { Icon: Megaphone, tint: "hsl(var(--info))", fallback: "Announcement" },
  promised: { Icon: Clock, tint: "hsl(var(--warning))", fallback: "Promise due" },
  donation: { Icon: HeartHandshake, tint: "hsl(var(--success))", fallback: "Donation" },
  received: { Icon: ShieldCheck, tint: "hsl(var(--success))", fallback: "Received" },
};

const isKind = (v: string): v is NotificationType => Object.prototype.hasOwnProperty.call(KIND, v);

const fromApi = (n: ApiNotification): BellNotification => ({
  id: n._id,
  type: isKind(n.type) ? n.type : "announcement",
  title: n.title,
  body: n.body || "",
  donationId: n.donationId,
  date: new Date(n.createdAt),
  read: n.read,
});

const byNewest = (a: BellNotification, b: BellNotification) => (b.date.getTime() || 0) - (a.date.getTime() || 0);
const sortNewest = (list: BellNotification[]) => [...list].sort(byNewest);

/**
 * One damped swing: the bell's only free-running motion, played once per arrival.
 * Overshoots and settles on exactly 0 (cos hits a zero crossing at p = 1).
 */
const swing = (p: number) => 1 - Math.exp(-3 * p) * Math.cos(p * Math.PI * 4.5);

/* ── Time ───────────────────────────────────────────────────────────── */

const safeISO = (date: Date) => (Number.isNaN(date.getTime()) ? undefined : date.toISOString());

function fmtFull(date: Date, lang: string) {
  try {
    return date.toLocaleString(lang);
  } catch {
    return date.toLocaleString();
  }
}

const rtfCache = new Map<string, Intl.RelativeTimeFormat>();
function rtf(lang: string, style: "long" | "narrow") {
  const key = `${lang}|${style}`;
  let f = rtfCache.get(key);
  if (!f) {
    try {
      f = new Intl.RelativeTimeFormat(lang, { numeric: "auto", style });
    } catch {
      f = new Intl.RelativeTimeFormat("en", { numeric: "auto", style });
    }
    rtfCache.set(key, f);
  }
  return f;
}

const AGO: [Intl.RelativeTimeFormatUnit, number, string][] = [
  ["year", 31536000, "y"],
  ["month", 2592000, "mo"],
  ["day", 86400, "d"],
  ["hour", 3600, "h"],
  ["minute", 60, "m"],
];

/** "now", "5m", "2h", "3d" in English; the browser's own narrow relative format for every other language (am included) */
function formatAgo(date: Date, lang: string, nowMs: number) {
  const seconds = Math.floor((nowMs - date.getTime()) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (seconds >= 45) {
    for (const [unit, size, short] of AGO) {
      const n = Math.floor(seconds / size);
      if (n >= 1) return /^en(-|$)/i.test(lang) ? `${n}${short}` : rtf(lang, "narrow").format(-n, unit);
    }
  }
  return rtf(lang, "long").format(0, "second");
}

function bucketOf(date: Date, startOfToday: number): Bucket {
  const t = date.getTime();
  if (Number.isNaN(t) || t < startOfToday - 86_400_000) return "earlier";
  return t >= startOfToday ? "today" : "yesterday";
}

/* ── Hooks ──────────────────────────────────────────────────────────── */

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

function usePageVisible() {
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return visible;
}

/** a clock that only ticks while `intervalMs` is set, so a closed panel costs nothing */
function useNow(intervalMs: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!intervalMs) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

interface SwipeOptions {
  axis: "x" | "y";
  /** +1 = right / down, -1 = left / up: the direction that commits */
  dir: 1 | -1;
  /** px of travel that commits */
  threshold: number;
  disabled?: boolean;
  /** "return" springs back after a commit; "hold" leaves the element for the caller to animate away */
  afterCommit: "return" | "hold";
  onStart?: () => void;
  onProgress?: (progress: number) => void;
  onEnd?: (committed: boolean) => void;
  onCommit: () => void;
}

/**
 * Touch/pen swipe with the details that make it feel native: direction lock (vertical scroll is
 * never stolen), pointer capture, one finger only, friction against and past the commit point,
 * velocity-based commit (a quick flick is enough), and a drag never doubles as a tap.
 * Mouse is deliberately excluded: desktop has the hover action.
 */
function useSwipe(ref: RefObject<HTMLElement | null>, options: SwipeOptions) {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let pointerId = -1;
    let mode: "idle" | "pending" | "drag" = "idle";
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let travel = 0;

    const rest = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.3, ease: "expo.out", overwrite: "auto", clearProps: "transform" });
    };

    const onDown = (e: PointerEvent) => {
      if (latest.current.disabled || mode !== "idle" || !e.isPrimary || e.pointerType === "mouse") return;
      pointerId = e.pointerId;
      mode = "pending";
      x0 = e.clientX;
      y0 = e.clientY;
      t0 = e.timeStamp;
      travel = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (mode === "idle" || e.pointerId !== pointerId) return;
      const o = latest.current;
      const main = o.axis === "x" ? e.clientX - x0 : e.clientY - y0;
      const cross = o.axis === "x" ? e.clientY - y0 : e.clientX - x0;
      if (mode === "pending") {
        if (Math.abs(cross) > 10 && Math.abs(cross) > Math.abs(main)) {
          mode = "idle"; // that's a scroll, not ours
          return;
        }
        if (Math.abs(main) < 8 || Math.abs(main) < Math.abs(cross) * 1.2) return;
        mode = "drag";
        try {
          el.setPointerCapture(pointerId);
        } catch {
          /* pointer already gone */
        }
        o.onStart?.();
      }
      travel = main;
      const t = main * o.dir; // positive = toward the commit direction
      const shown = t < 0 ? t * 0.12 : t <= o.threshold ? t : o.threshold + (t - o.threshold) * 0.2;
      gsap.set(el, { [o.axis]: shown * o.dir });
      o.onProgress?.(Math.min(1, Math.max(0, t) / o.threshold));
    };

    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (e.pointerId !== pointerId) return;
      const o = latest.current;
      const wasDragging = mode === "drag";
      mode = "idle";
      if (!wasDragging) return;
      try {
        el.releasePointerCapture(pointerId);
      } catch {
        /* already released */
      }
      const t = travel * o.dir;
      const velocity = Math.abs(travel) / Math.max(1, e.timeStamp - t0); // px/ms
      const commit = !cancelled && (t >= o.threshold || (t > 24 && velocity > 0.11));
      const swallow = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      el.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => el.removeEventListener("click", swallow, true), 0);
      o.onEnd?.(commit);
      if (commit) {
        o.onCommit();
        if (o.afterCommit === "return") rest();
      } else {
        rest();
      }
    };

    const onUp = (e: PointerEvent) => finish(e, false);
    const onCancel = (e: PointerEvent) => finish(e, true);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      gsap.killTweensOf(el);
    };
  }, [ref]);
}

/* ── Bell glyph ─────────────────────────────────────────────────────── */

/** lucide's bell geometry, split so the clapper can lag the body when it rings */
function BellGlyph({ clapperRef }: { clapperRef: Ref<SVGPathElement> }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path ref={clapperRef} d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

/* ── Entry ──────────────────────────────────────────────────────────── */

interface EntryProps {
  item: BellNotification;
  now: number;
  lang: string;
  expanded: boolean;
  /** folding away (Unread view, just read) */
  leaving: boolean;
  /** arrived while the panel was open */
  fresh: boolean;
  /** cascade offset in ms while "Mark all read" sweeps */
  sweepDelay: number;
  reducedMotion: boolean;
  tr: Tr;
  onSelect: (item: BellNotification) => void;
  onMarkRead: (item: BellNotification, viaKeyboard: boolean) => void;
  onExited: (id: string) => void;
}

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

const Entry = memo(function Entry({
  item, now, lang, expanded, leaving, fresh, sweepDelay, reducedMotion, tr, onSelect, onMarkRead, onExited,
}: EntryProps) {
  const kind = KIND[item.type];
  const unread = !item.read;
  const expandable = !item.donationId && !!item.body;
  const liRef = useRef<HTMLLIElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLSpanElement>(null);

  // touch: swipe left to read. The hint underneath is driven imperatively: no React state per pointermove.
  useSwipe(faceRef, {
    axis: "x",
    dir: -1,
    threshold: 76,
    disabled: !unread || leaving,
    afterCommit: "return",
    onProgress: (p) => {
      const hint = hintRef.current;
      if (!hint) return;
      hint.style.transition = "none";
      hint.style.opacity = String(p);
    },
    onEnd: () => {
      const hint = hintRef.current;
      if (!hint) return;
      hint.style.transition = "opacity 220ms cubic-bezier(0.23,1,0.32,1)";
      hint.style.opacity = "0";
    },
    onCommit: () => onMarkRead(item, false),
  });

  // Unread view: once read, the row folds away instead of snapping out and shifting the list
  useEffect(() => {
    if (!leaving) return;
    const li = liRef.current;
    if (!li) return;
    if (reducedMotion) {
      onExited(item.id);
      return;
    }
    const tween = gsap.to(li, {
      height: 0,
      opacity: 0,
      duration: 0.2,
      delay: 0.12 + sweepDelay / 1000,
      ease: "power2.out",
      onComplete: () => onExited(item.id),
    });
    return () => {
      tween.kill();
      gsap.set(li, { clearProps: "height,opacity" });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  // arrived while you were looking: settle in, and leave a wash that fades (opacity only, the colour is static CSS)
  useEffect(() => {
    if (!fresh || reducedMotion) return;
    const face = faceRef.current;
    const wash = washRef.current;
    if (!face || !wash) return;
    const tl = gsap.timeline();
    tl.fromTo(face, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.out", clearProps: "opacity,transform" }, 0).fromTo(
      wash,
      { opacity: 1 },
      { opacity: 0, duration: 1.1, ease: "power2.out" },
      0,
    );
    return () => {
      tl.kill();
    };
  }, [fresh, reducedMotion]);

  const label = tr(`notifications.kind.${item.type}`, kind.fallback);
  const markFromButton = (e: ReactMouseEvent<HTMLButtonElement>) => onMarkRead(item, e.detail === 0);

  return (
    <li ref={liRef} data-leaving={leaving ? "true" : undefined} className="relative data-[leaving=true]:pointer-events-none data-[leaving=true]:overflow-hidden">
      <div
        ref={hintRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-end gap-1.5 rounded-xl bg-accent/15 pr-5 text-xs font-medium text-accent opacity-0"
      >
        <Check size={14} strokeWidth={2.25} />
        {tr("notifications.markRead", "Mark as read")}
      </div>

      <div ref={faceRef} className="group relative touch-pan-y rounded-xl bg-card">
        <span aria-hidden="true" ref={washRef} className="pointer-events-none absolute inset-0 rounded-xl bg-accent/[0.12] opacity-0" />

        {/* the wick: lit while unread, out once read */}
        <span
          aria-hidden="true"
          style={sweepDelay ? { transitionDelay: `${sweepDelay}ms` } : undefined}
          className={cn(
            "pointer-events-none absolute bottom-3 left-1 top-3 w-[2px] origin-center rounded-full bg-accent transition-[transform,opacity] duration-200 motion-reduce:transition-[opacity]",
            EASE,
            unread ? "scale-y-100 opacity-100 shadow-[0_0_10px_hsl(var(--accent)/0.7)]" : "scale-y-50 opacity-0",
          )}
        />

        <button
          type="button"
          data-entry=""
          data-id={item.id}
          aria-expanded={expandable ? expanded : undefined}
          onClick={() => onSelect(item)}
          className={cn(
            "block w-full scroll-mt-8 rounded-xl py-2.5 pl-4 pr-3 text-left outline-none transition-[background-color,transform] duration-150",
            EASE,
            "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.04] active:scale-[0.985] active:bg-foreground/[0.06] motion-reduce:active:scale-100",
            "focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring touch-manipulation [@media(pointer:coarse)]:select-none",
          )}
        >
          <span className="flex items-center gap-1.5 text-[11.5px] font-medium leading-none" style={{ color: kind.tint }}>
            <kind.Icon size={12} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
            <span className={cn("truncate transition-opacity duration-200", !unread && "opacity-70")}>{label}</span>
            <time
              dateTime={safeISO(item.date)}
              title={fmtFull(item.date, lang)}
              className={cn(
                "ml-auto shrink-0 pl-2 tabular-nums text-muted-foreground transition-opacity duration-150",
                unread && "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-0 group-[:has(:focus-visible)]:opacity-0",
              )}
            >
              {formatAgo(item.date, lang, now)}
            </time>
          </span>

          <span className="mt-1.5 flex items-start gap-2">
            <span
              className={cn(
                "line-clamp-2 min-w-0 flex-1 text-[13.5px] font-medium leading-snug transition-colors duration-200",
                unread ? "text-foreground" : "text-foreground/60",
              )}
            >
              {unread && <span className="sr-only">{tr("notifications.unread", "Unread")}. </span>}
              {item.title}
            </span>
            {item.donationId && (
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className={cn(
                  "mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-[:has(:focus-visible)]:opacity-100",
                  "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100",
                )}
              />
            )}
          </span>

          {item.body && (
            <span className={cn("mt-0.5 text-[12.5px] leading-snug text-muted-foreground", expanded ? "block" : "line-clamp-2")}>
              {item.body}
            </span>
          )}
        </button>

        {/* desktop: the time gives way to a read action on hover/focus. On touch this is inert; swipe instead. */}
        {unread && (
          <button
            type="button"
            onClick={markFromButton}
            aria-label={tr("notifications.markRead", "Mark as read")}
            title={tr("notifications.markRead", "Mark as read")}
            className={cn(
              "pointer-events-none absolute right-2 top-1 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color,transform] duration-150",
              EASE,
              "group-[:has(:focus-visible)]:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100",
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/15 [@media(hover:hover)_and_(pointer:fine)]:hover:text-accent active:scale-[0.92] motion-reduce:active:scale-100",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
            )}
          >
            <Check size={14} strokeWidth={2.25} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
});

/* ── Panel ──────────────────────────────────────────────────────────── */

function Skeleton() {
  return (
    <div aria-hidden="true" className="px-1.5 py-1">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse space-y-2 px-3 py-3 motion-reduce:animate-none">
          <div className="h-2.5 w-20 rounded-full bg-foreground/[0.07]" />
          <div className="h-3 w-3/4 rounded-full bg-foreground/[0.07]" />
          <div className="h-2.5 w-1/2 rounded-full bg-foreground/[0.05]" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ caughtUp, celebrate, title, body }: { caughtUp: boolean; celebrate: boolean; title: string; body: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<SVGPathElement>(null);

  // the one flourish in the panel: clearing the last unread draws the check in (layout effect: no flash of the finished state)
  useLayoutEffect(() => {
    if (!celebrate) return;
    const wrap = wrapRef.current;
    const check = checkRef.current;
    if (!wrap || !check) return;
    const tl = gsap.timeline();
    tl.fromTo(wrap, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22, ease: "power3.out" }).fromTo(
      check,
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" },
      0.1,
    );
    return () => {
      tl.kill();
    };
  }, [celebrate]);

  return (
    <div ref={wrapRef} className="px-6 py-9 text-center">
      {caughtUp && (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="mx-auto mb-3 text-accent">
          <circle cx="20" cy="20" r="19" stroke="currentColor" strokeOpacity="0.3" />
          <path
            ref={checkRef}
            d="M12.5 20.5l5 5 10-11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={celebrate ? 1 : 0}
          />
        </svg>
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{body}</p>
    </div>
  );
}

interface PanelProps {
  open: boolean;
  instant: boolean;
  align: "left" | "right";
  items: BellNotification[];
  freshIds: ReadonlySet<string>;
  status: "loading" | "ready" | "error";
  lang: string;
  tr: Tr;
  reducedMotion: boolean;
  panelId: string;
  panelRef: RefObject<HTMLDivElement | null>;
  anchorRef: RefObject<HTMLElement | null>;
  onSelect: (item: BellNotification) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onRetry: () => void;
}

function Panel({
  open, instant, align, items, freshIds, status, lang, tr, reducedMotion, panelId, panelRef, anchorRef,
  onSelect, onMarkRead, onMarkAllRead, onRetry,
}: PanelProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [exiting, setExiting] = useState<ReadonlySet<string>>(() => new Set());
  const [sweeping, setSweeping] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [cleared, setCleared] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const firstFilter = useRef(true);
  const now = useNow(open ? 30_000 : null);

  const unreadCount = useMemo(() => items.reduce((n, i) => n + (i.read ? 0 : 1), 0), [items]);
  const prevUnread = useRef(unreadCount);

  // scale from the bell, not from the panel's corner: measured, so it holds on mobile where the panel spans the width
  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel || !anchor) return;
    const p = panel.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    panel.style.transformOrigin = `${Math.round(a.left + a.width / 2 - p.left)}px 0px`;
  }, [open, panelRef, anchorRef]);

  // put everything back when the panel is put away
  useEffect(() => {
    if (open) return;
    setExpandedId(null);
    setExiting((prev) => (prev.size ? new Set() : prev));
    setShown(PAGE);
    setCleared(false);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [open]);

  useEffect(() => {
    if (open && prevUnread.current > 0 && unreadCount === 0) setCleared(true);
    prevUnread.current = unreadCount;
  }, [unreadCount, open]);

  // switching tabs: a quick settle on the list, and start from the top
  useEffect(() => {
    setExiting((prev) => (prev.size ? new Set() : prev));
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    const list = listRef.current;
    if (!list) return;
    list.scrollTop = 0;
    if (reducedMotion) return;
    gsap.fromTo(list, { opacity: 0.35 }, { opacity: 1, duration: 0.16, ease: "power2.out", overwrite: "auto" });
  }, [filter, reducedMotion]);

  const rows = useMemo(
    () => (filter === "unread" ? items.filter((n) => !n.read || exiting.has(n.id) || n.id === expandedId) : items),
    [items, filter, exiting, expandedId],
  );
  const visible = useMemo(() => rows.slice(0, shown), [rows, shown]);
  const hiddenCount = rows.length - visible.length;

  const startOfToday = useMemo(() => new Date(now).setHours(0, 0, 0, 0), [now]);
  const groups = useMemo(() => {
    const out: { bucket: Bucket; rows: { item: BellNotification; rank: number }[] }[] = [];
    visible.forEach((item, rank) => {
      const bucket = bucketOf(item.date, startOfToday);
      const last = out[out.length - 1];
      if (last && last.bucket === bucket) last.rows.push({ item, rank });
      else out.push({ bucket, rows: [{ item, rank }] });
    });
    return out;
  }, [visible, startOfToday]);

  const focusNeighbour = useCallback((id: string) => {
    const list = listRef.current;
    if (!list) return;
    const entries = Array.from(list.querySelectorAll<HTMLElement>("[data-entry]"));
    const i = entries.findIndex((el) => el.dataset.id === id);
    (entries[i + 1] ?? entries[i - 1] ?? list).focus({ preventScroll: true });
  }, []);

  const markRow = useCallback(
    (item: BellNotification, viaKeyboard: boolean) => {
      if (viaKeyboard) focusNeighbour(item.id); // the row is about to fold: keep keyboard focus alive
      if (filter === "unread") setExiting((prev) => new Set(prev).add(item.id));
      onMarkRead(item.id);
    },
    [filter, focusNeighbour, onMarkRead],
  );

  const select = useCallback(
    (item: BellNotification) => {
      if (item.donationId) {
        onSelect(item);
        return;
      }
      if (!item.body) {
        if (!item.read) markRow(item, false);
        return;
      }
      // announcements have nowhere to go: tapping one opens it in place, and reading it counts
      const opening = expandedId !== item.id;
      setExpandedId(opening ? item.id : null);
      if (opening && !item.read) onMarkRead(item.id);
      const folding = opening ? expandedId : item.id; // in Unread, whichever read row just closed folds away
      if (filter === "unread" && folding) setExiting((prev) => new Set(prev).add(folding));
    },
    [expandedId, filter, markRow, onMarkRead, onSelect],
  );

  const exited = useCallback(
    (id: string) =>
      setExiting((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      }),
    [],
  );

  const markAll = () => {
    const ids = items.filter((n) => !n.read).map((n) => n.id);
    if (!ids.length) return;
    setSweeping(true);
    window.setTimeout(() => setSweeping(false), 800);
    if (filter === "unread") setExiting((prev) => new Set([...prev, ...ids]));
    onMarkAllRead();
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    const entries = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-entry]"));
    if (!entries.length) return;
    const at = entries.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowUp" && at <= 0) {
      if (at === 0) {
        e.preventDefault();
        filterRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
      }
      return;
    }
    const next =
      e.key === "ArrowDown" ? Math.min(entries.length - 1, at + 1) : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : entries.length - 1;
    e.preventDefault();
    entries[next]?.focus();
  };

  const groupLabel = (b: Bucket) =>
    b === "today" ? tr("notifications.group.today", "Today") : b === "yesterday" ? tr("notifications.group.yesterday", "Yesterday") : tr("notifications.group.earlier", "Earlier");

  const loading = status === "loading" && items.length === 0;
  const failed = status === "error" && items.length === 0;

  return (
    <div
      ref={panelRef}
      id={panelId}
      role="dialog"
      aria-label={tr("notifications.title", "Notifications")}
      onKeyDown={onKeyDown}
      className={cn(
        "z-[70] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]",
        "fixed left-2 right-2 top-16 sm:absolute sm:top-full sm:mt-2 sm:w-[25rem] sm:max-w-[calc(100vw-1rem)]",
        align === "left" ? "sm:left-0 sm:right-auto" : "sm:left-auto sm:right-0",
        // a popover you open all day: short, strong ease-out, leaves faster than it arrives, and never animates from the keyboard
        "transition-[opacity,transform,visibility] motion-reduce:transition-[opacity,visibility]",
        EASE,
        open ? "visible translate-y-0 scale-100 opacity-100" : "pointer-events-none invisible -translate-y-1 scale-[0.97] opacity-0",
        instant ? "duration-0" : open ? "duration-[160ms]" : "duration-[110ms]",
      )}
    >
      <div className="border-b border-border px-4 pb-3 pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[15px] font-semibold tracking-tight text-foreground">{tr("notifications.title", "Notifications")}</h2>
          <button
            type="button"
            onClick={markAll}
            disabled={unreadCount === 0}
            className={cn(
              "-mr-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-accent transition-[background-color,transform,opacity] duration-150",
              EASE,
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent/10 active:scale-[0.97] motion-reduce:active:scale-100",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 touch-manipulation select-none",
            )}
          >
            <CheckCheck size={14} aria-hidden="true" />
            {tr("notifications.markAllRead", "Mark all read")}
          </button>
        </div>

        <div
          ref={filterRef}
          role="group"
          aria-label={tr("notifications.filter", "Filter notifications")}
          className="relative mt-2.5 grid grid-cols-2 rounded-lg bg-foreground/[0.05] p-0.5"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-md bg-background shadow-sm ring-1 ring-border transition-transform duration-200 motion-reduce:transition-none",
              EASE,
              filter === "unread" ? "translate-x-full" : "translate-x-0",
            )}
          />
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "relative z-[1] flex h-7 items-center justify-center gap-1.5 rounded-md text-xs font-medium outline-none transition-[color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100",
                "focus-visible:ring-2 focus-visible:ring-ring",
                filter === f ? "text-foreground" : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
              )}
            >
              {f === "all" ? tr("notifications.filter.all", "All") : tr("notifications.filter.unread", "Unread")}
              {f === "unread" && unreadCount > 0 && <span className="tabular-nums text-accent">{unreadCount}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Lenis must leave this scroller alone */}
      <div
        ref={listRef}
        tabIndex={-1}
        data-lenis-prevent
        aria-busy={loading}
        className="max-h-[min(28rem,calc(100dvh-10rem))] overflow-y-auto overscroll-contain px-1.5 pb-1.5 outline-none [scrollbar-width:thin]"
      >
        {loading ? (
          <Skeleton />
        ) : failed ? (
          <div className="px-6 py-9 text-center">
            <p className="text-sm font-medium text-foreground">{tr("notifications.error.title", "Couldn't load notifications")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{tr("notifications.error.body", "Check your connection and try again.")}</p>
            <button
              type="button"
              onClick={onRetry}
              className={cn(
                "mt-3 inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-150",
                EASE,
                "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.05] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
              )}
            >
              <RotateCw size={13} aria-hidden="true" />
              {tr("notifications.retry", "Try again")}
            </button>
          </div>
        ) : groups.length === 0 ? (
          filter === "unread" ? (
            <EmptyState
              caughtUp
              celebrate={cleared && !reducedMotion}
              title={tr("notifications.empty.unreadTitle", "You're all caught up")}
              body={tr("notifications.empty.unreadBody", "New activity will show up here.")}
            />
          ) : (
            <EmptyState
              caughtUp={false}
              celebrate={false}
              title={tr("notifications.empty.allTitle", "Nothing here yet")}
              body={tr("notifications.empty.allBody", "Donation updates and announcements will show up here.")}
            />
          )
        ) : (
          <>
            {groups.map((g) => (
              <section key={g.bucket}>
                <h3 className="sticky top-0 z-[1] bg-card px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">{groupLabel(g.bucket)}</h3>
                <ul>
                  {g.rows.map(({ item, rank }) => (
                    <Entry
                      key={item.id}
                      item={item}
                      now={now}
                      lang={lang}
                      expanded={expandedId === item.id}
                      leaving={filter === "unread" && item.read && exiting.has(item.id)}
                      fresh={freshIds.has(item.id)}
                      sweepDelay={sweeping ? Math.min(rank, 8) * 35 : 0}
                      reducedMotion={reducedMotion}
                      tr={tr}
                      onSelect={select}
                      onMarkRead={markRow}
                      onExited={exited}
                    />
                  ))}
                </ul>
              </section>
            ))}
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={() => setShown((s) => s + PAGE)}
                className={cn(
                  "mx-auto my-1.5 block rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-[background-color,color,transform] duration-150",
                  EASE,
                  "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.06] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation select-none",
                )}
              >
                {tr("notifications.showOlder", "Show {{count}} older", { count: hiddenCount })}
              </button>
            )}
            {status === "error" && (
              <p className="px-3 py-2 text-center text-xs text-muted-foreground">
                {tr("notifications.refreshFailed", "Couldn't refresh.")}{" "}
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {tr("notifications.retry", "Try again")}
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ── Bulletin ───────────────────────────────────────────────────────── */

interface BulletinCardProps {
  notice: Notice;
  /** bumps every time the panel opens: the bulletin folds into it */
  closeSignal: number;
  reducedMotion: boolean;
  isDesktop: boolean;
  lang: string;
  tr: Tr;
  onGone: () => void;
  onOpen: (entry: BellNotification) => void;
  onMore: () => void;
}

function BulletinCard({ notice, closeSignal, reducedMotion, isDesktop, lang, tr, onGone, onOpen, onMore }: BulletinCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const leaveTween = useRef<gsap.core.Tween | null>(null);
  const holds = useRef({ pointer: false, focus: false, touch: false });
  const visible = usePageVisible();
  const visibleRef = useRef(visible);
  const first = useRef(true);
  const bornAt = useRef(closeSignal);
  const { entry } = notice;
  const kind = KIND[entry.type];

  // hover, focus, a finger on it, or a hidden tab all stop the clock; nothing expires unseen
  const syncTimer = useCallback(() => {
    const h = holds.current;
    if (h.pointer || h.focus || h.touch || !visibleRef.current) timer.current?.pause();
    else timer.current?.resume();
  }, []);

  const leave = useCallback(
    (swiped: boolean) => {
      if (leaveTween.current) return;
      timer.current?.kill();
      const card = cardRef.current;
      if (!card) {
        onGone();
        return;
      }
      // exits are faster than entrances; a swipe carries on in the direction it was thrown
      const to = reducedMotion
        ? { opacity: 0, duration: 0.12 }
        : swiped
          ? isDesktop
            ? { x: 140, opacity: 0, duration: 0.18 }
            : { y: -120, opacity: 0, duration: 0.2 }
          : isDesktop
            ? { y: -8, opacity: 0, duration: 0.16 }
            : { yPercent: -110, opacity: 0, duration: 0.2 };
      leaveTween.current = gsap.to(card, { ...to, ease: "power2.out", onComplete: onGone });
    },
    [isDesktop, onGone, reducedMotion],
  );

  // enter: drops out of the bell on desktop, slides down from the top edge on a phone
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (reducedMotion) gsap.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "power2.out" });
    else if (isDesktop) gsap.fromTo(card, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.24, ease: "power3.out" });
    else gsap.fromTo(card, { opacity: 0, yPercent: -110 }, { opacity: 1, yPercent: 0, duration: 0.3, ease: "power3.out" });
    return () => {
      gsap.killTweensOf(card);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    visibleRef.current = visible;
    syncTimer();
  }, [visible, syncTimer]);

  // runs for the first arrival and again whenever a newer one replaces it
  useEffect(() => {
    const card = cardRef.current;
    const rail = railRef.current;
    if (!card || !rail) return;
    if (!first.current) {
      if (leaveTween.current) {
        leaveTween.current.kill();
        leaveTween.current = null;
        gsap.to(card, { opacity: 1, x: 0, y: 0, yPercent: 0, duration: 0.18, ease: "power3.out", overwrite: "auto" });
      }
      if (!reducedMotion && bodyRef.current) {
        gsap.fromTo(bodyRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.2, ease: "power3.out", overwrite: "auto" });
      }
    }
    first.current = false;
    timer.current?.kill();
    gsap.set(rail, { scaleX: 1 });
    timer.current = gsap.to(rail, { scaleX: 0, duration: notice.duration / 1000, ease: "none", onComplete: () => leave(false) });
    syncTimer();
    return () => {
      timer.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notice.id]);

  useEffect(() => {
    if (closeSignal !== bornAt.current) leave(false);
  }, [closeSignal, leave]);

  useSwipe(cardRef, {
    axis: isDesktop ? "x" : "y",
    dir: isDesktop ? 1 : -1,
    threshold: 56,
    afterCommit: "hold",
    onStart: () => {
      holds.current.touch = true;
      syncTimer();
    },
    onEnd: (committed) => {
      holds.current.touch = false;
      if (!committed) syncTimer();
    },
    onCommit: () => leave(true),
  });

  const label = tr(`notifications.kind.${entry.type}`, kind.fallback);

  return (
    <div
      ref={cardRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        holds.current.pointer = true;
        syncTimer();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        holds.current.pointer = false;
        syncTimer();
      }}
      onFocus={() => {
        holds.current.focus = true;
        syncTimer();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        holds.current.focus = false;
        syncTimer();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        leave(false);
      }}
      className={cn("pointer-events-auto relative", isDesktop ? "touch-pan-y" : "touch-pan-x")}
    >
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_44px_-18px_rgba(0,0,0,0.5)]">
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[2px] bg-accent shadow-[0_0_10px_hsl(var(--accent)/0.7)]" />

        <div ref={bodyRef} className="flex items-start gap-1 py-2.5 pl-4 pr-2">
          <button
            type="button"
            onClick={() => {
              leave(false);
              onOpen(entry);
            }}
            className="min-w-0 flex-1 rounded-xl py-0.5 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation"
          >
            <span className="flex items-center gap-1.5 text-[11.5px] font-medium leading-none" style={{ color: kind.tint }}>
              <kind.Icon size={12} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{label}</span>
              <span className="ml-auto shrink-0 pl-2 tabular-nums text-muted-foreground">{formatAgo(entry.date, lang, Date.now())}</span>
            </span>
            <span className="mt-1.5 line-clamp-2 text-[13.5px] font-medium leading-snug text-foreground">{entry.title}</span>
            {entry.body && <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{entry.body}</span>}
          </button>
          <button
            type="button"
            onClick={() => leave(false)}
            aria-label={tr("notifications.dismiss", "Dismiss notification")}
            className={cn(
              "shrink-0 rounded-full p-1.5 text-muted-foreground transition-[background-color,color,transform] duration-150",
              EASE,
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.92] motion-reduce:active:scale-100",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation",
            )}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        {notice.extra > 0 && (
          <button
            type="button"
            onClick={() => {
              leave(false);
              onMore();
            }}
            className="block w-full border-t border-border px-4 py-2 text-left text-xs font-medium text-muted-foreground outline-none transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.04] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring touch-manipulation"
          >
            {tr("notifications.more", "{{count}} more", { count: notice.extra })}
          </button>
        )}

        <div className="h-[2px] w-full bg-border">
          <div ref={railRef} className="h-full origin-left bg-accent/70" />
        </div>
      </div>
    </div>
  );
}

/** the live region stays mounted so assistive tech registers each insertion; the card mounts on demand */
function Bulletin(props: Omit<BulletinCardProps, "notice" | "isDesktop"> & { notice: Notice | null }) {
  const isDesktop = useMediaQuery(DESKTOP);
  const { notice, ...card } = props;
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      style={isDesktop && notice?.anchor ? { top: notice.anchor.top, right: notice.anchor.right } : undefined}
      className="pointer-events-none fixed inset-x-2 top-[max(0.5rem,env(safe-area-inset-top))] z-[80] sm:inset-x-auto sm:right-4 sm:top-[4.25rem] sm:w-[22rem] sm:max-w-[calc(100vw-1rem)]"
    >
      {notice && <BulletinCard {...card} notice={notice} isDesktop={isDesktop} />}
    </div>,
    document.body,
  );
}

/* ── Notification Bell ──────────────────────────────────────────────── */

const NotificationBell = forwardRef<NotificationBellHandle, {
  initialNotifications?: BellNotification[];
  align?: "left" | "right";
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** extra classes for the bell button itself, e.g. to match the header's outlined controls */
  triggerClassName?: string;
  pollInterval?: number;
}>(function NotificationBell({
  initialNotifications, align = "right", onOpenChange, className = "", triggerClassName, pollInterval = 30000,
}, ref) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reducedMotion = usePrefersReducedMotion();
  const { t, i18n } = useTranslation();
  const lang = i18n.language || "en";
  // keyed strings fall back to the English given here until the locale (am included) has them
  const tr = useCallback<Tr>(
    (key, fallback, vars) => (t as unknown as (k: string, o: Record<string, unknown>) => string)(key, { defaultValue: fallback, ...vars }),
    [t],
  );

  const [authed] = useState(() => typeof window !== "undefined" && !!window.localStorage.getItem("token"));
  const [items, setItems] = useState<BellNotification[]>(() => sortNewest(initialNotifications ?? []));
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [closeSignal, setCloseSignal] = useState(0);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [status, setStatus] = useState<"loading" | "ready" | "error">(authed ? "loading" : "ready");

  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const clapperRef = useRef<SVGPathElement>(null);
  const haloRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  // The list lives in a ref as well as in state so arrivals are diffed outside React updater functions
  // (updaters must stay pure: side effects in them run twice under StrictMode).
  const store = useRef(items);
  const seen = useRef<Set<string>>(new Set(items.map((n) => n.id)));
  const firstLoad = useRef(true);
  const refresh = useRef<(() => Promise<void>) | null>(null);
  const owed = useRef<"loud" | "quiet" | null>(null);
  const openRef = useRef(open);
  const keyboardOpen = useRef(false);
  const lastPath = useRef(pathname);
  const mounted = useRef(true);
  const prevOpen = useRef(open);
  const onOpenChangeRef = useRef(onOpenChange);

  useLayoutEffect(() => {
    openRef.current = open;
    onOpenChangeRef.current = onOpenChange;
  });

  useEffect(() => {
    mounted.current = true;
    const els = [iconRef.current, clapperRef.current, haloRef.current].filter(Boolean) as Element[];
    return () => {
      mounted.current = false;
      gsap.killTweensOf(els);
    };
  }, []);

  const unreadCount = useMemo(() => items.reduce((n, i) => n + (i.read ? 0 : 1), 0), [items]);

  const commit = useCallback((next: BellNotification[]) => {
    store.current = next;
    setItems(next);
  }, []);

  /* open / close ───────────────────────────────────────────────────── */

  const closePanel = useCallback((viaKeyboard = false) => {
    setInstant(viaKeyboard);
    setOpen(false);
  }, []);

  const openPanel = useCallback(() => {
    keyboardOpen.current = false;
    setInstant(false);
    setOpen(true);
  }, []);

  // one place tells the parent, so it can't fire twice
  useEffect(() => {
    if (prevOpen.current === open) return;
    prevOpen.current = open;
    onOpenChangeRef.current?.(open);
    if (open) setCloseSignal((s) => s + 1);
  }, [open]);

  // outside press, Escape, or focus moving elsewhere puts the panel away
  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePanel(true);
        buttonRef.current?.focus();
      }
    };
    const handleFocusIn = (e: FocusEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) closePanel();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [open, closePanel]);

  // navigating anywhere (a result, the rail, back/forward) puts the panel away
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (open) closePanel();
  }, [pathname, open, closePanel]);

  // opened from the keyboard: land on the first entry. Opened with a pointer: leave focus on the bell.
  useEffect(() => {
    if (!open || !keyboardOpen.current) return;
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>("[data-entry]") ?? panel?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus({ preventScroll: true });
  }, [open]);

  // detail === 0 means the click came from Enter/Space, not a pointer
  const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const viaKeyboard = e.detail === 0;
    keyboardOpen.current = viaKeyboard;
    setInstant(viaKeyboard);
    setOpen((prev) => !prev);
  };

  /* the bell's own motion: arrival only ────────────────────────────── */

  const ring = useCallback((strength: "loud" | "quiet") => {
    if (reducedMotion) return;
    const icon = iconRef.current;
    const clapper = clapperRef.current;
    const halo = haloRef.current;
    if (!icon) return;
    const amp = strength === "loud" ? 14 : 7;
    const dur = strength === "loud" ? 0.7 : 0.5;
    gsap.killTweensOf([icon, clapper].filter(Boolean) as Element[]);
    gsap.fromTo(icon, { rotation: -amp }, { rotation: 0, duration: dur, ease: swing, transformOrigin: "50% 14%" });
    if (clapper) gsap.fromTo(clapper, { x: amp / 10 }, { x: 0, duration: dur, ease: swing });
    if (strength === "loud" && halo) {
      gsap.killTweensOf(halo);
      gsap.fromTo(halo, { scale: 1, opacity: 0.45 }, { scale: 2.2, opacity: 0, duration: 0.9, ease: "power3.out" });
    }
  }, [reducedMotion]);

  // a bell that rang while nobody was looking rings once when they're back
  useEffect(() => {
    const onVisible = () => {
      if (document.hidden || !owed.current) return;
      const strength = owed.current;
      owed.current = null;
      ring(strength);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [ring]);

  useEffect(() => {
    if (!fresh.size) return;
    const id = window.setTimeout(() => setFresh(new Set()), 1600);
    return () => window.clearTimeout(id);
  }, [fresh]);

  /* arrivals ───────────────────────────────────────────────────────── */

  const showBulletin = useCallback((entries: BellNotification[], duration: number) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    const anchor = rect
      ? { top: Math.round(rect.bottom + 8), right: Math.max(16, Math.round(document.documentElement.clientWidth - rect.right)) }
      : null;
    // several arrivals collapse into the newest, with a count: one bulletin, never a stack
    setNotice((prev) => ({
      id: entries[0].id,
      entry: entries[0],
      extra: entries.length - 1 + (prev ? prev.extra + 1 : 0),
      duration,
      anchor,
    }));
  }, []);

  const announce = useCallback((entries: BellNotification[], duration: number) => {
    const loud = entries.filter((e) => !QUIET.has(e.type));
    if (document.hidden) {
      owed.current = loud.length ? "loud" : (owed.current ?? "quiet");
      return;
    }
    if (openRef.current) {
      setFresh(new Set(entries.map((e) => e.id))); // they're looking at the list: it updates in place
      return;
    }
    if (loud.length) {
      showBulletin(loud, duration);
      ring("loud");
    } else {
      ring("quiet");
    }
  }, [ring, showBulletin]);

  const ingest = useCallback((incoming: BellNotification[], mode: "silent" | "announce", duration = 5000) => {
    if (!mounted.current) return;
    const byId = new Map(store.current.map((n) => [n.id, n]));
    const arrivals: BellNotification[] = [];
    let changed = false;
    for (const n of incoming) {
      const have = byId.get(n.id);
      if (!have) {
        byId.set(n.id, n);
        changed = true;
        if (!seen.current.has(n.id) && !n.read) arrivals.push(n);
      } else if (n.read && !have.read) {
        byId.set(n.id, { ...have, read: true }); // read on another device
        changed = true;
      }
      seen.current.add(n.id);
    }
    if (changed) commit(sortNewest([...byId.values()]));
    if (mode === "announce" && arrivals.length) announce(arrivals.sort(byNewest), duration);
  }, [announce, commit]);

  /* reading ────────────────────────────────────────────────────────── */

  const markRead = useCallback(async (id: string) => {
    const target = store.current.find((n) => n.id === id);
    if (!target || target.read) return;
    commit(store.current.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (id.startsWith("n-")) return; // created locally via pushNotification: nothing on the server to update
    try {
      await notificationApi.markRead(id);
    } catch (err) {
      console.error("Failed to mark notification read:", err);
      commit(store.current.map((n) => (n.id === id ? { ...n, read: false } : n)));
    }
  }, [commit]);

  const markAllRead = useCallback(async () => {
    const ids = store.current.filter((n) => !n.read).map((n) => n.id);
    if (!ids.length) return;
    commit(store.current.map((n) => (n.read ? n : { ...n, read: true })));
    try {
      await notificationApi.markAllRead();
    } catch (err) {
      console.error("Failed to mark all read:", err);
      const undo = new Set(ids);
      commit(store.current.map((n) => (undo.has(n.id) ? { ...n, read: false } : n)));
    }
  }, [commit]);

  // opening a notification: clear it, and if it points somewhere, go there and put the panel away
  const handleSelect = useCallback((item: BellNotification) => {
    void markRead(item.id);
    if (item.donationId) {
      navigate(`/dashboard/donations/${item.donationId}`);
      closePanel();
    }
  }, [markRead, navigate, closePanel]);

  const openFromBulletin = useCallback((entry: BellNotification) => {
    if (entry.donationId) {
      void markRead(entry.id);
      navigate(`/dashboard/donations/${entry.donationId}`);
    } else {
      openPanel();
    }
  }, [markRead, navigate, openPanel]);

  const dismissBulletin = useCallback(() => setNotice(null), []);

  /* imperative handle ──────────────────────────────────────────────── */

  const pushNotification = useCallback(({ type = "announcement", title, body, toastDuration = 5000, showToast = true }: {
    type?: NotificationType; title: string; body?: string; toastDuration?: number; showToast?: boolean;
  }) => {
    const entry: BellNotification = {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: isKind(type) ? type : "announcement",
      title,
      body: body || "",
      date: new Date(),
      read: false,
    };
    seen.current.add(entry.id);
    commit(sortNewest([entry, ...store.current]));
    if (!showToast) ring("quiet");
    else if (openRef.current) setFresh(new Set([entry.id]));
    else {
      showBulletin([entry], toastDuration);
      ring("loud");
    }
  }, [commit, ring, showBulletin]);

  const addNotification = useCallback(({ type = "announcement", title, body }: {
    type?: NotificationType; title: string; body?: string;
  }) => {
    pushNotification({ type, title, body, showToast: false });
  }, [pushNotification]);

  useImperativeHandle(ref, () => ({ pushNotification, addNotification }), [pushNotification, addNotification]);

  /* backend polling ────────────────────────────────────────────────── */

  const fetchAll = useCallback(async () => {
    try {
      const res = await notificationApi.getAll();
      if (!Array.isArray(res.data)) throw new Error("Unexpected notifications payload");
      const mapped = (res.data as unknown as ApiNotification[]).map(fromApi);
      // the first load only lights the bell: the old behaviour toasted every unread item on every page load
      ingest(mapped, firstLoad.current ? "silent" : "announce");
      firstLoad.current = false;
      if (mounted.current) setStatus("ready");
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      if (mounted.current) setStatus("error");
    }
  }, [ingest]);

  const checkDue = useCallback(async () => {
    try {
      const res = await notificationApi.checkDuePromised();
      const raw = (Array.isArray(res.data) ? res.data : []) as unknown as ApiNotification[];
      if (!raw.length) return;
      ingest(raw.map((n) => ({ ...fromApi(n), type: "promised" as const, read: false })), "announce", 7000);
    } catch (err) {
      console.error("Failed to check due promised donations:", err);
    }
  }, [ingest]);

  useEffect(() => {
    if (!authed) return;
    let alive = true;
    let timer = 0;
    let busy = false;
    let last = 0;

    const run = async () => {
      if (busy) return; // never stack requests on a slow connection
      busy = true;
      try {
        await checkDue(); // due promises first, so they announce themselves before the first list load goes quiet
        await fetchAll();
      } finally {
        busy = false;
        last = Date.now();
      }
    };
    refresh.current = run;

    const loop = () => {
      timer = window.setTimeout(async () => {
        if (!document.hidden) await run(); // a background tab doesn't poll
        if (alive) loop();
      }, pollInterval);
    };
    const wake = () => {
      if (!document.hidden && Date.now() - last > 5000) void run();
    };

    void run();
    loop();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [authed, pollInterval, checkDue, fetchAll]);

  const retry = useCallback(() => {
    setStatus((s) => (s === "error" && store.current.length === 0 ? "loading" : s));
    void refresh.current?.();
  }, []);

  return (
    <>
      <div ref={wrapRef} className={cn("relative inline-flex items-center justify-center", className)}>
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={
            unreadCount
              ? tr("notifications.bellUnread", "Notifications, {{count}} unread", { count: unreadCount })
              : tr("notifications.title", "Notifications")
          }
          onClick={handleClick}
          className={cn(
            "group relative flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 transition-[background-color,color,transform] duration-150",
            EASE,
            "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100",
            "aria-expanded:bg-foreground/[0.07] aria-expanded:text-foreground focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring touch-manipulation select-none",
            triggerClassName,
          )}
        >
          <span ref={iconRef} className="relative flex">
            <BellGlyph clapperRef={clapperRef} />
          </span>
          {/* the same wick, in miniature: lit while anything is unread; the count lives in the panel and the aria-label */}
          <span
            ref={haloRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[9px] top-[9px] h-2 w-2 rounded-full border border-accent opacity-0"
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute right-[9px] top-[9px] h-2 w-2 rounded-full bg-accent ring-2 ring-background transition-[transform,opacity] duration-200 motion-reduce:transition-[opacity]",
              EASE,
              unreadCount > 0 ? "scale-100 opacity-100 shadow-[0_0_10px_hsl(var(--accent)/0.6)]" : "scale-50 opacity-0",
            )}
          />
        </button>

        <Panel
          open={open}
          instant={instant}
          align={align}
          items={items}
          freshIds={fresh}
          status={status}
          lang={lang}
          tr={tr}
          reducedMotion={reducedMotion}
          panelId={panelId}
          panelRef={panelRef}
          anchorRef={buttonRef}
          onSelect={handleSelect}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onRetry={retry}
        />
      </div>

      <Bulletin
        notice={notice}
        closeSignal={closeSignal}
        reducedMotion={reducedMotion}
        lang={lang}
        tr={tr}
        onGone={dismissBulletin}
        onOpen={openFromBulletin}
        onMore={openPanel}
      />
    </>
  );
});

export { NotificationBell };
export default NotificationBell;