// import { useEffect, useRef, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import gsap from "gsap";
// import {
//   CheckCircle2,
//   Home,
//   Receipt,
//   FileText,
//   Loader2,
//   AlertCircle,
//   ExternalLink,
//   ShieldCheck,
// } from "lucide-react";
// import { useTranslation } from "react-i18next";
// import { useQuery } from "@tanstack/react-query";
// import { donationApi } from "@/services/api.service";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import { Alert, AlertDescription } from "@/components/ui/alert";
// import { Button } from "@/components/ui/button";
// import type { DonationReceipt } from "@/types/api";
// import { downloadReceiptPdf } from "@/lib/exportDonationPdf";

// const CHAPA_RECEIPT_BASE = "https://checkout.chapa.co/checkout/test-payment-receipt/";

// const DonationSuccess = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();

//   // Chapa's return_url sends us tx_ref — the only identifier available
//   // until the receipt is opened and resolved server-side.
//   const txRef = searchParams.get("tx_ref") ?? searchParams.get("trx_ref") ?? undefined;

//   const [receiptOpen, setReceiptOpen] = useState(false);

//   const wrapperRef = useRef<HTMLElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const iconRef = useRef<SVGSVGElement>(null);
//   const titleRef = useRef<HTMLHeadingElement>(null);
//   const subtitleRef = useRef<HTMLParagraphElement>(null);
//   const sealRef = useRef<HTMLDivElement>(null);
//   const actionsRef = useRef<HTMLDivElement>(null);
//   const ringRefs = useRef<(SVGCircleElement | null)[]>([]);

//   useEffect(() => {
//     const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//     const ctx = gsap.context(() => {
//       if (reduced) {
//         gsap.set([cardRef.current, titleRef.current, subtitleRef.current, sealRef.current, actionsRef.current, iconRef.current], { opacity: 1, y: 0, scale: 1 });
//         gsap.set(ringRefs.current, { opacity: 0, attr: { r: 92 } });
//         return;
//       }

//       const intro = gsap.timeline({
//         defaults: { ease: "power3.out" },
//       });

//       // Card rises in like a sheet of paper placed on the table.
//       intro
//         .fromTo(
//           cardRef.current,
//           { opacity: 0, y: 36 },
//           { opacity: 1, y: 0, duration: 0.7 }
//         )
//         // Three concentric ripples announce the moment — a single, contained celebration.
//         .fromTo(
//           ringRefs.current,
//           { attr: { r: 10 }, opacity: 0 },
//           { attr: { r: 72 }, opacity: 0.18, duration: 0.9, stagger: 0.12, ease: "power2.out" },
//           "-=0.45"
//         )
//         // The checkmark drops in with a small overshoot, like a seal being pressed.
//         .fromTo(
//           iconRef.current,
//           { scale: 0, rotate: -45, opacity: 0 },
//           { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: "back.out(1.7)" },
//           "-=0.55"
//         )
//         .fromTo(
//           titleRef.current,
//           { opacity: 0, y: 24 },
//           { opacity: 1, y: 0, duration: 0.6 },
//           "-=0.25"
//         )
//         .fromTo(
//           [subtitleRef.current, sealRef.current],
//           { opacity: 0, y: 18 },
//           { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
//           "-=0.35"
//         )
//         .fromTo(
//           actionsRef.current,
//           { opacity: 0, y: 16 },
//           { opacity: 1, y: 0, duration: 0.5 },
//           "-=0.25"
//         )
//           .to(ringRefs.current, {
//     opacity: 0,
//     duration: 0.5,
//     ease: "sine.in",
//   }, "+=0.3");
        

//       // Quiet ambient pulse — the gift keeps moving outward.
//       // ringRefs.current.forEach((ring, i) => {
//       //   if (!ring) return;
//       //   gsap.to(ring, {
//       //     attr: { r: 92 },
//       //     opacity: 0,
//       //     duration: 2.8 + i * 0.35,
//       //     ease: "sine.out",
//       //     repeat: -1,
//       //     delay: 1.2 + i * 0.25,
//       //   });
//       // });
//       // Ambient ripple loop — same visual journey the intro used, but self-contained
// // so `repeat` cycles through the *whole* r:10→92 range every time, not just
// // wherever the intro happened to leave off.
// // const ripple = gsap.timeline({ repeat: -1 });
// // ringRefs.current.forEach((ring, i) => {
// //   if (!ring) return;
// //   ripple.fromTo(
// //     ring,
// //     { attr: { r: 10 }, opacity: 0.22 },
// //     { attr: { r: 92 }, opacity: 0, duration: 2.6, ease: "sine.out" },
// //     i * 0.5 // stagger start times on one shared clock, not independent delays
// //   );
// // });

