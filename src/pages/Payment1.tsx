import {
  useMemo,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import gsap from "gsap";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  Building2,
  Lock,
  ShieldCheck,
  HeartHandshake,
  Loader2,
  Globe2,
  Check,
  ChevronDown,
  Sparkles,
  Baby,
  Heart,
  Accessibility,
  Home,
  type LucideIcon,
} from "lucide-react";
import { createPaymentSchema } from "./paymentSchema";
import api from "@/lib/api";
import { eventApi } from "@/services/api.service";
import { useAuth } from "@/contexts/AuthContext";
import { prefersReducedMotion } from "@/components/dashboard/DashKit";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────
   Data
   ──────────────────────────────────────────────────────────────────────── */
const PRESET_AMOUNTS = [10, 25, 50, 100];

type EventOption = { _id: string; titleKey?: string; title?: string; icon: LucideIcon };

const FALLBACK_EVENTS: EventOption[] = [
  { _id: "general", titleKey: "payment.events.general", icon: Globe2 },
  { _id: "water", titleKey: "payment.events.water", icon: Sparkles },
  { _id: "education", titleKey: "payment.events.education", icon: Sparkles },
  { _id: "emergency", titleKey: "payment.events.emergency", icon: Sparkles },
];

const EVENT_DEFAULTS: Record<string, string> = {
  general: "General Fund (Where Most Needed)",
  water: "Clean Water",
  education: "Education",
  emergency: "Emergency Relief",
};

// Family classifications a donor can earmark their gift for.
const CAUSE_CLASSIFICATIONS = [
  {
    value: "orphan",
    label: "dashboard.classifications.orphan",
    icon: Baby,
    descKey: "dashboard.classifications.orphanDesc",
    desc: "Children growing up without parents",
    dot: "bg-blue-500",
    accent: "text-blue-600 dark:text-blue-400",
  },
  {
    value: "disabled_disease",
    label: "dashboard.classifications.disabled_disease",
    icon: Heart,
    descKey: "dashboard.classifications.disabledDiseaseDesc",
    desc: "Families living with disability or illness",
    dot: "bg-pink-500",
    accent: "text-pink-600 dark:text-pink-400",
  },
  {
    value: "old_age",
    label: "dashboard.classifications.old_age",
    icon: Accessibility,
    descKey: "dashboard.classifications.oldAgeDesc",
    desc: "Elderly people with no one to lean on",
    dot: "bg-purple-500",
    accent: "text-purple-600 dark:text-purple-400",
  },
  {
    value: "single_mother",
    label: "dashboard.classifications.single_mother",
    icon: Home,
    descKey: "dashboard.classifications.singleMotherDesc",
    desc: "Mothers raising children alone",
    dot: "bg-amber-500",
    accent: "text-amber-600 dark:text-amber-400",
  },
] as const;

const CLASSIFICATION_PILL: Record<string, string> = {
  orphan: "bg-blue-100 text-blue-700 dark:bg-blue-900/70 dark:text-blue-300",
  disabled_disease: "bg-pink-100 text-pink-700 dark:bg-pink-900/70 dark:text-pink-300",
  old_age: "bg-purple-100 text-purple-700 dark:bg-purple-900/70 dark:text-purple-300",
  single_mother: "bg-amber-100 text-amber-700 dark:bg-amber-900/70 dark:text-amber-300",
};

type Stage = "waiting" | "confirming" | "finalizing" | "delayed";
const STAGE_ORDER: Stage[] = ["waiting", "confirming", "finalizing"];
const POLL_MS = 2500;
const MAX_POLLS = 240; // ~10 minutes, then we stop and tell the donor honestly

/* ────────────────────────────────────────────────────────────────────────
   Pure helpers
   ──────────────────────────────────────────────────────────────────────── */
// Any Ethiopian phone shape (+2519…, 2519…, 09…, spaced) → schema-valid 09XXXXXXXX
const normalizeEthiopianPhone = (value: string): string => {
  let digits = (value || "").replace(/\D/g, "");
  if (digits.startsWith("251")) digits = digits.slice(3);
  if (digits.startsWith("9") && digits.length === 9) digits = "0" + digits;
  return digits.slice(0, 10);
};

const formatMoney = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

const detectBrand = (digits: string) => {
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  if (/^3[47]/.test(digits)) return "AMEX";
  return "";
};

export type AmountTier = "sm" | "md" | "lg";

export const getAmountTier = (amount: number): AmountTier => {
  if (!amount || amount < 1000) return "sm";
  if (amount < 100000) return "md";
  return "lg";
};

/* ────────────────────────────────────────────────────────────────────────
   Styles. Scoped under .pay so nothing leaks.
   ──────────────────────────────────────────────────────────────────────── */
const PAY_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Hanken+Grotesk:wght@300..700&family=Noto+Serif+Ethiopic:wght@300..600&family=Noto+Sans+Ethiopic:wght@300..700&display=swap");

.pay{
  --serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
  --sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
  --ink-2:hsl(var(--foreground) / .78);
  --ink-3:hsl(var(--foreground) / .62);
  --seam:hsl(var(--foreground) / .22);
  --line:hsl(var(--foreground) / .12);
  --field:hsl(var(--muted) / .6);
  --ease-out:cubic-bezier(0.23,1,0.32,1);
  --ease-in-out:cubic-bezier(0.77,0,0.175,1);
  --ease-drawer:cubic-bezier(0.32,0.72,0,1);
  position:relative;
  isolation:isolate;
  font-family:var(--sans);
  color:hsl(var(--foreground));
  background-image:radial-gradient(60rem 28rem at 85% -8%, hsl(var(--primary) / .07), transparent 62%);
}
.pay::before{
  content:"";
  position:absolute; inset:0; z-index:-1; pointer-events:none; opacity:.07;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.dark .pay::before{ filter:invert(1); opacity:.05; }
.pay :focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:3px; border-radius:6px; }

