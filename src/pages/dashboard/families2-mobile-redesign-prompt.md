# Mobile-Responsive Redesign Brief: Families1.tsx → Families2.tsx

## Mission

`Families1.tsx` is our Awwwards-caliber desktop admin page for managing registered aid families — but it's 100% desktop-only right now. Build **Families2.tsx**: a single, unified component that keeps every bit of the existing desktop polish intact while giving mobile users an equally premium, buttery-smooth, touch-native experience. A mobile user should never feel like they got the "lite" version.

## Required tooling — use all three

1. **ui-ux pro max skill** — apply it to every design decision below, especially the touch-interaction patterns that have no desktop equivalent to copy from (bottom sheets, swipe actions, long-press menus, thumb-zone layout).
2. **Graphify** — before touching anything, read the codebase graph already generated for this project directory. Map how `Families1.tsx` connects to `RegistrationStatusBadge`, `FamilyClassificationBadge`, `QuickFamilyRegistrationModal`, `ImportFamiliesModal`, `sidebarCollapsedStore`, `familyApi`/`dashboardApi`, and the `Family`/`FamilyFilters` types — so `Families2.tsx` integrates cleanly without breaking any contract.
3. **Awwwards-todo-list MCP** — pull mobile interaction/micro-interaction references from it (best-in-class mobile admin tables, bottom sheets, swipe patterns) and check the finished implementation against whatever checklist it surfaces before calling this done.

## What you're starting from

The current `Families1.tsx` is in this project — read it directly. Notably it contains:

- A CSS-grid "table" with 7–8 columns (checkbox, family, code, status, classification, urgency, an optional "Registered" date column, actions) — this whole paradigm assumes a wide viewport.
- `ExpandableClassificationCard`: a GSAP FLIP modal that animates from a small ribbon-segment trigger to a fixed ~600px-wide centered dialog, with staggered item reveals and count-up numbers.
- Two floating "dock" bars (bulk-selection dock and right-click context dock) that both rely on a GSAP sliding hover-pill effect (`handleDockItemHover`/`handleDockMouseLeave`) — pure mouse-hover, no touch equivalent exists yet.
- Row actions that are `opacity-0 group-hover:opacity-100` (hover-to-reveal) — invisible on a device with no hover state.
- A right-click (`onContextMenu`) context menu — no touch equivalent.
- A verify `AlertDialog` with expandable per-classification member-assignment checklists (`sm:grid-cols-2`).
- An `isSidebarCollapsed`-driven column count (via `useSyncExternalStore`) — proof a "columns adapt to available space" pattern already exists in this codebase; generalize it into true viewport-based responsiveness instead of inventing a parallel system.

## Why "just add Tailwind breakpoints" won't work

Every interactive system above is either hover-dependent or assumes desktop-scale horizontal space. A cosmetic responsive pass leaves mobile users with invisible row actions, an unreachable context menu, and a table that's unreadable or requires horizontal scrolling per row. This needs real interaction redesign, not just a resize.

## Mobile design mandate

Treat parity with desktop as the bar, not an approximation of it:

- **Family table → card list.** Below the table breakpoint, each family becomes a stacked, tappable card carrying the same information density (name, head, member count, code, status, classification, urgency, date) with the same visual hierarchy and badge styling already established. Selection mode toggles a leading checkbox — don't lose bulk-select.
- **Hover-pill docks → touch-native action surface.** Replace the hover-pill sliding background with pressed/active states sized for thumbs (≥44×44px targets). Consider anchoring the bulk/context dock as a full-width bottom action bar or sheet instead of a floating pill on narrow screens — your call, guided by the ui-ux pro max skill and whatever the Awwwards MCP surfaces.
- **Hover-to-reveal row actions → always-visible or tap-to-reveal.** Never gate an action behind a hover state on touch.
- **Right-click context menu → long-press.** Long-press a card to summon the same actions (View / Support / Verify / Edit / Delete) the desktop dropdown and context dock expose today.
- **The FLIP classification modal → mobile-native sheet.** The fixed 600px-wide centered-dialog math needs a real mobile branch — most likely a bottom sheet that still preserves the FLIP-from-trigger motion, staggered item reveals, and count-up animations. Don't let it just render awkwardly inside a phone-width viewport.
- **Verify dialog → full-height sheet.** Keep the existing single-column collapse of the member grid (already works via `sm:grid-cols-2`), but make the dialog a full-height, comfortably scrollable sheet with a sticky footer so Cancel/Confirm stay thumb-reachable.
- **Header + toolbar → collapse, don't crowd.** Five header buttons plus the title, a search input, and two selects will not fit a 375px screen. Collapse secondary actions into an overflow affordance and/or condense filters into a single "Filters" trigger (with an active-count badge) that opens a sheet.
- **Impact Ribbon** already scrolls horizontally with hidden scrollbars — keep that, but add scroll-snap and confirm it reads as an intentional stat carousel, not an accident.

## Responsive architecture requirements

- One component, fluid across breakpoints — not two UIs stitched together. Resizing across the table↔card threshold (dev tools resize, foldables, tablet rotation) must never look broken or half-migrated at any intermediate width.
- Use standard Tailwind breakpoints as the default frame (sm 640 / md 768 / lg 1024 / xl 1280), but defer to the ui-ux pro max skill's judgment if it recommends different cut points for this specific layout.
- Extend/generalize the existing `sidebarCollapsedStore`-driven column logic rather than bolting on an unrelated second responsive system.

## Technical constraints

- Same stack: React + TypeScript, GSAP, `@tanstack/react-query`, `react-router-dom`, `react-i18next`, `lucide-react`, the existing shadcn-style `@/components/ui/*` primitives.
- Preserve all business logic as-is (data fetching, mutations, classification computation, bulk actions, CSV export, verify flow) — this is an interaction/presentation redesign, not a logic rewrite.
- Respect `prefers-reduced-motion` on every new animation, exactly as the current file already does.
- Keep and extend the accessibility that's already there (`role="dialog"`, `aria-modal`, `aria-labelledby`, focus management on open/close) into the new mobile surfaces (sheets, long-press menus).
- Mobile devices are less powerful — favor `transform`/`opacity`-only GSAP animations, and keep the count of concurrent animated elements reasonable on lower-end hardware.

## Deliverable

- New file: **`Families2.tsx`**, same directory as `Families1.tsx`.
- **Do not modify or delete `Families1.tsx`** — it stays exactly as-is.
- `Families2.tsx` is a complete, self-contained, drop-in page component: desktop experience preserved/enhanced + new mobile experience, as one responsive component, not a fork.
- If `QuickFamilyRegistrationModal` or `ImportFamiliesModal` turn out to have hard desktop-only assumptions that would break the mobile flow, flag it and propose the minimal fix — but the primary scope is `Families2.tsx` itself.

## Process

1. Briefly outline your responsive architecture plan (breakpoint strategy, table→card decision, dock/modal mobile adaptations) before writing full code.
2. Build it.
3. Self-review against: touch targets ≥44px · zero hover-only affordances · animations respect reduced-motion and stay GPU-cheap · considered at 375 / 390 / 430 / 768 / 1024 / 1280 / 1536px · all business logic intact · `Families1.tsx` untouched · Graphify-mapped integrations still hold · checked against the Awwwards MCP checklist.