// // Ambient ripple loop — same visual journey the intro used, but
// // self-contained so `repeat` cycles through the *whole* r:10→92 range
// // every time, not just wherever the intro happened to leave off.
// // Starts 2s after the intro timeline actually finishes (rather than a
// // flat delay from mount) so it stays correct if intro durations change.
// const ripple = gsap.timeline({ repeat: -1, delay: intro.duration() + 0 });
// ringRefs.current.forEach((ring, i) => {
//   if (!ring) return;
//   ripple.fromTo(
//     ring,
//     { attr: { r: 10 }, opacity: 0.22 },
//     { attr: { r: 92 }, opacity: 0, duration: 2.6, ease: "sine.inOut" },
//     i * 0.5 // stagger start times on one shared clock, not independent delays
//   );
// });
//     }, wrapperRef);

//     return () => ctx.revert();
//   }, []);

//   const handleViewReceipt = () => setReceiptOpen(true);
//   const handleGoHome = () => navigate("/");

//   return (
//     <main
//       ref={wrapperRef}
//         className="relative min-h-svh flex items-center justify-center overflow-hidden bg-background px-6 py-0"
//     >
//       {/* A soft paper grain, because charity still lives in the physical world. */}
//       <svg
//         className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]"
//         aria-hidden="true"
//       >
//         <filter id="paper-grain">
//           <feTurbulence
//             type="fractalNoise"
//             baseFrequency="0.75"
//             numOctaves="4"
//             stitchTiles="stitch"
//           />
//           <feColorMatrix type="saturate" values="0" />
//         </filter>
//         <rect width="100%" height="100%" filter="url(#paper-grain)" />
//       </svg>

//       {/* Very faint ink wash from the brand palette. */}
//       <div className="pointer-events-none absolute -top-1/4 left-1/2 h-[80svh] w-[80svh] -translate-x-1/2 rounded-full bg-primary/[0.04] blur-3xl" />
//       <div className="pointer-events-none absolute -bottom-1/4 right-0 h-[60svh] w-[60svh] rounded-full bg-accent/[0.04] blur-3xl" />

//       <section className="relative z-10 w-full max-w-lg">
//         <div
//           ref={cardRef}
//           className="relative rounded-[2rem] border border-border bg-card/80 p-8 shadow-lg backdrop-blur-sm md:px-12 md:pb-12 md:pt-8"
//         >
//           {/* Signature "Heartprint" ripple — generosity expanding outward. */}
//           <div className="relative mx-auto mb-4 flex h-32 w-32 items-center justify-center sm:mb-10 md:mb-3 sm:h-40 sm:w-40">
//             <svg
//               className="absolute inset-0 h-full w-full overflow-visible text-primary"
//               aria-hidden="true"
//             >
//               {[0, 1, 2].map((i) => (
//                 <circle
//                   key={i}
//                   ref={(el) => (ringRefs.current[i] = el)}
//                   cx="50%"
//                   cy="50%"
//                   r="10"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1"
//                   className="opacity-0"
//                 />
//               ))}
//             </svg>

//             <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-primary/20 bg-card shadow-md sm:h-24 sm:w-24">
//               <CheckCircle2
//                 ref={iconRef}
//                 className="h-10 w-10 text-primary sm:h-12 sm:w-12"
//                 strokeWidth={1.75}
//               />
//             </div>
//           </div>

//           {/* Typography as the emotional anchor. */}
//           <div className="mb-8 text-center">
//             <span className="mb-3 inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
//               {t("donationSuccess.eyebrow", "Donation received")}
//             </span>

//             <h1
//               ref={titleRef}
//               className="font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]"
//             >
//               {t("donationSuccess.title", "Your gift is in motion.")}
//             </h1>

//             <p
//               ref={subtitleRef}
//               className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base"
//             >
//               {t(
//                 "donationSuccess.subtitle",
//                 "Thank you for giving through Amana. Your contribution is recorded, directed, and will reach those it is meant for."
//               )}
//             </p>
//           </div>

//           {/* A single quiet credential so the moment feels official, not salesy. */}
//           <div
//             ref={sealRef}
//             className="mb-10 flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
//           >
//             <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1.5">
//               <ShieldCheck className="h-3.5 w-3.5 text-success" />
//               {t("donationSuccess.verified", "Verified via Chapa")}
//             </span>
//             {txRef && (
//               <span className="hidden sm:inline text-muted-foreground/70">
//                 · {txRef.slice(-12)}
//               </span>
//             )}
//           </div>