/* ── type ── */
.pay-hero{
  font-family:var(--serif); font-weight:300;
  font-size:clamp(2.4rem,1.2rem + 4.8vw,4.75rem);
  line-height:1.04; letter-spacing:-.025em; margin:0;
}
.pay-w{ display:inline-block; vertical-align:top; padding-bottom:.18em; margin-bottom:-.18em; }
.pay-wi{ display:inline-block; }
.pay-eyebrow{
  display:inline-flex; align-items:center; gap:.5rem;
  font:600 12px/1 var(--sans); letter-spacing:.14em; text-transform:uppercase;
  color:hsl(var(--primary));
}
.pay-lede{ font-size:clamp(.95rem,.9rem + .3vw,1.125rem); line-height:1.6; color:var(--ink-2); max-width:52ch; margin:0; }
.pay-h2{ font-family:var(--serif); font-weight:300; font-size:clamp(1.5rem,1.2rem + 1vw,2rem); line-height:1.1; letter-spacing:-.02em; margin:0; }
.pay-h3{ font-family:var(--serif); font-weight:300; font-size:1.5rem; line-height:1.1; letter-spacing:-.02em; margin:0; }
.pay-step{ display:inline-block; margin-right:.75rem; vertical-align:.5em; font:500 12px/1 var(--sans); letter-spacing:.14em; color:var(--ink-3); font-variant-numeric:tabular-nums; }
.pay-dim{ font-size:14px; line-height:1.5; color:var(--ink-2); margin:0; }
.pay-sub{ font-size:12.5px; line-height:1.4; color:var(--ink-3); margin:0; }
.pay-figure{
  font-family:var(--serif); font-weight:300;
  font-size:clamp(3.5rem,2rem + 7vw,6rem);
  line-height:1; letter-spacing:-.04em; margin:0;
  font-variant-numeric:tabular-nums lining-nums;
}
.pay-cur{ font-size:.5em; vertical-align:.7em; margin-right:.08em; color:var(--ink-3); }
.pay-amt{ font:600 16px/1.2 var(--sans); font-variant-numeric:tabular-nums lining-nums; margin:0; }
.pay-total{ font-family:var(--serif); font-weight:300; font-size:2.75rem; line-height:1; letter-spacing:-.03em; font-variant-numeric:tabular-nums lining-nums; margin:0; }

/* ── layout ── */
.pay-fs{ min-width:0; border:0; margin:0; padding:0; transition:opacity 200ms ease; }
.pay-fs:disabled{ opacity:.7; }
.pay-sec{ padding:2.25rem 0; }
.pay-sec:first-child{ padding-top:0; }
.pay-sec + .pay-sec{ background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x; }
.pay-row{ display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; }

/* ── back ── */
.pay-back{
  display:inline-flex; align-items:center; gap:.6rem; min-height:44px; margin-left:-.25rem;
  background:none; border:0; cursor:pointer; color:var(--ink-3);
  font:500 11px/1 var(--sans); letter-spacing:.22em; text-transform:uppercase;
  transition:color 200ms ease;
}
.pay-back svg{ transition:transform 200ms var(--ease-out); }
@media (hover:hover) and (pointer:fine){
  .pay-back:hover{ color:hsl(var(--primary)); }
  .pay-back:hover svg{ transform:translateX(-3px); }
}

/* ── press + fields ── */
.pay-press{
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:transform 160ms var(--ease-out), border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, color 160ms ease;
}
.pay-press:active:not(:disabled){ transform:scale(.97); }

.pay-label{ display:block; margin-bottom:.5rem; font:600 13px/1.2 var(--sans); }
.pay-field{
  display:block; width:100%; min-height:56px; padding:0 1.1rem;
  border:1.5px solid transparent; border-radius:16px;
  background:var(--field); color:inherit;
  font:500 16px/1.2 var(--sans); /* 16px stops iOS zooming on focus */
  transition:border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, color 160ms ease;
}
.pay-field::placeholder{ color:hsl(var(--foreground) / .35); }
.pay-field:focus-visible{
  outline:none; border-color:hsl(var(--primary));
  background:hsl(var(--background)); box-shadow:0 0 0 4px hsl(var(--primary) / .12);
}
.pay-field[aria-invalid="true"]{ border-color:hsl(var(--destructive)); }
.pay-field[data-on]{ border-color:hsl(var(--primary)); color:hsl(var(--primary)); }
.pay-field-pre{ padding-left:2.4rem; font-size:1.375rem; font-weight:600; font-variant-numeric:tabular-nums; }
.pay-field-end{ padding-right:3rem; }
.pay-adorn{ position:absolute; top:50%; transform:translateY(-50%); pointer-events:none; color:var(--ink-3); }
.pay-err{ margin:.5rem 0 0; font:500 13px/1.4 var(--sans); color:hsl(var(--destructive)); }
@media (hover:hover) and (pointer:fine){
  .pay-field:hover:not(:focus-visible){ border-color:var(--line); }
}

/* ── tiles (classification, presets, methods) ── */
.pay-tile{
  position:relative; display:flex; text-align:left; cursor:pointer;
  padding:1rem; border:1.5px solid hsl(var(--border)); border-radius:18px;
  background:hsl(var(--card)); color:inherit;
}
.pay-tile[data-on]{
  border-color:hsl(var(--primary)); background:hsl(var(--primary) / .06);
  box-shadow:inset 0 0 0 1px hsl(var(--primary));
}
.pay-tile:has(input:focus-visible){ outline:2px solid hsl(var(--primary)); outline-offset:3px; }
@media (hover:hover) and (pointer:fine){
  .pay-tile:hover:not([data-on]){ border-color:hsl(var(--primary) / .45); }
}
.pay-ico{ flex:none; width:38px; height:38px; border-radius:12px; display:flex; align-items:center; justify-content:center; background:hsl(var(--muted)); transition:background-color 160ms ease, color 160ms ease; }
.pay-check{
  position:absolute; top:.75rem; right:.75rem; width:20px; height:20px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  background:hsl(var(--primary)); color:hsl(var(--primary-foreground));
  opacity:0; transform:scale(.8);
  transition:opacity 160ms ease-out, transform 160ms var(--ease-out);
}
.pay-tile[data-on] .pay-check{ opacity:1; transform:none; }
.pay-radio{
  flex:none; width:22px; height:22px; border-radius:50%; border:1.5px solid var(--seam);
  display:flex; align-items:center; justify-content:center;
  transition:border-color 160ms ease;
}
.pay-radio i{ width:10px; height:10px; border-radius:50%; background:hsl(var(--primary)); opacity:0; transform:scale(.5); transition:opacity 160ms ease-out, transform 160ms var(--ease-out); }
.pay-tile[data-on] .pay-radio{ border-color:hsl(var(--primary)); }
.pay-tile[data-on] .pay-radio i{ opacity:1; transform:none; }
.pay-chip{ flex-direction:column; align-items:center; gap:.25rem; padding:1rem .75rem; text-align:center; }
.pay-chip-amt{ font:400 1.875rem/1 var(--serif); letter-spacing:-.02em; font-variant-numeric:tabular-nums lining-nums; transition:color 160ms ease; }
.pay-chip[data-on] .pay-chip-amt{ color:hsl(var(--primary)); }