//           {/* The only two paths a donor needs from here. */}
//           <div ref={actionsRef} className="space-y-3">
//             <Button
//               type="button"
//               size="xl"
//               onClick={handleViewReceipt}
//               className="group w-full rounded-full shadow-glow transition-all duration-300 hover:shadow-lg hover:brightness-105 active:scale-[0.98]"
//             >
//               <Receipt className="h-7 w-7 transition-transform duration-300 " />
//               {t("donationSuccess.viewReceipt", "View receipt")}
//             </Button>

//             <Button
//               type="button"
//               variant="secondary"
//               size="xl"
//               onClick={handleGoHome}
//               className="group w-full rounded-full transition-all duration-300 hover:bg-muted/80 active:scale-[0.98]"
//             >
//               <Home className="h-7 w-7 text-muted-foreground transition-transform duration-300 " />
//               {t("donationSuccess.goHome", "Back to home")}
//             </Button>
//           </div>
//         </div>
//       </section>

//       <ReceiptDialog open={receiptOpen} onOpenChange={setReceiptOpen} txRef={txRef} />
//     </main>
//   );
// };

// const ReceiptDialog = ({
//   open,
//   onOpenChange,
//   txRef,
// }: {
//   open: boolean;
//   onOpenChange: (v: boolean) => void;
//   txRef?: string;
// }) => {
//   const { t } = useTranslation();
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["donation-receipt-txref", txRef],
//     queryFn: async () => {
//       const res = await donationApi.getReceiptByTxRef(txRef as string);
//       return res.data.receipt;
//     },
//     enabled: open && !!txRef,
//   });

//   const fmt = (amount?: number, currency?: string) =>
//     typeof amount === "number"
//       ? `${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency || "ETB"}`
//       : "N/A";

//   const handleDownload = () => {
//     if (!data) return;
//     downloadReceiptPdf(data);
//   };

//   const chapaRef = data?.reference || txRef;
//   const chapaUrl = chapaRef ? `${CHAPA_RECEIPT_BASE}${encodeURIComponent(chapaRef)}` : null;

//   return (
//     <AlertDialog open={open} onOpenChange={onOpenChange}>
//       <AlertDialogContent className="max-w-md rounded-2xl border-border bg-card p-0 shadow-xl sm:max-w-lg">
//         {/* Receipt "tear" at the top gives the dialog a real-world job. */}
//         <div className="h-1.5 w-full bg-gradient-to-r from-primary via-accent to-primary" />

//         <AlertDialogHeader className="px-6 pb-4 pt-6 text-left">
//           <AlertDialogTitle className="font-display text-xl font-bold text-foreground">
//             {t("donationSuccess.receiptTitle", "Donation receipt")}
//           </AlertDialogTitle>
//           <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
//             {t(
//               "donationSuccess.receiptDesc",
//               "A record of your contribution, pulled from the verified Chapa transaction."
//             )}
//           </AlertDialogDescription>
//         </AlertDialogHeader>

//         <div className="border-t border-dashed border-border px-6 py-5">
//           {isLoading && (
//             <div className="flex items-center justify-center py-12">
//               <Loader2 className="h-8 w-8 animate-spin text-primary" />
//               <span className="sr-only">{t("common.loading", "Loading")}</span>
//             </div>
//           )}

//           {isError && (
//             <Alert variant="destructive">
//               <AlertCircle className="h-4 w-4" />
//               <AlertDescription>
//                 {t(
//                   "donationSuccess.receiptError",
//                   "We couldn't load receipt details. Share this reference with support and we'll find it."
//                 )}
//                 {txRef && (
//                   <span className="mt-2 block break-all rounded bg-destructive/10 px-2 py-1 text-xs font-mono">
//                     {txRef}
//                   </span>
//                 )}
//               </AlertDescription>
//             </Alert>
//           )}

//           {data && (
//             <div className="space-y-5">
//               <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
//                 <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
//                   {t("donationSuccess.rAmount", "Amount")}
//                 </span>
//                 <span className="font-display text-2xl font-bold text-primary">
//                   {fmt(data.amount, data.currency)}
//                 </span>
//               </div>

//               <div className="divide-y divide-border rounded-xl border border-border bg-muted/40 text-sm">
//                 {[
//                   [t("donationSuccess.rReference", "Reference"), data.reference || "N/A"],
//                   [t("donationSuccess.rTxRef", "Transaction ref"), data.txRef || "N/A"],
//                   [t("donationSuccess.rDonor", "Donor"), data.donorName || "Anonymous"],
//                   ...(data.originalAmount &&
//                   data.originalCurrency &&
//                   data.originalCurrency !== data.currency
//                     ? [
//                         [
//                           t("donationSuccess.rOriginal", "Original"),
//                           fmt(data.originalAmount, data.originalCurrency),
//                         ],
//                       ]
//                     : []),
//                   [t("donationSuccess.rMethod", "Payment method"), data.paymentMethod || "Chapa"],
//                   [t("donationSuccess.rEvent", "Event"), data.eventName || "General"],
//                   [
//                     t("donationSuccess.rStatus", "Status"),
//                     <StatusBadge key="status" status={data.status || "received"} />,
//                   ],
//                   [
//                     t("donationSuccess.rDate", "Date"),
//                     data.date ? new Date(data.date).toLocaleString() : "N/A",
//                   ],
//                 ].map(([label, value]) => (
//                   <div
//                     key={label as string}
//                     className="flex items-center justify-between gap-4 px-4 py-3"
//                   >
//                     <span className="text-muted-foreground">{label}</span>
//                     <span className="text-right font-medium text-foreground break-all">
//                       {value as React.ReactNode}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//         <AlertDialogFooter className="flex-col gap-3 px-6 pb-6 pt-0 sm:flex-row sm:items-center sm:justify-between">
//           <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
//             <AlertDialogCancel asChild>
//               <Button type="button" variant="outline" className="rounded-full">
//                 {t("common.close", "Close")}
//               </Button>
//             </AlertDialogCancel>
//             <AlertDialogAction asChild>
//               <Button
//                 type="button"
//                 onClick={handleDownload}
//                 disabled={!data}
//                 className="rounded-full"
//               >
//                 <FileText className="mr-2 h-4 w-4" />
//                 {t("donationSuccess.downloadPdf", "Download PDF")}
//               </Button>
//             </AlertDialogAction>
//           </div>
//           {chapaUrl && (
//             <a
//               href={chapaUrl}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
//             >
//               {t("donationSuccess.openChapa", "View official receipt")}
//               <ExternalLink className="h-3.5 w-3.5" />
//             </a>
//           )}
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   );
// };

// const StatusBadge = ({ status }: { status: string }) => {
//   const normalized = status.toLowerCase();
//   const isFinal = ["received", "success", "successful", "completed"].includes(normalized);

//   return (
//     <span
//       className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
//         isFinal
//           ? "bg-success/15 text-success"
//           : "bg-warning/15 text-warning"
//       }`}
//     >
//       <span className={`h-1.5 w-1.5 rounded-full ${isFinal ? "bg-success" : "bg-warning"}`} />
//       {status}
//     </span>
//   );
// };

// export default DonationSuccess;

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { toast } from "sonner";
import { AlertCircle, Check, Copy, ExternalLink, FileText, Heart, Leaf } from "lucide-react";
import { donationApi } from "@/services/api.service";
import type { DonationReceipt } from "@/types/api";
import { downloadReceiptPdf } from "@/lib/exportDonationPdf";
import { prefersReducedMotion } from "@/components/dashboard/DashKit";
import { cn } from "@/lib/utils";

const CHAPA_RECEIPT_BASE = "https://checkout.chapa.co/checkout/test-payment-receipt/";

/* Hearts burst out from the badge once and settle. Fixed angles (no Math.random)
   so a StrictMode remount lands in exactly the same places. */
const HEARTS = [
  { a: -150, d: 112, s: 18, c: "text-rose-500", r: -24 },
  { a: -118, d: 138, s: 14, c: "text-primary", r: 18 },
  { a: -84, d: 120, s: 20, c: "text-amber-500", r: -10 },
  { a: -52, d: 142, s: 13, c: "text-violet-500", r: 30 },
  { a: -20, d: 116, s: 17, c: "text-sky-500", r: -18 },
  { a: 14, d: 136, s: 15, c: "text-rose-400", r: 22 },
  { a: 42, d: 114, s: 19, c: "text-primary", r: -30 },
  { a: 74, d: 140, s: 13, c: "text-amber-400", r: 12 },
  { a: 108, d: 118, s: 16, c: "text-violet-400", r: -16 },
  { a: 140, d: 138, s: 18, c: "text-sky-400", r: 26 },
  { a: 172, d: 112, s: 12, c: "text-rose-500", r: -8 },
  { a: 204, d: 142, s: 15, c: "text-primary", r: 20 },
];

const heartTarget = (i: number) => {
  const h = HEARTS[i];
  const rad = (h.a * Math.PI) / 180;
  return { x: Math.cos(rad) * h.d, y: Math.sin(rad) * h.d, rotation: h.r };
};

const fmtNum = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ────────────────────────────────────────────────────────────────────────
   Styles, scoped under .ok
   ──────────────────────────────────────────────────────────────────────── */