/* ── method panel ── */
@keyframes pay-fade{ from{ opacity:0; } to{ opacity:1; } }
@keyframes pay-panel-in{ from{ opacity:0; transform:translateY(6px); } to{ opacity:1; transform:none; } }
.pay-panel{ animation:pay-panel-in 220ms var(--ease-out) both; }

/* ── live card preview ── */
.pay-card{
  position:relative; width:100%; max-width:22rem; aspect-ratio:1.586;
  display:flex; flex-direction:column; justify-content:space-between;
  padding:1.25rem; border-radius:20px; color:#fff; overflow:hidden;
  background:
    radial-gradient(120% 80% at 100% 0%, rgba(255,255,255,.22), transparent 55%),
    linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / .72)),
    #0b0f12;
  box-shadow:0 24px 40px -24px hsl(var(--primary) / .65);
}
.pay-card-top{ display:flex; align-items:center; justify-content:space-between; }
.pay-card-chip{ width:38px; height:28px; border-radius:7px; background:linear-gradient(135deg, rgba(255,255,255,.55), rgba(255,255,255,.2)); border:1px solid rgba(255,255,255,.35); }
.pay-card-brand{ font:700 12px/1 var(--sans); letter-spacing:.18em; opacity:.9; }
.pay-card-num{ margin:0; font:500 clamp(1.05rem,4.6vw,1.35rem)/1 var(--sans); letter-spacing:.08em; font-variant-numeric:tabular-nums; text-shadow:0 1px 0 rgba(0,0,0,.15); }
.pay-card-foot{ display:flex; flex-direction:column; gap:.25rem; font-size:10px; letter-spacing:.16em; opacity:.85; }
.pay-card-foot b{ font:600 14px/1 var(--sans); letter-spacing:.08em; font-variant-numeric:tabular-nums; }

/* ── cause picker: bottom sheet on mobile, popover on ≥640px ── */
.pay-trigger{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; text-align:left; cursor:pointer; }
.pay-chev{ flex:none; color:var(--ink-3); transition:transform 200ms var(--ease-out); }
.pay-trigger[aria-expanded="true"] .pay-chev{ transform:rotate(180deg); }
.pay-scrim{
  position:fixed; inset:0; z-index:60; touch-action:none;
  background:hsl(var(--foreground) / .4);
  opacity:0; visibility:hidden;
  transition:opacity 200ms ease-out, visibility 0s linear 200ms;
}
.pay-scrim[data-open]{ opacity:1; visibility:visible; transition:opacity 200ms ease-out, visibility 0s; }
.pay-pop{
  position:fixed; left:0; right:0; bottom:0; z-index:61;
  display:flex; flex-direction:column; max-height:min(78svh,34rem);
  padding:.5rem .75rem calc(.75rem + env(safe-area-inset-bottom));
  background:hsl(var(--card)); border-radius:28px 28px 0 0;
  box-shadow:0 -20px 60px -20px hsl(var(--foreground) / .35);
  transform:translateY(100%); visibility:hidden;
  transition:transform 240ms var(--ease-drawer), visibility 0s linear 240ms; /* exit is quicker than enter */
}
.pay-pop[data-open]{ transform:none; visibility:visible; transition:transform 320ms var(--ease-drawer), visibility 0s; }
.pay-grab{ width:2.5rem; height:4px; border-radius:4px; background:var(--line); margin:.25rem auto .75rem; }
.pay-pop-title{ font:300 1.375rem/1.1 var(--serif); margin:0 .5rem .5rem; }
.pay-list{ overflow-y:auto; overscroll-behavior:contain; display:flex; flex-direction:column; gap:.25rem; }
.pay-opt{
  display:flex; align-items:center; justify-content:space-between; gap:.75rem;
  min-height:52px; padding:0 1rem; border:0; border-radius:14px; background:none;
  color:inherit; text-align:left; cursor:pointer; font:500 16px/1.2 var(--sans);
  transition:background-color 160ms ease, color 160ms ease;
}
.pay-opt[aria-selected="true"]{ background:hsl(var(--primary) / .1); color:hsl(var(--primary)); }
@media (hover:hover) and (pointer:fine){ .pay-opt:hover:not([aria-selected="true"]){ background:hsl(var(--muted)); } }
@media (min-width:640px){
  .pay-scrim{ display:none; }
  .pay-pop{
    position:absolute; left:0; right:0; top:calc(100% + .5rem); bottom:auto; z-index:30;
    max-height:20rem; padding:.5rem; border-radius:20px; border:1px solid hsl(var(--border));
    box-shadow:0 24px 48px -24px hsl(var(--foreground) / .35);
    transform-origin:top center; transform:translateY(-4px) scale(.97); opacity:0;
    transition:transform 160ms var(--ease-out), opacity 160ms var(--ease-out), visibility 0s linear 160ms;
  }
  .pay-pop[data-open]{ transform:none; opacity:1; transition:transform 180ms var(--ease-out), opacity 180ms var(--ease-out), visibility 0s; }
}

/* ── CTA ── */
.pay-cta{
  display:inline-flex; width:100%; align-items:center; justify-content:center; gap:.5rem;
  min-height:56px; padding:0 1.1rem; border:0; border-radius:18px; cursor:pointer;
  white-space:nowrap;
  background:hsl(var(--primary)); color:hsl(var(--primary-foreground));
  font:600 16px/1 var(--sans);
  box-shadow:0 10px 24px -12px hsl(var(--primary) / .7);
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:transform 160ms var(--ease-out), box-shadow 200ms ease, opacity 200ms ease;
}
.pay-cta:active:not(:disabled){ transform:scale(.97); }
.pay-cta:disabled{ opacity:.45; cursor:not-allowed; box-shadow:none; }
.pay-cta:disabled[data-loading]{ opacity:.85; cursor:progress; box-shadow:0 10px 24px -12px hsl(var(--primary) / .5); }
@media (hover:hover) and (pointer:fine){
  .pay-cta:hover:not(:disabled){ box-shadow:0 16px 30px -12px hsl(var(--primary) / .8); }
}
.pay-link{
  display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 .5rem;
  background:none; border:0; cursor:pointer; font:500 14px/1 var(--sans); color:var(--ink-2);
  text-underline-offset:.35em; transition:color 200ms ease;
}
.pay-link[data-strong]{ color:hsl(var(--primary)); font-weight:600; }
@media (hover:hover) and (pointer:fine){ .pay-link:hover{ text-decoration:underline; color:hsl(var(--foreground)); } .pay-link[data-strong]:hover{ color:hsl(var(--primary)); } }