const OK_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Hanken+Grotesk:wght@300..700&family=Noto+Serif+Ethiopic:wght@300..600&family=Noto+Sans+Ethiopic:wght@300..700&display=swap");

.ok{
  --serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
  --sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
  --ink-2:hsl(var(--foreground) / .78);
  --ink-3:hsl(var(--foreground) / .62);
  --seam:hsl(var(--foreground) / .22);
  --line:hsl(var(--foreground) / .14);
  --ease-out:cubic-bezier(0.23,1,0.32,1);
  position:relative; isolation:isolate;
  font-family:var(--sans); color:hsl(var(--foreground));
  background-image:radial-gradient(48rem 26rem at 50% -6%, hsl(var(--primary) / .09), transparent 64%);
}

/* type */
.ok-hero{
  font-family:var(--serif); font-weight:300;
  font-size:clamp(2.35rem,1.2rem + 4.6vw,4.5rem);
  line-height:1.05; letter-spacing:-.025em; margin:0;
}
.ok-w{ display:inline-block; vertical-align:top; padding-block-end:.18em; margin-block-end:-.18em; }
.ok-wi{ display:inline-block; }
.ok-lede{ font-size:clamp(.95rem,.9rem + .3vw,1.125rem); line-height:1.6; color:var(--ink-2); margin:0; }
.ok-dim{ font-size:14px; line-height:1.5; color:var(--ink-2); margin:0; }
.ok-label{ font:600 12px/1 var(--sans); letter-spacing:.14em; text-transform:uppercase; color:var(--ink-3); margin:0; }
.ok-figure{
  display:flex; align-items:baseline; gap:.6rem; margin:0;
  font-family:var(--serif); font-weight:300;
  font-size:clamp(3rem,2rem + 4vw,4.5rem); line-height:1; letter-spacing:-.035em;
  font-variant-numeric:tabular-nums lining-nums;
}
.ok-cur{ font:500 .8rem/1 var(--sans); letter-spacing:.14em; color:var(--ink-3); }

/* hearts */
.ok-heart{ position:absolute; inset-inline-start:50%; inset-block-start:50%; opacity:0; pointer-events:none; }

/* receipt card */
.ok-card{
  position:relative; overflow:hidden;
  border:1px solid hsl(var(--border)); border-radius:28px;
  background:hsl(var(--card));
  box-shadow:0 24px 48px -32px hsl(var(--foreground) / .35);
}
.ok-tear{ position:relative; block-size:1px; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x; }
.ok-tear::before,.ok-tear::after{
  content:""; position:absolute; inset-block-start:-11px; inline-size:22px; block-size:22px; border-radius:50%;
  background:hsl(var(--background)); border:1px solid hsl(var(--border));
}
.ok-tear::before{ inset-inline-start:-12px; }
.ok-tear::after{ inset-inline-end:-12px; }

.ok-rows{ margin:0; }
.ok-row{
  display:flex; align-items:center; justify-content:space-between; gap:1rem;
  min-block-size:52px; padding:.7rem 0;
  animation:ok-rise 280ms var(--ease-out) both;
  animation-delay:calc(var(--i,0) * 40ms);
}
.ok-row + .ok-row{ background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x; }
.ok-row dt{ flex:none; font-size:13px; color:var(--ink-3); }
.ok-row dd{ margin:0; min-inline-size:0; text-align:end; font-size:14.5px; font-weight:500; overflow-wrap:anywhere; }
@keyframes ok-rise{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:none; } }
@keyframes ok-fade{ from{ opacity:0; } to{ opacity:1; } }

.ok-copy{
  display:inline-flex; align-items:center; gap:.35rem; min-block-size:44px; padding:0 .4rem; margin:-.5rem -.4rem -.5rem 0;
  background:none; border:0; cursor:pointer; color:var(--ink-3);
  font:500 12.5px/1 var(--sans);
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:color 160ms ease, transform 160ms var(--ease-out);
}
.ok-copy:active{ transform:scale(.95); }
.ok-copy[data-done]{ color:hsl(var(--primary)); }
@media (hover:hover) and (pointer:fine){ .ok-copy:hover{ color:hsl(var(--foreground)); } .ok-copy[data-done]:hover{ color:hsl(var(--primary)); } }

.ok-link{
  display:inline-flex; align-items:center; gap:.4rem; min-block-size:44px;
  font:500 14px/1 var(--sans); color:hsl(var(--primary)); background:none; border:0; cursor:pointer;
  text-underline-offset:.35em;
}
@media (hover:hover) and (pointer:fine){ .ok-link:hover{ text-decoration:underline; } }

/* buttons */
.ok-btn{
  display:inline-flex; inline-size:100%; align-items:center; justify-content:center; gap:.6rem;
  min-block-size:56px; padding:0 1.5rem; border-radius:18px; border:1.5px solid transparent; cursor:pointer;
  background:hsl(var(--primary)); color:hsl(var(--primary-foreground));
  font:600 16px/1 var(--sans);
  box-shadow:0 10px 24px -12px hsl(var(--primary) / .7);
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:transform 160ms var(--ease-out), box-shadow 200ms ease, background-color 160ms ease, border-color 160ms ease, opacity 200ms ease;
}
.ok-btn:active:not(:disabled){ transform:scale(.97); }
.ok-btn:disabled{ opacity:.45; cursor:not-allowed; box-shadow:none; }
.ok-btn-ghost{ background:transparent; color:hsl(var(--foreground)); border-color:var(--line); box-shadow:none; }
.ok-btn-icon{ inline-size:56px; flex:none; padding:0; }
@media (hover:hover) and (pointer:fine){
  .ok-btn:hover:not(:disabled){ box-shadow:0 16px 30px -12px hsl(var(--primary) / .8); }
  .ok-btn-ghost:hover:not(:disabled){ background:hsl(var(--muted)); box-shadow:none; }
}

/* mobile action bar */
.ok-bar{
  position:fixed; inset-inline-start:0; inset-inline-end:0; inset-block-end:0; z-index:40;
  display:flex; gap:.75rem;
  padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));
  background:hsl(var(--background) / .97); border-block-start:1px solid var(--line);
}
@media (min-width:1024px){ .ok-bar{ display:none; } }