/* ── receipt (desktop) ── */
.pay-receipt{
  overflow:hidden; border:1px solid hsl(var(--border)); border-radius:28px;
  background:hsl(var(--card)); box-shadow:0 24px 48px -32px hsl(var(--foreground) / .35);
}
@media (min-width:1024px){
  .pay-receipt{
    position:sticky;
    top:2rem;
  }
}
.pay-tear{ position:relative; height:1px; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x; }
.pay-tear::before,.pay-tear::after{
  content:""; position:absolute; top:-11px; width:22px; height:22px; border-radius:50%;
  background:hsl(var(--background)); border:1px solid hsl(var(--border));
}
.pay-tear::before{ left:-12px; }
.pay-tear::after{ right:-12px; }
.pay-secure{ display:flex; align-items:center; gap:1rem; margin-top:1.5rem; }
.pay-legal{ margin:1.25rem 0 0; font-size:12px; line-height:1.6; color:var(--ink-3); }

/* ── mobile bar ── */
.pay-bar{
  position:fixed; left:0; right:0; bottom:0; z-index:40;
  padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));
  background:hsl(var(--background) / .97);
  border-top:1px solid var(--line);
  transition:transform 220ms var(--ease-out);
}
.pay-bar[data-hidden]{ transform:translateY(100%); }
@media (min-width:1024px){ .pay-bar{ display:none; } }
.pay-bar-detail{ display:grid; grid-template-rows:0fr; opacity:0; transition:grid-template-rows 240ms var(--ease-out), opacity 200ms ease-out; }
.pay-bar-detail[data-open]{ grid-template-rows:1fr; opacity:1; }
.pay-bar-detail > div{ min-height:0; overflow:hidden; }
.pay-bar-total{
  display:flex; flex-direction:column; align-items:flex-start; gap:.25rem;
  flex:0 0 108px; width:108px; min-width:108px; max-width:108px;
  min-height:56px; padding:0 .25rem; justify-content:center;
  background:none; border:0; color:inherit; cursor:pointer; text-align:left;
  overflow:hidden;
}
.pay-bar-amt{
  font-family:var(--serif); font-weight:400; line-height:1; letter-spacing:-.02em;
  font-variant-numeric:tabular-nums lining-nums;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;
  transition:font-size 160ms var(--ease-out);
}
.pay-bar-amt[data-tier="sm"]{ font-size:1.42rem; }
.pay-bar-amt[data-tier="md"]{ font-size:1.15rem; }
.pay-bar-amt[data-tier="lg"]{ font-size:0.95rem; }

/* ── processing overlay ── */
.pay-over{
  position:fixed; inset:0; z-index:80; display:flex; align-items:center; justify-content:center;
  padding:1.5rem 1.5rem calc(1.5rem + env(safe-area-inset-bottom));
  background:hsl(var(--background) / .97);
  animation:pay-fade 200ms ease-out both;
}
@keyframes pay-echo{ 0%{ transform:scale(.7); opacity:.5; } 100%{ transform:scale(2.1); opacity:0; } }
@keyframes pay-core{ 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.06); } }
.pay-echo,.pay-core{ will-change:transform,opacity; }
.pay-echo{ animation:pay-echo 2.8s ease-out infinite; }
.pay-core{ animation:pay-core 2.8s cubic-bezier(0.77,0,0.175,1) infinite; }