@media (prefers-reduced-motion:reduce){
  .ok-row{ animation:ok-fade 160ms ease-out both; animation-delay:0s; }
  .ok *,.ok *::after{ transition-duration:.01ms !important; }
}
`;

/* ────────────────────────────────────────────────────────────────────────
   Primitives
   ──────────────────────────────────────────────────────────────────────── */
/** Staggerable words with an unsplit accessible name. */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="ok-w">
              <span className="ok-wi">{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

function CopyButton({ value }: { value: string }) {
  const { t } = useTranslation();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1600);
    } catch {
      toast.error(t("donationSuccess.copyError", "Couldn't copy. Select the text instead."));
    }
  };

  return (
    <button type="button" className="ok-copy" data-done={done ? "" : undefined} onClick={copy}>
      {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      <span aria-live="polite">
        {done ? t("donationSuccess.copied", "Copied") : t("donationSuccess.copy", "Copy")}
      </span>
    </button>
  );
}

type Row = { key: string; label: string; value: ReactNode };

/* ────────────────────────────────────────────────────────────────────────
   Page
   ──────────────────────────────────────────────────────────────────────── */
const DonationSuccess1 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get("tx_ref") ?? searchParams.get("trx_ref") ?? undefined;
  const hasReceipt = !!txRef;

  const rootRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["donation-receipt-txref", txRef],
    queryFn: async () => {
      const res = await donationApi.getReceiptByTxRef(txRef as string);
      return res.data.receipt as DonationReceipt;
    },
    enabled: hasReceipt,
    retry: 2,
    staleTime: 5 * 60 * 1000,
  });

  /* Land focus on the heading so screen readers announce the result after the route change. */
  useEffect(() => {
    h1Ref.current?.focus({ preventScroll: true });
  }, []);

  /* ── Entrance. One-time celebration: badge, check draw, heart burst, headline, content. ── */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const hearts = gsap.utils.toArray<HTMLElement>("[data-heart]", root);

      if (prefersReducedMotion()) {
        hearts.forEach((el, i) => gsap.set(el, { ...heartTarget(i), scale: 1, opacity: 0.9 }));
        return;
      }

      const masks = gsap.utils.toArray<HTMLElement>("[data-ok-hero] .ok-w", root);
      const words = gsap.utils.toArray<HTMLElement>("[data-ok-hero] .ok-wi", root);
      const blocks = gsap.utils.toArray<HTMLElement>("[data-ok-in]", root);

      gsap.set(badgeRef.current, { scale: 0.8, opacity: 0 });
      gsap.set(checkRef.current, { strokeDashoffset: 1 });
      gsap.set(hearts, { x: 0, y: 0, scale: 0.4, opacity: 0, rotation: 0 });
      gsap.set(masks, { overflow: "hidden" });
      gsap.set(words, { yPercent: 112 });
      gsap.set(blocks, { opacity: 0, y: 14 });

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(badgeRef.current, { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.3)" }, 0)
        .fromTo(ringRef.current, { scale: 1, opacity: 0.45 }, { scale: 2, opacity: 0, duration: 1, ease: "power2.out" }, 0.1)
        .to(checkRef.current, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, 0.25)
        .to(
          hearts,
          {
            x: (i: number) => heartTarget(i).x,
            y: (i: number) => heartTarget(i).y,
            rotation: (i: number) => heartTarget(i).rotation,
            scale: 1,
            opacity: 0.9,
            duration: 1.4,
            stagger: 0.02,
          },
          0.3
        )
        .to(
          words,
          { yPercent: 0, duration: 1.1, stagger: 0.06, onComplete: () => gsap.set(masks, { overflow: "visible" }) },
          0.35
        )
        // clearProps so no leftover transform lingers on the content blocks
        .to(blocks, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, clearProps: "transform,opacity" }, 0.6);
    }, root);

    return () => ctx.revert();
  }, []);

  /* ── Derived ── */
  const when = data?.date ? new Date(data.date) : null;
  const validWhen = when && !Number.isNaN(when.getTime()) ? when : null;
  const dateLine = (validWhen ?? new Date()).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const status = String(data?.status || "received");
  const statusGood = /success|received|paid|complete/i.test(status);
  const refValue = data?.reference || data?.txRef;
  const chapaRef = data?.reference || txRef;
  const chapaUrl = chapaRef ? `${CHAPA_RECEIPT_BASE}${encodeURIComponent(chapaRef)}` : null;

  const rows: Row[] = data
    ? [
        ...(validWhen
          ? [
              {
                key: "date",
                label: t("donationSuccess.rDate", "Date"),
                value: validWhen.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
              },
            ]
          : []),
        { key: "method", label: t("donationSuccess.rMethod", "Payment Method"), value: data.paymentMethod || "Chapa" },
        { key: "donor", label: t("donationSuccess.rDonor", "Donor"), value: data.donorName || t("donationSuccess.anonymous", "Anonymous") },
        ...(data.originalAmount && data.originalCurrency && data.originalCurrency !== data.currency
          ? [
              {
                key: "original",
                label: t("donationSuccess.rOriginal", "Original"),
                value: `${fmtNum(data.originalAmount)} ${data.originalCurrency}`,
              },
            ]
          : []),
        {
          key: "status",
          label: t("donationSuccess.rStatus", "Status"),
          value: (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                statusGood
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {status}
            </span>
          ),
        },
        ...(refValue
          ? [
              {
                key: "ref",
                label: t("donationSuccess.rReference", "Reference"),
                value: (
                  <span className="inline-flex flex-wrap items-center justify-end gap-x-2">
                    <span>{refValue}</span>
                    <CopyButton value={refValue} />
                  </span>
                ),
              },
            ]
          : []),
        ...(data.txRef && data.txRef !== refValue
          ? [{ key: "tx", label: t("donationSuccess.rTxRef", "Transaction Ref"), value: data.txRef }]
          : []),
      ]
    : [];

  const onDownload = () => {
    if (!data) return;
    try {
      downloadReceiptPdf(data);
    } catch {
      toast.error(t("donationSuccess.downloadError", "Couldn't create the PDF. Please try again."));
    }
  };

  const homeLabel = t("donationSuccess.goHome", "Nourish More Lives");
  const downloadLabel = t("donationSuccess.downloadPdf", "Download PDF");

  return (
    <section
      ref={rootRef}
      aria-labelledby="ok-title"
      className="ok relative flex min-h-svh items-center overflow-x-clip bg-background px-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-20 sm:px-6 lg:pb-20 lg:pt-24"
    >
      <style>{OK_CSS}</style>
      <span className="sr-only" role="status">
        {t("donationSuccess.srStatus", "Payment successful")}
      </span>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-x-16">
        {/* ── Hero ── */}
        <div className={cn("text-center", hasReceipt ? "lg:col-span-6 lg:text-left" : "lg:col-span-12")}>
          <div className={cn("relative mx-auto mb-8 flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52", hasReceipt && "lg:ml-12 lg:mr-0")}>
            {HEARTS.map((h, i) => (
              <Heart
                key={i}
                data-heart=""
                aria-hidden="true"
                fill="currentColor"
                strokeWidth={0}
                className={cn("ok-heart", h.c)}
                style={{ width: h.s, height: h.s, marginLeft: -h.s / 2, marginTop: -h.s / 2 }}
              />
            ))}
            <span
              ref={ringRef}
              className="absolute h-28 w-28 rounded-full bg-primary/30 opacity-0 sm:h-32 sm:w-32"
              aria-hidden="true"
            />
            <div
              ref={badgeRef}
              className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 shadow-glow sm:h-32 sm:w-32"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-14 w-14 sm:h-16 sm:w-16"
                fill="none"
                stroke="hsl(var(--primary-foreground))"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path ref={checkRef} d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} />
              </svg>
            </div>
          </div>

          <h1 id="ok-title" ref={h1Ref} tabIndex={-1} className="ok-hero outline-none" data-ok-hero>
            <Words text={t("donationSuccess.heading", "Thank you for your donation")} />
          </h1>

          <p className="ok-dim mt-4" data-ok-in>
            {dateLine}
          </p>
          <p
            className={cn("ok-lede mx-auto mt-5 max-w-[44ch]", hasReceipt && "lg:mx-0")}
            data-ok-in
          >
            {t(
              "donationSuccess.subtitle",
              "Like water finding the roots that need it, your generosity now flows toward real lives and real change."
            )}
          </p>

          {/* Desktop actions */}
          <div
            className={cn("mt-10 hidden max-w-sm flex-col gap-3 lg:flex", !hasReceipt && "lg:mx-auto")}
            data-ok-in
          >
            <button type="button" className="ok-btn" onClick={() => navigate("/")}>
              <Leaf className="h-5 w-5" aria-hidden="true" />
              {homeLabel}
            </button>
            {hasReceipt && (
              <button type="button" className="ok-btn ok-btn-ghost" disabled={!data} onClick={onDownload}>
                <FileText className="h-5 w-5" aria-hidden="true" />
                {downloadLabel}
              </button>
            )}
          </div>
        </div>

        {/* ── Receipt ── */}
        {hasReceipt && (
          <div className="lg:col-span-6" data-ok-in>
            <div className="ok-card">
              {isLoading ? (
                <div aria-busy="true" aria-label={t("donationSuccess.loadingReceipt", "Loading receipt")}>
                  <div className="space-y-4 px-7 pb-6 pt-7">
                    <div className="skeleton-shimmer h-3 w-32 rounded-full bg-foreground/10" />
                    <div className="skeleton-shimmer h-14 w-56 rounded-2xl bg-foreground/10" />
                    <div className="skeleton-shimmer h-3 w-40 rounded-full bg-foreground/10" />
                  </div>
                  <div className="ok-tear" aria-hidden="true" />
                  <div className="space-y-0 px-7 py-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="flex min-h-[52px] items-center justify-between gap-6">
                        <div className="skeleton-shimmer h-3 w-20 rounded-full bg-foreground/10" />
                        <div className="skeleton-shimmer h-3 w-28 rounded-full bg-foreground/10" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : isError || !data ? (
                <div className="flex flex-col items-start gap-3 px-7 py-8" role="alert">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="ok-dim">{t("donationSuccess.receiptError", "Could not load receipt details.")}</p>
                  <button type="button" className="ok-link" onClick={() => refetch()} disabled={isFetching}>
                    {isFetching ? t("donationSuccess.retrying", "Trying again…") : t("donationSuccess.retry", "Try again")}
                  </button>
                </div>
              ) : (
                <>
                  <div className="px-7 pb-6 pt-7">
                    <p className="ok-label">{t("donationSuccess.receiptTitle", "Your Donation Receipt")}</p>
                    <p className="ok-figure mt-4">
                      <span>{typeof data.amount === "number" ? fmtNum(data.amount) : "—"}</span>
                      <span className="ok-cur">{data.currency || "ETB"}</span>
                    </p>
                    <p className="ok-dim mt-3">
                      {t("donationSuccess.rTo", "To")}{" "}
                      <strong className="font-semibold text-foreground">
                        {data.eventName || t("donationSuccess.general", "General")}
                      </strong>
                    </p>
                  </div>

                  <div className="ok-tear" aria-hidden="true" />

                  <dl className="ok-rows px-7 py-2">
                    {rows.map((r, i) => (
                      <div key={r.key} className="ok-row" style={{ "--i": i } as CSSProperties}>
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>

                  {chapaUrl && (
                    <div className="px-7 pb-3 pt-1">
                      <a href={chapaUrl} target="_blank" rel="noopener noreferrer" className="ok-link">
                        {t("donationSuccess.openChapa", "Official Chapa Receipt")}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile action bar. Outside the animated blocks so `fixed` stays viewport-relative. */}
      <div className="ok-bar lg:hidden">
        {hasReceipt && (
          <button
            type="button"
            className="ok-btn ok-btn-ghost ok-btn-icon"
            disabled={!data}
            onClick={onDownload}
            aria-label={downloadLabel}
          >
            <FileText className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" className="ok-btn" onClick={() => navigate("/")}>
          <Leaf className="h-5 w-5" aria-hidden="true" />
          {homeLabel}
        </button>
      </div>
    </section>
  );
};

export default DonationSuccess1;