@media (prefers-reduced-motion:reduce){
  .pay *,.pay *::after{ transition-duration:.01ms !important; }
  .pay-echo{ animation:none !important; opacity:0 !important; }
  .pay-core{ animation:none !important; }
  .pay-panel{ animation:pay-fade 160ms ease-out both !important; }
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
            <span className="pay-w">
              <span className="pay-wi">{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

function SectionHead({ step, id, title, hint }: { step: string; id: string; title: string; hint?: ReactNode }) {
  return (
    <header className="mb-6">
      <h2 id={id} className="pay-h2">
        <span className="pay-step" aria-hidden="true">{step}</span>
        {title}
      </h2>
      {hint && <p className="pay-dim mt-2 max-w-[46ch]">{hint}</p>}
    </header>
  );
}

/** Mirrors what the donor types. Display only, never stored anywhere. */
function CardPreview({ number, expiry }: { number: string; expiry: string }) {
  const digits = (number || "").replace(/\D/g, "");
  const shown = digits.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim();
  const brand = detectBrand(digits);
  return (
    <div className="pay-card" aria-hidden="true">
      <div className="pay-card-top">
        <span className="pay-card-chip" />
        <span className="pay-card-brand">{brand}</span>
      </div>
      <p className="pay-card-num">{shown}</p>
      <div className="pay-card-foot">
        <span>EXPIRES</span>
        <b>{expiry || "MM / YY"}</b>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Page
   ──────────────────────────────────────────────────────────────────────── */
const Payment1 = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const paymentSchema = useMemo(() => createPaymentSchema(t), [t, i18n.language]);

  const [isLoading, setIsLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [stage, setStage] = useState<Stage>("waiting");
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [customText, setCustomText] = useState("");

  const rootRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const checkoutTabRef = useRef<Window | null>(null);
  const lastCheckoutUrlRef = useRef<string | null>(null);
  const pollIdRef = useRef(0);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      selectedAmount: 25,
      customAmount: undefined as number | undefined,
      paymentMethod: "card",
      telebirrPhone: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      eventId: "general",
      familyClassification: null as string | null,
    },
  });

  const selectedAmount = watch("selectedAmount");
  const customAmount = watch("customAmount");
  const method = watch("paymentMethod");
  const watchedClassification = watch("familyClassification");
  const watchedEventId = watch("eventId");
  const watchedCardNumber = watch("cardNumber");
  const watchedExpiry = watch("expiryDate");

  /* ── Telebirr prefill. `user` arrives async, so only fill an empty field. ── */
  useEffect(() => {
    if (user?.phoneNumber && !getValues("telebirrPhone")) {
      setValue("telebirrPhone", normalizeEthiopianPhone(user.phoneNumber), {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [user?.phoneNumber, getValues, setValue]);

  /* ── Causes ── */
  const { data: eventsData } = useQuery({
    queryKey: ["events", "payment-causes"],
    queryFn: async () => {
      const params: any = { page: 1, limit: 10, status: "ongoing" };
      const response = await eventApi.getAll(params);
      return response?.data[0];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const events = useMemo<EventOption[]>(() => {
    const raw: any = eventsData;
    const paginated = Array.isArray(raw) ? raw[0] : raw;
    const apiEvents = (paginated?.data ?? []).filter(
      (e: any) => e.isActive !== false && ["upcoming", "ongoing"].includes(e.status)
    );
    if (apiEvents.length > 0) {
      return [
        FALLBACK_EVENTS[0],
        ...apiEvents.map((e: any): EventOption => ({ _id: e._id, title: e.title, icon: Sparkles })),
      ];
    }
    return FALLBACK_EVENTS;
  }, [eventsData]);

  const eventLabel = (e?: EventOption) =>
    !e ? "" : e.titleKey ? t(e.titleKey, EVENT_DEFAULTS[e._id] ?? e._id) : e.title ?? "";

  const selectedEvent = events.find((e) => e._id === watchedEventId) || events[0];
  const selectedCauseLabel = eventLabel(selectedEvent) || t("payment.generalCause", "Where Most Needed");
  const SelectedIcon = selectedEvent?.icon;

  /* ── Close cause picker on outside click / Escape ── */
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  /* ── Hide the mobile bar while the on-screen keyboard is up ── */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined" || !window.matchMedia("(pointer: coarse)").matches) return;
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    let timer = 0;
    const onIn = (e: FocusEvent) => {
      if (!isField(e.target)) return;
      window.clearTimeout(timer);
      setKeyboardOpen(true);
    };
    const onOut = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setKeyboardOpen(false), 80);
    };
    root.addEventListener("focusin", onIn);
    root.addEventListener("focusout", onOut);
    return () => {
      window.clearTimeout(timer);
      root.removeEventListener("focusin", onIn);
      root.removeEventListener("focusout", onOut);
    };
  }, []);

  /* ── Entrance. Rare view, so a short authored moment is fine. ── */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion() || document.documentElement.classList.contains("vt-fade")) {
      return;
    }
    const ctx = gsap.context(() => {
      const masks = root.querySelectorAll("[data-pay-hero] .pay-w");
      const words = root.querySelectorAll("[data-pay-hero] .pay-wi");
      const blocks = root.querySelectorAll("[data-pay-in]");
      gsap.set(masks, { overflow: "hidden" });
      gsap.set(words, { yPercent: 112 });
      gsap.set(blocks, { opacity: 0, y: 14 });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(
        words,
        { yPercent: 0, duration: 1.2, stagger: 0.06, onComplete: () => gsap.set(masks, { overflow: "visible" }) },
        0.05
      );
      // clearProps matters: a leftover transform would trap the fixed sheet and break sticky
      tl.to(blocks, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, clearProps: "transform,opacity" }, 0.2);
    }, root);
    return () => ctx.revert();
  }, []);

  /* ── Amounts ── */
  const customActive = customAmount !== undefined && customAmount > 0;
  const displayAmount = useMemo(() => (customActive ? (customAmount as number) : selectedAmount || 0), [
    customActive,
    customAmount,
    selectedAmount,
  ]);
  const isAmountValid = customActive || selectedAmount > 0;
  const processingFee = useMemo(() => +(displayAmount * 0.03).toFixed(2), [displayAmount]);
  const totalAmount = useMemo(() => +(displayAmount + processingFee).toFixed(2), [displayAmount, processingFee]);
  const amountTier = useMemo(() => getAmountTier(totalAmount), [totalAmount]);

  const presetCaption = (a: number) =>
    a === 10
      ? t("payment.amountSimple", "Simple Gift")
      : a === 25
      ? t("payment.amountImpact", "Impactful")
      : a === 50
      ? t("payment.amountGenerous", "Generous")
      : t("payment.amountTransformative", "Transformative");

  const amountCaption = customActive
    ? t("payment.customAmountShort", "Custom amount")
    : selectedAmount > 0
    ? presetCaption(selectedAmount)
    : t("payment.chooseAmount", "Choose an amount");

  const onCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
    const dot = v.indexOf(".");
    if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, "").slice(0, 2);
    v = v.slice(0, 9);
    setCustomText(v);
    const n = parseFloat(v);
    setValue("selectedAmount", 0);
    setValue("customAmount", Number.isFinite(n) && n > 0 ? n : undefined, { shouldValidate: true });
  };

  const pickPreset = (amount: number) => {
    setCustomText("");
    setValue("customAmount", undefined);
    setValue("selectedAmount", amount, { shouldValidate: true });
  };

  /* ── Polling ── */
  const stopPolling = useCallback(() => {
    pollIdRef.current += 1; // invalidates any in-flight chain
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const startPolling = (txRef: string) => {
    stopPolling();
    const id = pollIdRef.current;
    let attempts = 0;

    const poll = async () => {
      if (id !== pollIdRef.current) return;
      attempts += 1;
      if (attempts >= 48) setStage("delayed");
      else if (attempts >= 6) setStage("finalizing");
      else if (attempts >= 2) setStage("confirming");

      try {
        const res = await api.get(`/transactions/${txRef}/status`);
        if (id !== pollIdRef.current) return;
        const status = res.data?.status;
        if (status === "success") {
          stopPolling();
          navigate(`/donation-success?tx_ref=${encodeURIComponent(txRef)}`);
          return;
        }
        if (status === "failed") {
          stopPolling();
          navigate(`/donation-failure?tx_ref=${encodeURIComponent(txRef)}&reason=payment_failed`);
          return;
        }
      } catch {
        // transient error, keep polling
      }
      if (attempts >= MAX_POLLS) return;
      pollTimerRef.current = setTimeout(poll, POLL_MS);
    };
    poll();
  };

  /* ── Submit ── */
  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await api.post("/initialize", data);
      const result = response.data;

      if (result.message === "ok" && result.checkout_url) {
        const txRef: string | undefined = result.tx_ref;
        lastCheckoutUrlRef.current = result.checkout_url;

        // Chapa checkout lives in its own tab; this tab polls for the result.
        const tab = window.open(result.checkout_url, "_blank");
        checkoutTabRef.current = tab;
        // Mobile browsers routinely block window.open after an await.
        setPopupBlocked(!tab || tab.closed);

        setProcessing(true);
        setStage("waiting");
        setIsLoading(false);
        if (txRef) startPolling(txRef);
      } else {
        console.error("Initialization failed without a checkout URL:", result);
        toast.error(t("payment.errors.init", "We couldn't start your payment. Please try again."));
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error("Payment initialization error:", error);
      toast.error(
        error?.response?.data?.message || t("payment.errors.init", "We couldn't start your payment. Please try again.")
      );
      setIsLoading(false);
    }
  };

  // Registered fields are focused by RHF itself; custom-amount isn't, so scroll to it.
  const onInvalid = (errs: Record<string, unknown>) => {
    if (errs.customAmount || errs.selectedAmount) {
      amountRef.current?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const reopenCheckoutTab = () => {
    if (!lastCheckoutUrlRef.current) return;
    const tab = window.open(lastCheckoutUrlRef.current, "_blank");
    checkoutTabRef.current = tab;
    setPopupBlocked(!tab);
  };

  const cancelProcessing = () => {
    stopPolling();
    setProcessing(false);
    setPopupBlocked(false);
    setStage("waiting");
  };

  useEffect(() => {
    if (processing) primaryRef.current?.focus({ preventScroll: true });
  }, [processing, popupBlocked]);

  /* ── Derived copy ── */
  const classificationLabel = watchedClassification ? t(`dashboard.classifications.${watchedClassification}`) : null;

  const STAGE_COPY: Record<Stage, { title: string; line: string }> = {
    waiting: {
      title: t("payment.processing.waitingTitle", "Complete your payment"),
      line: t("payment.processing.waitingLine", "Finish the payment in the tab that just opened. We'll pick it up here the moment it's done."),
    },
    confirming: {
      title: t("payment.processing.confirmingTitle", "Confirming your gift"),
      line: t("payment.processing.confirmingLine", "Checking with your bank. This usually takes a few seconds."),
    },
    finalizing: {
      title: t("payment.processing.finalizingTitle", "Almost there"),
      line: t("payment.processing.finalizingLine", "Finalizing your receipt. Keep this tab open."),
    },
    delayed: {
      title: t("payment.processing.delayedTitle", "Still waiting on confirmation"),
      line: t("payment.processing.delayedLine", "This is taking longer than usual. If you've already paid, you'll receive a receipt by email."),
    },
  };
  const BLOCKED_COPY = {
    title: t("payment.processing.blockedTitle", "Open your payment page"),
    line: t("payment.processing.blockedLine", "Your browser blocked the new tab. Tap below to continue to secure checkout."),
  };
  const copy = popupBlocked && stage === "waiting" ? BLOCKED_COPY : STAGE_COPY[stage];
  const activeIdx = stage === "delayed" ? 2 : STAGE_ORDER.indexOf(stage);

  const methods = [
    {
      value: "card",
      icon: CreditCard,
      title: t("payment.cardTitle", "Credit Card"),
      sub: t("payment.cardSubtitle", "Secure checkout"),
      tint: "bg-primary text-primary-foreground",
    },
    {
      value: "telebirr",
      icon: Building2,
      title: t("payment.telebirrTitle", "Telebirr"),
      sub: t("payment.telebirrSubtitle", "Mobile money"),
      tint: "bg-[#1C8D46] text-white",
    },
  ];

  /* ── Shared fragments (rendered in the desktop receipt and the mobile bar) ── */
  const summaryRows = (
    <div className="space-y-4">
      <div className="pay-row">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="pay-dim">{t("payment.donationLine", "Donation to")}</span>
          <span className="text-sm font-semibold text-primary">{selectedCauseLabel}</span>
          {classificationLabel && (
            <span
              className={cn(
                "mt-1 inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                CLASSIFICATION_PILL[watchedClassification!] ?? "bg-primary/10 text-primary"
              )}
            >
              {classificationLabel}
            </span>
          )}
        </div>
        <span className="pay-amt">${displayAmount.toFixed(2)}</span>
      </div>
      <div className="pay-row" style={{ alignItems: "center" }}>
        <span className="pay-dim">{t("payment.processingFee", "Processing Fee (3%)")}</span>
        <span className="pay-amt" style={{ fontWeight: 500, color: "var(--ink-2)" }}>${processingFee.toFixed(2)}</span>
      </div>
    </div>
  );

  const submitButton = (
    <button
      type="submit"
      className="pay-cta"
      disabled={!isAmountValid || isLoading}
      data-loading={isLoading ? "" : undefined}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
          <span>{t("payment.processingBtn", "Processing…")}</span>
        </>
      ) : (
        <>
          <span>{t("payment.complete", "Complete Donation")}</span>
          <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden="true" />
        </>
      )}
    </button>
  );

  return (
    <main
      ref={rootRef}
      className="pay min-h-svh bg-background px-4 pb-[calc(8.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))] sm:px-6 sm:pt-16 lg:pb-20"
    >
      <style>{PAY_CSS}</style>

      {/* ── Processing overlay ── */}
      {processing && (
        <div className="pay-over" role="dialog" aria-modal="true" aria-labelledby="pay-over-h">
          <div className="w-full max-w-sm text-center">
            <div className="relative mx-auto mb-10 flex h-32 w-32 items-center justify-center" aria-hidden="true">
              <span className="pay-echo absolute h-20 w-20 rounded-full bg-primary/25" />
              <span className="pay-echo absolute h-20 w-20 rounded-full bg-primary/25" style={{ animationDelay: "1.4s" }} />
              <span className="pay-core relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <HeartHandshake className="h-9 w-9 text-primary" strokeWidth={1.75} />
              </span>
            </div>

            <div aria-live="polite">
              <h2 id="pay-over-h" className="pay-h2 mb-3">{copy.title}</h2>
              <p className="pay-dim mb-8">{copy.line}</p>
            </div>

            <div className="mb-10 flex items-center justify-center gap-2" aria-hidden="true">
              {STAGE_ORDER.map((s, i) => (
                <span
                  key={s}
                  className="h-1.5 w-6 rounded-full transition-colors duration-300"
                  style={{
                    background:
                      i === activeIdx
                        ? "hsl(var(--primary))"
                        : i < activeIdx
                        ? "hsl(var(--primary) / .55)"
                        : "hsl(var(--border))",
                  }}
                />
              ))}
            </div>

            <div className="flex flex-col items-center gap-1">
              {popupBlocked ? (
                <button ref={primaryRef} type="button" className="pay-cta mb-2" onClick={reopenCheckoutTab}>
                  {t("payment.processing.continue", "Continue to payment")}
                </button>
              ) : (
                <button ref={primaryRef} type="button" className="pay-link" data-strong="" onClick={reopenCheckoutTab}>
                  {t("payment.processing.reopen", "Reopen payment tab")}
                </button>
              )}
              <button type="button" className="pay-link" onClick={cancelProcessing}>
                {t("payment.processing.cancel", "Cancel and return to form")}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl">
        <button type="button" className="pay-back mb-3 sm:mb-5" onClick={() => navigate("/")}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("payment.back", "Back")}</span>
        </button>

        <form
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          noValidate
          className="grid grid-cols-1 gap-x-12 lg:grid-cols-12 lg:items-start"
        >
          {/* ── Primary Column (Hero Header + Form Controls) ── */}
          <div className="lg:col-span-7 xl:col-span-8">
            <header className="mb-8 mt-1 space-y-4 sm:mb-10 lg:mb-12">
              <p className="pay-eyebrow" data-pay-in>
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                {t("payment.eyebrow", "Make an Impact")}
              </p>
              <h1 className="pay-hero" data-pay-hero>
                <Words text={t("payment.title", "Secure Your Donation")} />
              </h1>
              <p className="pay-lede" data-pay-in>
                {t(
                  "payment.subtitle",
                  "Your contribution directly empowers our mission. Choose a cause, select an amount, and help us drive positive change across the globe."
                )}
              </p>
            </header>

            {/* ── Form fieldset ── */}
            <fieldset disabled={isLoading} className="pay-fs">
            {/* 01 · Cause */}
            <section data-pay-in className="pay-sec" aria-labelledby="pay-cause-h">
              <SectionHead step="01" id="pay-cause-h" title={t("payment.selectCause", "Select a Cause")} />
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className="pay-field pay-press pay-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  aria-controls="pay-cause-list"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {SelectedIcon && <SelectedIcon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />}
                    <span className="truncate">{selectedCauseLabel}</span>
                  </span>
                  <ChevronDown className="pay-chev h-5 w-5" aria-hidden="true" />
                </button>

                <div
                  className="pay-scrim"
                  data-open={menuOpen ? "" : undefined}
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="pay-pop" data-open={menuOpen ? "" : undefined}>
                  <div className="pay-grab sm:hidden" aria-hidden="true" />
                  <p className="pay-pop-title sm:hidden">{t("payment.selectCause", "Select a Cause")}</p>
                  <div
                    id="pay-cause-list"
                    role="listbox"
                    aria-label={t("payment.selectCause", "Select a Cause")}
                    className="pay-list"
                    data-lenis-prevent
                  >
                    {events.map((event) => {
                      const selected = watchedEventId === event._id;
                      return (
                        <button
                          key={event._id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className="pay-opt"
                          onClick={() => {
                            setValue("eventId", event._id);
                            setMenuOpen(false);
                          }}
                        >
                          <span className="truncate">{eventLabel(event)}</span>
                          {selected && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 02 · Who to help */}
            <section data-pay-in className="pay-sec" aria-labelledby="pay-who-h">
              <SectionHead
                step="02"
                id="pay-who-h"
                title={t("payment.selectClassification", "Choose Who to Help")}
                hint={t(
                  "payment.selectCauseDesc",
                  "Earmark your gift for a family group, or leave it general so we direct it where it's needed most."
                )}
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="pay-tile pay-press col-span-2 items-center gap-3"
                  data-on={!watchedClassification ? "" : undefined}
                  aria-pressed={!watchedClassification}
                  onClick={() => setValue("familyClassification", null, { shouldValidate: true })}
                >
                  <span className={cn("pay-ico", !watchedClassification && "!bg-primary text-primary-foreground")}>
                    <Globe2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 pr-6">
                    <span className="block text-sm font-semibold">{t("payment.generalCause", "Where Most Needed")}</span>
                    <span className="pay-sub mt-0.5 block">
                      {t("payment.generalCauseDesc", "Directed to the highest-priority families")}
                    </span>
                  </span>
                  <span className="pay-check" aria-hidden="true"><Check className="h-3 w-3" strokeWidth={3} /></span>
                </button>

                {CAUSE_CLASSIFICATIONS.map((c) => {
                  const Icon = c.icon;
                  const active = watchedClassification === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      className="pay-tile pay-press flex-col gap-3 sm:flex-row sm:items-start"
                      data-on={active ? "" : undefined}
                      aria-pressed={active}
                      onClick={() => setValue("familyClassification", c.value as string, { shouldValidate: true })}
                    >
                      <span className={cn("pay-ico", active ? `${c.dot} text-white` : c.accent)}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{t(c.label)}</span>
                        <span className="pay-sub mt-0.5 line-clamp-2 block">{t(c.descKey, c.desc)}</span>
                      </span>
                      <span className="pay-check" aria-hidden="true"><Check className="h-3 w-3" strokeWidth={3} /></span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 03 · Amount */}
            <section data-pay-in ref={amountRef} className="pay-sec" aria-labelledby="pay-amount-h">
              <SectionHead step="03" id="pay-amount-h" title={t("payment.selectAmount", "Donation Amount")} />

              <div className="mb-7">
                <p className="pay-figure" aria-live="polite" aria-atomic="true">
                  <span className="pay-cur" aria-hidden="true">$</span>
                  <span className="sr-only">$</span>
                  {formatMoney(displayAmount)}
                </p>
                <p className="pay-dim mt-2">{amountCaption}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PRESET_AMOUNTS.map((amount) => {
                  const active = !customActive && selectedAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      className="pay-tile pay-press pay-chip"
                      data-on={active ? "" : undefined}
                      aria-pressed={active}
                      onClick={() => pickPreset(amount)}
                    >
                      <span className="pay-chip-amt">${amount}</span>
                      <span className="pay-sub">{presetCaption(amount)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                <label htmlFor="pay-custom" className="pay-label">
                  {t("payment.customAmountLabel", "Or enter a custom amount")}
                </label>
                <div className="relative">
                  <span className="pay-adorn left-4 text-xl font-semibold" aria-hidden="true">$</span>
                  <input
                    id="pay-custom"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    enterKeyHint="done"
                    placeholder={t("payment.customPlaceholder", "0.00")}
                    value={customText}
                    onChange={onCustomChange}
                    data-on={customActive ? "" : undefined}
                    aria-invalid={!!errors.customAmount}
                    aria-describedby={errors.customAmount ? "pay-custom-err" : undefined}
                    className="pay-field pay-field-pre"
                  />
                </div>
                {errors.customAmount && (
                  <p id="pay-custom-err" role="alert" className="pay-err">{String(errors.customAmount.message)}</p>
                )}
              </div>
            </section>

            {/* 04 · Payment method */}
            <section data-pay-in className="pay-sec" aria-labelledby="pay-method-h">
              <SectionHead step="04" id="pay-method-h" title={t("payment.paymentMethod", "Payment Method")} />

              <div role="radiogroup" aria-labelledby="pay-method-h" className="grid gap-3 sm:grid-cols-2">
                {methods.map((m) => {
                  const on = method === m.value;
                  const Icon = m.icon;
                  return (
                    <label
                      key={m.value}
                      className="pay-tile pay-press items-center gap-4"
                      data-on={on ? "" : undefined}
                    >
                      <input
                        type="radio"
                        name="pay-method"
                        value={m.value}
                        checked={on}
                        onChange={() => setValue("paymentMethod", m.value)}
                        className="sr-only"
                      />
                      <span className={cn("pay-ico !h-12 !w-12 !rounded-xl", on ? m.tint : "text-muted-foreground")}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold">{m.title}</span>
                        <span className="pay-sub mt-0.5 block text-sm">{m.sub}</span>
                      </span>
                      <span className="pay-radio" aria-hidden="true"><i /></span>
                    </label>
                  );
                })}
              </div>

              <input type="hidden" {...register("paymentMethod")} />

              <div className="mt-6">
                {method === "card" ? (
                  <div key="card" className="pay-panel space-y-6">
                    <CardPreview number={watchedCardNumber} expiry={watchedExpiry} />

                    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                      <div className="col-span-2">
                        <label htmlFor="pay-cardnum" className="pay-label">{t("payment.cardNumber", "Card Number")}</label>
                        <div className="relative">
                          <input
                            id="pay-cardnum"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            placeholder={t("payment.cardPlaceholder", "0000 0000 0000 0000")}
                            aria-invalid={!!errors.cardNumber}
                            className="pay-field pay-field-end"
                            {...register("cardNumber")}
                          />
                          <Lock className="pay-adorn right-4 h-5 w-5" aria-hidden="true" />
                        </div>
                        {errors.cardNumber && <p role="alert" className="pay-err">{String(errors.cardNumber.message)}</p>}
                      </div>

                      <div>
                        <label htmlFor="pay-exp" className="pay-label">{t("payment.expiry", "Expiry Date")}</label>
                        <input
                          id="pay-exp"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          placeholder={t("payment.expiryPlaceholder", "MM / YY")}
                          aria-invalid={!!errors.expiryDate}
                          className="pay-field"
                          {...register("expiryDate")}
                        />
                        {errors.expiryDate && <p role="alert" className="pay-err">{String(errors.expiryDate.message)}</p>}
                      </div>

                      <div>
                        <label htmlFor="pay-cvv" className="pay-label">{t("payment.cvv", "CVV")}</label>
                        <input
                          id="pay-cvv"
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          enterKeyHint="done"
                          placeholder={t("payment.cvvPlaceholder", "***")}
                          aria-invalid={!!errors.cvv}
                          className="pay-field"
                          {...register("cvv")}
                        />
                        {errors.cvv && <p role="alert" className="pay-err">{String(errors.cvv.message)}</p>}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key="telebirr" className="pay-panel">
                    <label htmlFor="pay-phone" className="pay-label">{t("payment.telebirrPhone", "Telebirr Phone Number")}</label>
                    <Controller
                      name="telebirrPhone"
                      control={control}
                      render={({ field }) => (
                        <input
                          id="pay-phone"
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          enterKeyHint="done"
                          placeholder="09XXXXXXXX"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(normalizeEthiopianPhone(e.target.value))}
                          aria-invalid={!!errors.telebirrPhone}
                          className="pay-field"
                        />
                      )}
                    />
                    <p className="pay-sub mt-2">
                      {t("payment.telebirrHint", "Use the number linked to your Telebirr wallet.")}
                    </p>
                    {errors.telebirrPhone && (
                      <p role="alert" className="pay-err">{String(errors.telebirrPhone.message)}</p>
                    )}
                  </div>
                )}
              </div>
            </section>
            {/* Trust + legal sit under the card fields, not in the sticky rail */}
            <div data-pay-in className="pay-sec">
              <div className="pay-secure !mt-0">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider">{t("payment.secureTitle", "Secure Transaction")}</p>
                  <p className="pay-sub mt-0.5">{t("payment.secureDesc", "256-bit SSL encryption protects your data.")}</p>
                </div>
              </div>
              <p className="pay-legal">
                {t("payment.legal", "By completing this donation, you agree to our Terms of Service and Privacy Policy.")}
              </p>
            </div>
          </fieldset>
        </div>

        {/* ── Summary column ── */}
        {/* ── Summary rail (desktop only). The aside stretches the full row so the receipt has room to travel. ── */}
        <aside className="hidden lg:col-span-5 lg:block lg:self-stretch xl:col-span-4">
          <div className="pay-receipt lg:mt-10">
              <div className="px-7 pb-5 pt-7">
                <h3 className="pay-h3">{t("payment.summaryTitle", "Donation Summary")}</h3>
              </div>
              <div className="px-7 pb-7">{summaryRows}</div>
              <div className="pay-tear" aria-hidden="true" />
              <div className="px-7 pb-7 pt-6">
                <div className="pay-row mb-6" style={{ alignItems: "flex-end" }}>
                  <span className="pay-dim font-semibold" style={{ color: "hsl(var(--foreground))" }}>
                    {t("payment.total", "Total Amount")}
                  </span>
                  <span className="pay-total">${totalAmount.toFixed(2)}</span>
                </div>
                {submitButton}
              </div>
            </div>

            {/* <div className="pay-secure">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold uppercase tracking-wider">{t("payment.secureTitle", "Secure Transaction")}</p>
                <p className="pay-sub mt-0.5">{t("payment.secureDesc", "256-bit SSL encryption protects your data.")}</p>
              </div>
            </div> */}

            {/* <p className="pay-legal">
              {t("payment.legal", "By completing this donation, you agree to our Terms of Service and Privacy Policy.")}
            </p> */}
          </aside>

          {/* ── Mobile action bar (lives outside the animated blocks so `fixed` stays viewport-relative) ── */}
          <div className="pay-bar lg:hidden" data-hidden={keyboardOpen ? "" : undefined}>
            <div id="pay-bar-detail" className="pay-bar-detail" data-open={summaryOpen ? "" : undefined} aria-hidden={!summaryOpen}>
              <div>
                <div className="pb-4 pt-1">{summaryRows}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="pay-bar-total pay-press"
                aria-expanded={summaryOpen}
                aria-controls="pay-bar-detail"
                onClick={() => setSummaryOpen((o) => !o)}
              >
                <span className="pay-sub truncate max-w-full">{t("payment.total", "Total Amount")}</span>
                <span className="flex min-w-0 max-w-full items-center gap-1">
                  <span className="pay-bar-amt" data-tier={amountTier}>
                    ${totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <ChevronDown
                    className="pay-chev h-4 w-4 shrink-0"
                    style={{ transform: summaryOpen ? "rotate(180deg)" : undefined }}
                    aria-hidden="true"
                  />
                </span>
              </button>
              <div className="min-w-0 flex-1">{submitButton}</div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Payment1;