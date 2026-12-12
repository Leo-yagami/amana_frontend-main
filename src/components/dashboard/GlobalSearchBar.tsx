// // src/components/dashboard/GlobalSearchBar.tsx
// import { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Search, X, Loader2, SearchX, Users, HandHeart, DollarSign, Megaphone } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { Button } from "@/components/ui/button";

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   subtitle: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// // ---------------------------------------------------------------------------
// // Tunables — the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 350;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };

// // ---------------------------------------------------------------------------
// // Module-level cache — survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Small debounce hook
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: [d.donorType, d.totalDonated ? formatCurrency(d.totalDonated) : null]
//       .filter(Boolean)
//       .join(" · "),
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: `${donorName} — ${formatCurrency(don.amount, don.currency)}`,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// const CATEGORY_META: Record<
//   CategoryKey,
//   { labelKey: string; fallbackLabel: string; icon: typeof Users; iconColor: string; iconBg: string }
// > = {
//   families: { labelKey: "dashboard.search.families", fallbackLabel: "Families", icon: Users, iconColor: "text-primary", iconBg: "bg-primary/10" },
//   donors: { labelKey: "dashboard.search.donors", fallbackLabel: "Donors", icon: HandHeart, iconColor: "text-success", iconBg: "bg-success/10" },
//   events: { labelKey: "dashboard.search.events", fallbackLabel: "Events", icon: Megaphone, iconColor: "text-info", iconBg: "bg-info/10" },
//   donations: { labelKey: "dashboard.search.donations", fallbackLabel: "Donations", icon: DollarSign, iconColor: "text-warning", iconBg: "bg-warning/10" },
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (text == null) return null;
//   if (!query.trim()) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(query.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <span className="text-primary font-semibold">{text.slice(idx, idx + query.length)}</span>
//       {text.slice(idx + query.length)}
//     </>
//   );
// }

// // ---------------------------------------------------------------------------
// // Shared results list — rendered by both the desktop dropdown and the
// // mobile full-screen sheet so the two surfaces can't drift apart.
// // ---------------------------------------------------------------------------
// interface SearchResultsListProps {
//   results: CategorizedResults;
//   flatResults: NormalizedResult[];
//   activeIndex: number;
//   onHoverIndex: (index: number) => void;
//   onSelect: (result: NormalizedResult) => void;
//   query: string;
//   isLoading: boolean;
//   showHint: boolean;
//   showEmpty: boolean;
//   dense?: boolean;
// }

// function SearchResultsList({
//   results,
//   flatResults,
//   activeIndex,
//   onHoverIndex,
//   onSelect,
//   query,
//   isLoading,
//   showHint,
//   showEmpty,
//   dense = false,
// }: SearchResultsListProps) {
//   const { t } = useTranslation();
//   const rowPadding = dense ? "py-2.5" : "py-3";

//   if (showHint) {
//     return (
//       <p className="px-3 py-4 text-sm text-muted-foreground text-center">
//         {t("dashboard.search.minChars", `Keep typing (${MIN_QUERY_LENGTH}+ characters)...`)}
//       </p>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="p-3 space-y-3">
//         {[...Array(3)].map((_, i) => (
//           <div key={i} className="h-4 w-3/4 rounded bg-muted animate-pulse" />
//         ))}
//       </div>
//     );
//   }

//   if (showEmpty) {
//     return (
//       <div className="px-3 py-6 text-center">
//         <SearchX className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
//         <p className="text-sm text-muted-foreground">
//           {t("dashboard.search.noResults", `No results for "${query}"`)}
//         </p>
//       </div>
//     );
//   }

//   return (
//     <>
//       {CATEGORY_ORDER.map((cat) => {
//         const items = results[cat];
//         if (items.length === 0) return null;
//         const meta = CATEGORY_META[cat];
//         const Icon = meta.icon;

//         return (
//           <div key={cat}>
//             <div className="px-3 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
//               {t(meta.labelKey, meta.fallbackLabel)}
//             </div>
//             {items.map((item) => {
//               const flatIdx = flatResults.findIndex((r) => r.id === item.id && r.category === item.category);
//               const isActive = flatIdx === activeIndex;
//               return (
//                 <button
//                   key={`${item.category}-${item.id}`}
//                   id={`search-option-${item.id}`}
//                   role="option"
//                   aria-selected={isActive}
//                   onMouseEnter={() => onHoverIndex(flatIdx)}
//                   onClick={() => onSelect(item)}
//                   className={`w-full flex items-start gap-3 px-3 ${rowPadding} text-left transition-colors ${
//                     isActive ? "bg-muted" : "hover:bg-muted/60"
//                   }`}
//                 >
//                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${meta.iconBg}`}>
//                     <Icon className={`w-4 h-4 ${meta.iconColor}`} />
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <p className="text-sm font-medium text-foreground truncate">
//                       <HighlightedText text={item.title} query={query} />
//                     </p>
//                     {item.subtitle && (
//                       <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
//                     )}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         );
//       })}
//     </>
//   );
// }

// // ---------------------------------------------------------------------------
// // Main component
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();

//   const [query, setQuery] = useState("");
//   const [isOpen, setIsOpen] = useState(false);
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [results, setResults] = useState<CategorizedResults>(EMPTY_RESULTS);
//   const [activeIndex, setActiveIndex] = useState(0);

//   const inputRef = useRef<HTMLInputElement>(null);
//   const mobileInputRef = useRef<HTMLInputElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const abortControllerRef = useRef<AbortController | null>(null);
//   const requestIdRef = useRef(0);

//   const debouncedQuery = useDebouncedValue(query.trim(), DEBOUNCE_MS);

//   const flatResults = useMemo(
//     () => CATEGORY_ORDER.flatMap((cat) => results[cat]),
//     [results]
//   );

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setResults(EMPTY_RESULTS);
//       setIsLoading(false);
//       return;
//     }

//     const cached = getCached(debouncedQuery);
//     if (cached) {
//       setResults(cached);
//       setIsLoading(false);
//       return;
//     }

//     abortControllerRef.current?.abort();
//     const controller = new AbortController();
//     abortControllerRef.current = controller;
//     const thisRequestId = ++requestIdRef.current;

//     setIsLoading(true);

//     const params = { search: debouncedQuery, limit: RESULTS_PER_CATEGORY };

//     Promise.allSettled([
//       familyApi.getAll(params as any),
//       donorApi.getAll(params as any),
//       eventApi.getAll(params as any),
//       donationApi.getAll(params as any), // requires `search` added to DonationFilters
//     ]).then(([familiesRes, donorsRes, eventsRes, donationsRes]) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = {
//         families: familiesRes.status === "fulfilled" ? unwrapList<Family>(familiesRes.value.data).map(mapFamily) : [],
//         donors: donorsRes.status === "fulfilled" ? unwrapList<Donor>(donorsRes.value.data).map(mapDonor) : [],
//         events: eventsRes.status === "fulfilled" ? unwrapList<Event>(eventsRes.value.data).map(mapEvent) : [],
//         donations: donationsRes.status === "fulfilled" ? unwrapList<Donation>(donationsRes.value.data).map(mapDonation) : [],
//       };

//       setCached(debouncedQuery, next);
//       setResults(next);
//       setIsLoading(false);
//       setActiveIndex(0);
//     });

//     return () => controller.abort();
//   }, [debouncedQuery]);

//   // --- Outside click closes the desktop dropdown only; the mobile sheet
//   // is full-bleed so there's no "outside" — it closes via its own X/Escape.
//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
//         setIsOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   // --- Cmd/Ctrl+K focuses the desktop input from anywhere ---------------
//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         inputRef.current?.focus();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, []);

//   // --- Lock body scroll while the mobile sheet is open -------------------
//   useEffect(() => {
//     if (mobileOpen) {
//       document.body.style.overflow = "hidden";
//       return () => {
//         document.body.style.overflow = "";
//       };
//     }
//   }, [mobileOpen]);

//   const closeSearch = useCallback(() => {
//     setIsOpen(false);
//     setMobileOpen(false);
//     inputRef.current?.blur();
//     mobileInputRef.current?.blur();
//   }, []);

//   const handleSelect = useCallback(
//     (result: NormalizedResult) => {
//       navigate(result.route);
//       setQuery("");
//       closeSearch();
//     },
//     [navigate, closeSearch]
//   );

//   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     const searchActive = isOpen || mobileOpen;
//     if (!searchActive || flatResults.length === 0) {
//       if (e.key === "Escape") closeSearch();
//       return;
//     }
//     if (e.key === "ArrowDown") {
//       e.preventDefault();
//       setActiveIndex((i) => Math.min(i + 1, flatResults.length - 1));
//     } else if (e.key === "ArrowUp") {
//       e.preventDefault();
//       setActiveIndex((i) => Math.max(i - 1, 0));
//     } else if (e.key === "Enter") {
//       e.preventDefault();
//       const target = flatResults[activeIndex];
//       if (target) handleSelect(target);
//     } else if (e.key === "Escape") {
//       closeSearch();
//     }
//   };

//   const handleClear = () => {
//     setQuery("");
//     setResults(EMPTY_RESULTS);
//     inputRef.current?.focus();
//   };

//   const showHint = query.trim().length > 0 && query.trim().length < MIN_QUERY_LENGTH;
//   const showEmpty = !isLoading && !showHint && debouncedQuery.length >= MIN_QUERY_LENGTH && flatResults.length === 0;
//   const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
//   const activeDescendant = flatResults[activeIndex] ? `search-option-${flatResults[activeIndex].id}` : undefined;

//   return (
//     <>
//       {/* Desktop dropdown */}
//       <div ref={containerRef} className={`relative hidden md:flex items-center flex-1 max-w-md ${className}`}>
//         {/* <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 w-full transition-shadow focus-within:ring-2 focus-within:ring-ring"> */}
//         {/* <div className="flex h-11 w-full items-center gap-2 rounded-full bg-muted px-4 transition-shadow focus-within:ring-2 focus-within:ring-ring focus-within:transition-none"> */}
//         <div className="flex h-9 w-full items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,box-shadow] duration-150 hover:bg-foreground/[0.07] focus-within:bg-foreground/[0.07] focus-within:ring-2 focus-within:ring-ring focus-within:transition-none">
//           <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={isOpen}
//             aria-controls="global-search-listbox"
//             aria-activedescendant={activeDescendant}
//             value={query}
//             onChange={(e) => {
//               setQuery(e.target.value);
//               setIsOpen(true);
//             }}
//             onFocus={() => setIsOpen(true)}
//             onKeyDown={handleKeyDown}
//             placeholder={t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//             className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground"
//           />
//           {isLoading && <Loader2 className="w-4 h-4 text-muted-foreground animate-spin flex-shrink-0" />}
//           {!isLoading && query && (
//             <button
//               onClick={handleClear}
//               className="flex-shrink-0 text-muted-foreground hover:text-foreground"
//               aria-label={t("dashboard.search.clear", "Clear search")}
//             >
//               <X className="w-4 h-4" />
//             </button>
//           )}
//           {!isLoading && !query && (
//             // <kbd className="hidden lg:inline-flex items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground flex-shrink-0">
//             //   {isMac ? "⌘" : "Ctrl"}K
//             // </kbd>
//             <span className="hidden lg:inline-flex flex-shrink-0 items-center gap-1" aria-hidden="true">
//               <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
//                 {isMac ? "⌘" : "Ctrl"}
//               </kbd>
//               <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">K</kbd>
//             </span>
//           )}
//         </div>

//         <div
//           id="global-search-listbox"
//           role="listbox"
//           // className={`absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-popover text-popover-foreground shadow-xl transition-all duration-150 ease-out motion-reduce:transition-none ${
//           className={`absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-popover text-popover-foreground shadow-xl transition-[opacity,transform,visibility] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${ 
//             isOpen && query.trim().length > 0
//               ? "opacity-100 translate-y-0 visible"
//               : "opacity-0 -translate-y-1 invisible pointer-events-none"
//           }`}
//         >
//           <SearchResultsList
//             results={results}
//             flatResults={flatResults}
//             activeIndex={activeIndex}
//             onHoverIndex={setActiveIndex}
//             onSelect={handleSelect}
//             query={debouncedQuery}
//             isLoading={isLoading}
//             showHint={showHint}
//             showEmpty={showEmpty}
//             dense
//           />
//         </div>
//       </div>

//       {/* Mobile trigger + full-screen sheet */}
//       {/* <div className="md:hidden">
//         <Button
//           variant="ghost"
//           size="icon"
//           className="h-10 w-10"
//           onClick={() => {
//             setMobileOpen(true);
//             requestAnimationFrame(() => mobileInputRef.current?.focus());
//           }}
//           aria-label={t("dashboard.search.open", "Search")}
//         >
//           <Search className="w-4 sm:w-5 h-4 sm:h-5" />
//         </Button> */}
//         {/* <div className="md:hidden">
//           <button
//             onClick={() => {
//               setMobileOpen(true);
//               requestAnimationFrame(() => mobileInputRef.current?.focus());
//             }}
//             aria-label={t("dashboard.search.open", "Search")}
//             className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//           >
//             <Search className="w-4 h-4" />
//           </button>

//         {mobileOpen && (
//           <div className="fixed inset-0 z-[100] bg-background flex flex-col animate-in fade-in slide-in-from-top-4 duration-200">
//             <div className="flex items-center gap-2 p-3 border-b border-border">
//               <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1">
//                 <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
//                 <input
//                   ref={mobileInputRef}
//                   type="text"
//                   role="combobox"
//                   aria-expanded={mobileOpen}
//                   aria-controls="global-search-listbox-mobile"
//                   aria-activedescendant={activeDescendant}
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   onKeyDown={handleKeyDown}
//                   placeholder={t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//                   className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground"
//                 />
//                 {isLoading && <Loader2 className="w-4 h-4 text-muted-foreground animate-spin flex-shrink-0" />}
//               </div>
//               <button
//                 onClick={closeSearch}
//                 className="flex-shrink-0 p-2 rounded-full hover:bg-muted text-muted-foreground"
//                 aria-label={t("dashboard.search.close", "Close search")}
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>
//             <div id="global-search-listbox-mobile" className="flex-1 overflow-y-auto" role="listbox">
//               <SearchResultsList
//                 results={results}
//                 flatResults={flatResults}
//                 activeIndex={activeIndex}
//                 onHoverIndex={setActiveIndex}
//                 onSelect={handleSelect}
//                 query={debouncedQuery}
//                 isLoading={isLoading}
//                 showHint={showHint}
//                 showEmpty={showEmpty}
//               />
//             </div>
//           </div>
//         )}
//       </div> */}

//       {/* Mobile trigger + full-screen sheet */}
// <div className="md:hidden">
//   <button
//     onClick={() => {
//       setMobileOpen(true);
//       requestAnimationFrame(() => mobileInputRef.current?.focus());
//     }}
//     aria-label={t("dashboard.search.open", "Search")}
//     // className="flex items-center gap-2 bg-muted rounded-lg px-3 h-10 w-28 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//     // className="flex items-center gap-2 bg-muted rounded-full px-4 h-10 w-28 transition-[background-color,transform] duration-150 hover:bg-muted/70 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//     className="flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//   >
//     <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
//     <span className="text-sm text-muted-foreground truncate">
//       {t("dashboard.search.mobileTrigger", "Search")}
//     </span>
//   </button>

//   {mobileOpen && (
//     <div className="fixed inset-0 z-[100] bg-background flex flex-col animate-in fade-in slide-in-from-top-4 duration-200">
//       <div className="flex items-center gap-2 p-3 border-b border-border">
//         <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1">
//           <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
//           <input
//             ref={mobileInputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={mobileOpen}
//             aria-controls="global-search-listbox-mobile"
//             aria-activedescendant={activeDescendant}
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//             onKeyDown={handleKeyDown}
//             placeholder={t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//             className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground"
//           />
//           {isLoading && <Loader2 className="w-4 h-4 text-muted-foreground animate-spin flex-shrink-0" />}
//         </div>
//         <button
//           onClick={closeSearch}
//           className="flex-shrink-0 p-2 rounded-full hover:bg-muted text-muted-foreground"
//           aria-label={t("dashboard.search.close", "Close search")}
//         >
//           <X className="w-5 h-5" />
//         </button>
//       </div>
//       <div id="global-search-listbox-mobile" className="flex-1 overflow-y-auto" role="listbox">
//         <SearchResultsList
//           results={results}
//           flatResults={flatResults}
//           activeIndex={activeIndex}
//           onHoverIndex={setActiveIndex}
//           onSelect={handleSelect}
//           query={debouncedQuery}
//           isLoading={isLoading}
//           showHint={showHint}
//           showEmpty={showEmpty}
//         />
//       </div>
//     </div>
//   )}
// </div>
//     </>
//   );
// };

// export default GlobalSearchBar;

// src/components/dashboard/GlobalSearchBar.tsx
// import { useState, useEffect, useRef, useMemo, useCallback, useId } from "react";
// import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
// import { createPortal } from "react-dom";
// import { useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Search, X, Loader2, SearchX, Users, HandHeart, DollarSign, Megaphone, CornerDownLeft } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles the palette from anywhere. It's keyboard-initiated and used
//      constantly, so the palette has NO enter/exit animation and no list transitions.
//    · Empty query shows Recent (records you opened this tab) and Jump to (sections you
//      have permission for). Typing searches families, donors, events and donations.
//    · One surface for desktop and phones (centered card ≥768px, full-screen below).
//    · Rendered in a portal: the header's intro animation puts a transform on its
//      wrappers, which would otherwise pin a `fixed` overlay inside the header.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   subtitle: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// /** One selectable line in the palette (a search result, a recent record or a jump link). */
// interface PaletteRow {
//   key: string;
//   category: CategoryKey;
//   title: string;
//   subtitle: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   label: string;
//   rows: PaletteRow[];
// }

// // ---------------------------------------------------------------------------
// // Tunables — the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// /** Sections you can jump straight to from an empty palette (same routes + permissions as the rail). */
// const JUMP_LINKS: { category: CategoryKey; route: string; permission: string }[] = [
//   { category: "families", route: "/dashboard/families", permission: "families:read" },
//   { category: "donors", route: "/dashboard/donors", permission: "donors:read" },
//   { category: "donations", route: "/dashboard/donations", permission: "donations:read" },
//   { category: "events", route: "/dashboard/events", permission: "events:read" },
// ];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };

// // ---------------------------------------------------------------------------
// // Module-level cache — survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------
// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// // ---------------------------------------------------------------------------
// // Small debounce hook
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: [d.donorType, d.totalDonated ? formatCurrency(d.totalDonated) : null]
//       .filter(Boolean)
//       .join(" · "),
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: `${donorName} — ${formatCurrency(don.amount, don.currency)}`,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// const CATEGORY_META: Record<
//   CategoryKey,
//   { labelKey: string; fallbackLabel: string; icon: typeof Users; iconColor: string; iconBg: string }
// > = {
//   families: { labelKey: "dashboard.search.families", fallbackLabel: "Families", icon: Users, iconColor: "text-primary", iconBg: "bg-primary/10" },
//   donors: { labelKey: "dashboard.search.donors", fallbackLabel: "Donors", icon: HandHeart, iconColor: "text-success", iconBg: "bg-success/10" },
//   events: { labelKey: "dashboard.search.events", fallbackLabel: "Events", icon: Megaphone, iconColor: "text-info", iconBg: "bg-info/10" },
//   donations: { labelKey: "dashboard.search.donations", fallbackLabel: "Donations", icon: DollarSign, iconColor: "text-warning", iconBg: "bg-warning/10" },
// };

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (text == null) return null;
//   if (!query.trim()) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(query.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <span className="font-semibold text-primary">{text.slice(idx, idx + query.length)}</span>
//       {text.slice(idx + query.length)}
//     </>
//   );
// }

// const Kbd = ({ children }: { children: ReactNode }) => (
//   <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground">
//     {children}
//   </kbd>
// );

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// function SearchPalette({ onClose }: { onClose: () => void }) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const uid = useId();
//   const listId = `${uid}-list`;

//   const [query, setQuery] = useState("");
//   const [results, setResults] = useState<CategorizedResults>(EMPTY_RESULTS);
//   const [isLoading, setIsLoading] = useState(false);
//   /** which (lower-cased) query `results` belong to; "" when there's nothing to show */
//   const [resultsFor, setResultsFor] = useState("");
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [recent] = useState<NormalizedResult[]>(readRecent);

//   const inputRef = useRef<HTMLInputElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const requestIdRef = useRef(0);
//   /** true while the last move came from the keyboard: only then do we scroll the active row into view */
//   const keyboardNavRef = useRef(false);

//   const q = query.trim();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** the results on screen belong to what's currently typed (no one-frame "No results" flash between debounce and fetch) */
//   const settled = debouncedQuery === q && resultsFor === q.toLowerCase();

//   // focus in, lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setResults(EMPTY_RESULTS);
//       setResultsFor("");
//       setIsLoading(false);
//       return;
//     }

//     const key = debouncedQuery.toLowerCase();
//     const cached = getCached(key);
//     if (cached) {
//       setResults(cached);
//       setResultsFor(key);
//       setIsLoading(false);
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     setIsLoading(true);

//     const params = { search: debouncedQuery, limit: RESULTS_PER_CATEGORY };

//     Promise.allSettled([
//       familyApi.getAll(params as any),
//       donorApi.getAll(params as any),
//       eventApi.getAll(params as any),
//       donationApi.getAll(params as any), // requires `search` added to DonationFilters
//     ]).then(([familiesRes, donorsRes, eventsRes, donationsRes]) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = {
//         families: familiesRes.status === "fulfilled" ? unwrapList<Family>(familiesRes.value.data).map(mapFamily) : [],
//         donors: donorsRes.status === "fulfilled" ? unwrapList<Donor>(donorsRes.value.data).map(mapDonor) : [],
//         events: eventsRes.status === "fulfilled" ? unwrapList<Event>(eventsRes.value.data).map(mapEvent) : [],
//         donations: donationsRes.status === "fulfilled" ? unwrapList<Donation>(donationsRes.value.data).map(mapDonation) : [],
//       };

//       setCached(key, next);
//       setResults(next);
//       setResultsFor(key);
//       setIsLoading(false);
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery]);

//   // --- What's on screen ------------------------------------------------
//   const flatResults = useMemo(() => CATEGORY_ORDER.flatMap((cat) => results[cat]), [results]);

//   const sections = useMemo<PaletteSection[]>(() => {
//     const labelOf = (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel);

//     if (mode === "browse") {
//       const out: PaletteSection[] = [];
//       if (recent.length > 0) {
//         out.push({
//           id: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: recent.map((r) => ({
//             key: `recent-${r.category}-${r.id}`,
//             category: r.category,
//             title: r.title,
//             subtitle: r.subtitle,
//             route: r.route,
//             remember: r,
//           })),
//         });
//       }
//       const jump = JUMP_LINKS.filter((l) => hasPermission(l.permission)).map((l) => ({
//         key: `jump-${l.category}`,
//         category: l.category,
//         title: labelOf(l.category),
//         subtitle: "",
//         route: l.route,
//       }));
//       if (jump.length > 0) out.push({ id: "jump", label: t("dashboard.search.jumpTo", "Jump to"), rows: jump });
//       return out;
//     }

//     if (mode === "results") {
//       return CATEGORY_ORDER.filter((cat) => results[cat].length > 0).map((cat) => ({
//         id: cat,
//         label: labelOf(cat),
//         rows: results[cat].map((r, i) => ({
//           key: `${cat}-${r.id || i}`,
//           category: cat,
//           title: r.title,
//           subtitle: r.subtitle,
//           route: r.route,
//           remember: r,
//         })),
//       }));
//     }

//     return [];
//   }, [mode, recent, results, hasPermission, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const optionId = (row: PaletteRow) => `${uid}-opt-${row.key}`;

//   useEffect(() => {
//     if (!keyboardNavRef.current || active < 0) return;
//     const row = rows[active];
//     if (row) document.getElementById(optionId(row))?.scrollIntoView({ block: "nearest" });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [active, rows]);

//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose();
//     },
//     [navigate, onClose],
//   );

//   // --- Keyboard -----------------------------------------------------------
//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (e.nativeEvent.isComposing) return; // Amharic / IME: Enter confirms the composition, it must not open a result
//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       if (rows.length === 0) return;
//       keyboardNavRef.current = true;
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//     } else if (e.key === "Enter") {
//       e.preventDefault();
//       if (mode === "results" && !settled) return; // rows on screen are for the previous keystroke
//       const row = rows[active];
//       if (row) openRow(row);
//     }
//   };

//   // Escape closes from anywhere in the card; Tab stays inside it
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     if (e.key === "Escape") {
//       if (e.nativeEvent.isComposing) return;
//       e.preventDefault();
//       e.stopPropagation();
//       onClose();
//       return;
//     }
//     if (e.key === "Tab") {
//       const nodes = Array.from(cardRef.current?.querySelectorAll<HTMLElement>("input, button:not(:disabled)") ?? []);
//       if (nodes.length === 0) return;
//       const first = nodes[0];
//       const last = nodes[nodes.length - 1];
//       const current = document.activeElement as HTMLElement | null;
//       if (e.shiftKey && current === first) {
//         e.preventDefault();
//         last.focus();
//       } else if (!e.shiftKey && current === last) {
//         e.preventDefault();
//         first.focus();
//       }
//     }
//   };

//   // --- Render -------------------------------------------------------------
//   const showSkeleton = mode === "results" && !settled && flatResults.length === 0;
//   const showEmpty = mode === "results" && settled && flatResults.length === 0;
//   const stale = mode === "results" && !settled && flatResults.length > 0;
//   const hasRows = rows.length > 0 && !showSkeleton;

//   return createPortal(
//     <div className="fixed inset-0 z-[100] flex items-stretch justify-center md:items-start md:p-6 md:pt-[11vh]">
//       <div className="absolute inset-0 bg-black/45" onMouseDown={onClose} aria-hidden="true" />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         className="relative flex w-full flex-col overflow-hidden bg-popover pt-[env(safe-area-inset-top)] text-popover-foreground md:max-h-[min(72vh,600px)] md:max-w-[640px] md:rounded-2xl md:border md:border-border md:pt-0 md:shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] md:ring-1 md:ring-foreground/5"
//       >
//         {/* input */}
//         <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
//           <Search className="h-[18px] w-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={hasRows && active >= 0 ? optionId(rows[active]) : undefined}
//             autoComplete="off"
//             autoCapitalize="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={(e) => {
//               keyboardNavRef.current = false;
//               setQuery(e.target.value);
//               setActiveIndex(0);
//             }}
//             onKeyDown={onInputKeyDown}
//             placeholder={t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//             className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
//           />
//           {isLoading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />}
//           {!isLoading && query && (
//             <button
//               type="button"
//               onClick={() => {
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus();
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//             >
//               <X className="h-4 w-4" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label={t("dashboard.search.close", "Close search")}
//             className="shrink-0 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//           >
//             <span className="px-1 md:hidden">{t("dashboard.search.cancel", "Cancel")}</span>
//             <span className="hidden md:inline-flex">
//               <Kbd>Esc</Kbd>
//             </span>
//           </button>
//         </div>

//         {/* body */}
//         <div
//           data-lenis-prevent
//           className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]"
//         >
//           {mode === "hint" && (
//             <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//               {t("dashboard.search.minChars", `Keep typing (${MIN_QUERY_LENGTH}+ characters)...`)}
//             </p>
//           )}

//           {showSkeleton && (
//             <div className="space-y-1" aria-hidden="true">
//               {[0, 1, 2, 3].map((i) => (
//                 <div key={i} className="flex items-center gap-3 px-3 py-2.5">
//                   <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-muted" />
//                   <div className="flex-1 space-y-2">
//                     <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                     <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {showEmpty && (
//             <div className="px-3 py-10 text-center">
//               <SearchX className="mx-auto mb-3 h-6 w-6 text-muted-foreground" aria-hidden="true" />
//               <p className="text-sm font-medium text-foreground">
//                 {t("dashboard.search.noResults", `No results for "${q}"`)}
//               </p>
//               <p className="mt-1 text-xs text-muted-foreground">
//                 {t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")}
//               </p>
//             </div>
//           )}

//           {hasRows && (
//             <div id={listId} role="listbox" aria-label={t("dashboard.search.dialogLabel", "Search")} className={cn(stale && "opacity-60")}>
//               {sections.map((section) => (
//                 <div key={section.id} role="group" aria-labelledby={`${uid}-g-${section.id}`}>
//                   <div
//                     id={`${uid}-g-${section.id}`}
//                     className="px-3 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
//                   >
//                     {section.label}
//                   </div>
//                   {section.rows.map((row) => {
//                     const index = indexByKey.get(row.key) ?? -1;
//                     const isActive = index === active;
//                     const meta = CATEGORY_META[row.category];
//                     const Icon = meta.icon;
//                     return (
//                       <div
//                         key={row.key}
//                         id={optionId(row)}
//                         role="option"
//                         aria-selected={isActive}
//                         onMouseDown={(e) => e.preventDefault() /* keep focus in the input */}
//                         onMouseMove={() => {
//                           keyboardNavRef.current = false;
//                           if (index !== active) setActiveIndex(index);
//                         }}
//                         onClick={() => openRow(row)}
//                         className={cn(
//                           "relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5",
//                           isActive &&
//                             "bg-foreground/[0.06] before:absolute before:left-0 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2 before:rounded-r-full before:bg-primary",
//                         )}
//                       >
//                         <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", meta.iconBg)}>
//                           <Icon className={cn("h-4 w-4", meta.iconColor)} aria-hidden="true" />
//                         </div>
//                         <div className="min-w-0 flex-1">
//                           <p className="truncate text-sm font-medium text-foreground">
//                             <HighlightedText text={row.title} query={mode === "results" ? debouncedQuery : ""} />
//                           </p>
//                           {row.subtitle && <p className="truncate text-xs text-muted-foreground">{row.subtitle}</p>}
//                         </div>
//                         {isActive && (
//                           <CornerDownLeft
//                             className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground md:block"
//                             aria-hidden="true"
//                           />
//                         )}
//                       </div>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* screen readers hear the count once the list has caught up with the typing */}
//           <div className="sr-only" aria-live="polite">
//             {mode === "results" && settled
//               ? t("dashboard.search.resultCount", { defaultValue: "{{count}} results", count: flatResults.length })
//               : ""}
//           </div>
//         </div>

//         {/* key hints (desktop) */}
//         <div className="hidden shrink-0 items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-muted-foreground md:flex">
//           <span className="inline-flex items-center gap-1.5">
//             <Kbd>↑</Kbd>
//             <Kbd>↓</Kbd>
//             {t("dashboard.search.hintNavigate", "Navigate")}
//           </span>
//           <span className="inline-flex items-center gap-1.5">
//             <Kbd>
//               <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//             </Kbd>
//             {t("dashboard.search.hintOpen", "Open")}
//           </span>
//         </div>
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [open, setOpen] = useState(false);
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasOpen = useRef(false);

//   const close = useCallback(() => setOpen(false), []);

//   // Cmd/Ctrl+K toggles the palette from anywhere
//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setOpen((o) => !o);
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, []);

//   // give focus back to the trigger when the palette closes
//   useEffect(() => {
//     if (!open && wasOpen.current) triggerRef.current?.focus({ preventScroll: true });
//     wasOpen.current = open;
//   }, [open]);

//   const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={() => setOpen(true)}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//         aria-keyshortcuts="Control+K Meta+K"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {open && <SearchPalette onClose={close} />}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
// } from "react";
// import { createPortal } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card with NO open/close animation (keyboard-first,
//      used constantly). Below: a bottom sheet that slides, can be dragged away by its grabber and
//      follows the on-screen keyboard (visualViewport).
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** matches the sheet-out animation (200ms) with room to spare, in case animationend never comes */
// const EXIT_FALLBACK_MS = 320;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// // ---------------------------------------------------------------------------
// // Small hooks
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// const reducedMotion = () =>
//   typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface DragState {
//   id: number;
//   startY: number;
//   lastY: number;
//   lastT: number;
//   v: number;
//   dy: number;
// }

// interface PaletteProps {
//   /** the sheet is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** animated = play the sheet-out first; otherwise unmount at once */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const dragRef = useRef<DragState | null>(null);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   // focus in, lock the page behind us, give everything back on the way out
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//   }, []);

//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet lives in the *visual* viewport, so it sits right on top of the on-screen keyboard
//   // instead of hiding behind it. Written straight onto the root (no CSS variable: those inherit, and
//   // every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     const sync = () => {
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${vv.height}px`;
//       root.style.bottom = "auto";
//       root.dataset.kb = window.innerHeight - vv.height > 120 ? "true" : "false";
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       delete root.dataset.kb;
//     };
//   }, [isMobile]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still sliding in measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + body.clientHeight) body.scrollTop = bottom + 8 - body.clientHeight;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(false);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   const changeScope = useCallback(
//     (next: Scope) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       inputRef.current?.focus({ preventScroll: true });
//     },
//     [dequeue],
//   );

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(false);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(isMobile);
//   };

//   // --- Sheet drag (phones): the grabber follows the finger, a flick or a long pull sends it away ----
//   // Straight onto `style.transform`, never through state: no re-render per pointermove.
//   const onGrabDown = (e: ReactPointerEvent<HTMLDivElement>) => {
//     const card = cardRef.current;
//     if (!card || e.button !== 0 || dragRef.current) return; // a second finger never takes over
//     e.currentTarget.setPointerCapture(e.pointerId);
//     dragRef.current = { id: e.pointerId, startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0, dy: 0 };
//     card.style.transition = "none";
//   };
//   const onGrabMove = (e: ReactPointerEvent<HTMLDivElement>) => {
//     const d = dragRef.current;
//     const card = cardRef.current;
//     if (!d || d.id !== e.pointerId || !card) return;
//     const raw = e.clientY - d.startY;
//     // pulling up meets friction instead of a wall
//     const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//     const dt = e.timeStamp - d.lastT;
//     if (dt > 0) d.v = (e.clientY - d.lastY) / dt;
//     d.lastY = e.clientY;
//     d.lastT = e.timeStamp;
//     d.dy = dy;
//     card.style.transform = `translate3d(0, ${dy}px, 0)`;
//     if (scrimRef.current) scrimRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight));
//   };
//   const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
//     const d = dragRef.current;
//     const card = cardRef.current;
//     if (!d || d.id !== e.pointerId || !card) return;
//     dragRef.current = null;
//     const scrim = scrimRef.current;
//     const ms = reducedMotion() ? 0 : 200;
//     const farEnough = d.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//     const dismiss = !cancelled && (farEnough || (d.v > DRAG_FLICK_PX_PER_MS && d.dy > DRAG_FLICK_MIN_PX));
//     card.style.transition = ms ? `transform ${ms}ms var(--gsp-ease-drawer)` : "none";
//     if (scrim) scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//     if (dismiss) {
//       // it is already out of sight by the time the palette unmounts, so no second animation
//       card.style.transform = "translate3d(0, 100%, 0)";
//       if (scrim) scrim.style.opacity = "0";
//       window.setTimeout(() => onClose(false), ms);
//     } else {
//       card.style.transform = "translate3d(0, 0, 0)";
//       if (scrim) scrim.style.opacity = "1";
//       window.setTimeout(() => {
//         card.style.transition = "";
//         card.style.transform = "";
//         if (scrim) {
//           scrim.style.transition = "";
//           scrim.style.opacity = "";
//         }
//       }, ms + 20);
//     }
//   };

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div ref={rootRef} className="gsp-root" data-closing={closing ? "true" : "false"}>
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(isMobile)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && (
//           <div
//             className="gsp-grab text-foreground"
//             aria-hidden="true"
//             onPointerDown={onGrabDown}
//             onPointerMove={onGrabMove}
//             onPointerUp={(e) => endDrag(e, false)}
//             onPointerCancel={(e) => endDrag(e, true)}
//           />
//         )}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(isMobile)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div
//           ref={chipsRef}
//           className="gsp-chips"
//           role="radiogroup"
//           aria-label={t("dashboard.search.scope", "Search in")}
//         >
//           {SCOPES.map((s) => {
//             const count = chipCounts?.[s];
//             const selected = scope === s;
//             return (
//               <button
//                 key={s}
//                 ref={(el) => {
//                   chipRefs.current[s] = el;
//                 }}
//                 type="button"
//                 role="radio"
//                 aria-checked={selected}
//                 tabIndex={-1}
//                 data-empty={count && count.n === 0 ? "true" : undefined}
//                 onMouseDown={keepInputFocus}
//                 onClick={() => changeScope(s)}
//                 className={cn("gsp-chip", selected ? "text-primary" : "text-muted-foreground")}
//               >
//                 {scopeLabel(s)}
//                 {count && <span className="gsp-chip__n">{count.text}</span>}
//               </button>
//             );
//           })}
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           {hasRows && (
//             <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//               <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                 <div className="gsp-lantern__ember text-primary" />
//                 <div className="gsp-lantern__pebble" />
//                 <div className="gsp-lantern__bar text-primary" />
//               </div>

//               {sections.map((section) => (
//                 <div
//                   key={section.id}
//                   role="group"
//                   aria-labelledby={`${uid}-g-${section.id}`}
//                   className="gsp-group"
//                   data-stale={section.kind === "records" && stale ? "true" : undefined}
//                 >
//                   <div className="gsp-headline bg-popover text-muted-foreground">
//                     <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                     {section.count != null && (
//                       <span className="gsp-headline__count">
//                         {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                       </span>
//                     )}
//                     {section.more && scope === "all" && section.category && (
//                       <button
//                         type="button"
//                         tabIndex={-1}
//                         onMouseDown={keepInputFocus}
//                         onClick={() => changeScope(section.category as CategoryKey)}
//                         className="gsp-more text-primary"
//                       >
//                         {t("dashboard.search.seeAll", "See all")}
//                         <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                       </button>
//                     )}
//                   </div>

//                   {section.rows.map((row) => {
//                     const index = indexByKey.get(row.key) ?? -1;
//                     const isActive = index === active;
//                     const tone = TONES[row.tone];
//                     const Icon = row.icon;
//                     // records are highlighted by the query they were fetched for, sections by what is typed
//                     const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                     return (
//                       <Link
//                         key={row.key}
//                         id={optionId(row.key)}
//                         to={row.route}
//                         role="option"
//                         aria-selected={isActive}
//                         tabIndex={-1}
//                         draggable={false}
//                         data-active={isActive}
//                         className="gsp-row"
//                         onMouseDown={keepInputFocus /* keep focus in the input */}
//                         onPointerMove={(e) => onRowPointerMove(e, index)}
//                         onPointerDown={pressRow}
//                         onPointerUp={releaseRow}
//                         onPointerCancel={releaseRow}
//                         onPointerLeave={releaseRow}
//                         onClick={(e) => onRowClick(e, row)}
//                       >
//                         <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                           <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                         </span>
//                         <span className="gsp-row__text">
//                           <span className="gsp-row__title">
//                             <HighlightedText text={row.title} query={highlight} />
//                           </span>
//                           {row.meta.length > 0 && (
//                             <span className="gsp-row__meta text-muted-foreground">
//                               {row.meta.map((part, i) => (
//                                 <span key={`${i}-${part}`}>{part}</span>
//                               ))}
//                             </span>
//                           )}
//                         </span>
//                         {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                         <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                       </Link>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           )}

//           {mode === "hint" && (
//             <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//               {t("dashboard.search.minChars", {
//                 defaultValue: "Keep typing ({{min}}+ characters)...",
//                 min: MIN_QUERY_LENGTH,
//               })}
//             </p>
//           )}

//           {showSkeleton && (
//             <div aria-hidden="true">
//               {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                 <div key={i} className="gsp-skel">
//                   <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                   <div className="flex-1 space-y-2">
//                     <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                     <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {showNoMatchNote && (
//             <p className="gsp-note text-muted-foreground">
//               {t("dashboard.search.noRecords", {
//                 defaultValue: "No records match “{{q}}”",
//                 q,
//                 interpolation: { escapeValue: false },
//               })}
//             </p>
//           )}

//           {showErrorNote && (
//             <div className="gsp-note text-muted-foreground">
//               <span>
//                 {t("dashboard.search.failedSome", {
//                   defaultValue: "Couldn't load {{what}}",
//                   what: failedWhat,
//                   interpolation: { escapeValue: false },
//                 })}
//               </span>
//               <button
//                 type="button"
//                 onMouseDown={keepInputFocus}
//                 onClick={retry}
//                 className="gsp-more text-primary"
//               >
//                 <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {showEmpty && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                 <SearchX className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">
//                 {t("dashboard.search.noResults", {
//                   defaultValue: "No results for “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {scope === "all"
//                   ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                   : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//               </p>
//               {scope !== "all" && (
//                 <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                   {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                 </button>
//               )}
//             </div>
//           )}

//           {showErrorState && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                 <CloudOff className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//               </p>
//               <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                 <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {mode === "browse" && !hasRows && (
//             <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//               {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//             </p>
//           )}

//           <div className="sr-only" role="status" aria-live="polite">
//             {srStatus}
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
// }

// let sessionCounter = 0;
// const newSession = (): Session => ({ id: ++sessionCounter, closing: false });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasOpen = useRef(false);
//   const open = session !== null;

//   const openPalette = useCallback(() => setSession((s) => (s && !s.closing ? s : newSession())), []);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? null : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger when the palette closes
//   useEffect(() => {
//     if (!open && wasOpen.current) triggerRef.current?.focus({ preventScroll: true });
//     wasOpen.current = open;
//   }, [open]);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openPalette}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette key={session.id} closing={session.closing} onClose={closePalette} onExited={finishClose} />
//       )}
//     </>
//   );
// };

// export default GlobalSearchBar;
// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms (soft edges, and
//      typing works from the first frame). Below: a bottom sheet that slides, can be dragged away by its
//      grabber and follows the on-screen keyboard (visualViewport).
//    · Phones: pull down at the very top of any page and the search opens out of a pill under your finger.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// /** where the pull-down pill rested when it was let go: the sheet opens out of this box */
// interface PullRect {
//   top: number;
//   left: number;
//   width: number;
//   height: number;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** longer than every exit (90-200ms), so a missing animationend never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** the sheet growing out of the pill. 320ms: a drawer-sized move, on the shell's drawer curve */
// const PULL_EXPAND_MS = 320;
// /** --sh2-ease-drawer. Inline transitions and the Web Animations API cannot read the token */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// // ---------------------------------------------------------------------------
// // Small hooks
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// const reducedMotion = () =>
//   typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface DragState {
//   id: number;
//   startY: number;
//   lastY: number;
//   lastT: number;
//   v: number;
//   dy: number;
// }

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** set when the pull-down opened it: the sheet grows out of this box */
//   from: PullRect | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, from, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const dragRef = useRef<DragState | null>(null);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   // focus in, lock the page behind us, give everything back on the way out
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//   }, []);

//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet lives in the *visual* viewport, so it sits right on top of the on-screen keyboard
//   // instead of hiding behind it. Written straight onto the root (no CSS variable: those inherit, and
//   // every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     const sync = () => {
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${vv.height}px`;
//       root.style.bottom = "auto";
//       root.dataset.kb = window.innerHeight - vv.height > 120 ? "true" : "false";
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       delete root.dataset.kb;
//     };
//   }, [isMobile]);

//   // Opened by the pull-down: the sheet grows out of the pill the finger was holding. The card starts
//   // clipped to the pill's box and the clip opens to the whole sheet, in the same frame the pill goes
//   // away. (Reduced motion skips it and fades in like any other open.)
//   const pulled = !!from && isMobile && !reducedMotion();
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     if (!pulled || !from || !card) return;
//     const r = card.getBoundingClientRect();
//     const rad = from.height / 2;
//     const start = `inset(${from.top - r.top}px ${r.right - (from.left + from.width)}px ${
//       r.bottom - (from.top + from.height)
//     }px ${from.left - r.left}px round ${rad}px ${rad}px ${rad}px ${rad}px)`;
//     const end = "inset(0px 0px 0px 0px round 24px 24px 0px 0px)";
//     const anim = card.animate?.([{ clipPath: start }, { clipPath: end }], {
//       duration: PULL_EXPAND_MS,
//       easing: DRAWER_EASE,
//     });
//     return () => anim?.cancel();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still sliding in measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + body.clientHeight) body.scrollTop = bottom + 8 - body.clientHeight;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   const changeScope = useCallback(
//     (next: Scope) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       inputRef.current?.focus({ preventScroll: true });
//     },
//     [dequeue],
//   );

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- Sheet drag (phones): the grabber follows the finger, a flick or a long pull sends it away ----
//   // Straight onto `style.transform`, never through state: no re-render per pointermove.
//   const onGrabDown = (e: ReactPointerEvent<HTMLDivElement>) => {
//     const card = cardRef.current;
//     if (!card || e.button !== 0 || dragRef.current) return; // a second finger never takes over
//     e.currentTarget.setPointerCapture(e.pointerId);
//     dragRef.current = { id: e.pointerId, startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0, dy: 0 };
//     card.style.transition = "none";
//   };
//   const onGrabMove = (e: ReactPointerEvent<HTMLDivElement>) => {
//     const d = dragRef.current;
//     const card = cardRef.current;
//     if (!d || d.id !== e.pointerId || !card) return;
//     const raw = e.clientY - d.startY;
//     // pulling up meets friction instead of a wall
//     const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//     const dt = e.timeStamp - d.lastT;
//     if (dt > 0) d.v = (e.clientY - d.lastY) / dt;
//     d.lastY = e.clientY;
//     d.lastT = e.timeStamp;
//     d.dy = dy;
//     card.style.transform = `translate3d(0, ${dy}px, 0)`;
//     if (scrimRef.current) scrimRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight));
//   };
//   const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
//     const d = dragRef.current;
//     const card = cardRef.current;
//     if (!d || d.id !== e.pointerId || !card) return;
//     dragRef.current = null;
//     const scrim = scrimRef.current;
//     const ms = reducedMotion() ? 0 : 200;
//     const farEnough = d.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//     const dismiss = !cancelled && (farEnough || (d.v > DRAG_FLICK_PX_PER_MS && d.dy > DRAG_FLICK_MIN_PX));
//     card.style.transition = ms ? `transform ${ms}ms var(--gsp-ease-drawer)` : "none";
//     if (scrim) scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//     if (dismiss) {
//       // it is already out of sight by the time the palette unmounts, so no second animation
//       card.style.transform = "translate3d(0, 100%, 0)";
//       if (scrim) scrim.style.opacity = "0";
//       window.setTimeout(() => onClose(false), ms);
//     } else {
//       card.style.transform = "translate3d(0, 0, 0)";
//       if (scrim) scrim.style.opacity = "1";
//       window.setTimeout(() => {
//         card.style.transition = "";
//         card.style.transform = "";
//         if (scrim) {
//           scrim.style.transition = "";
//           scrim.style.opacity = "";
//         }
//       }, ms + 20);
//     }
//   };

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-via={pulled ? "pull" : "tap"}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && (
//           <div
//             className="gsp-grab text-foreground"
//             aria-hidden="true"
//             onPointerDown={onGrabDown}
//             onPointerMove={onGrabMove}
//             onPointerUp={(e) => endDrag(e, false)}
//             onPointerCancel={(e) => endDrag(e, true)}
//           />
//         )}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div
//           ref={chipsRef}
//           className="gsp-chips"
//           role="radiogroup"
//           aria-label={t("dashboard.search.scope", "Search in")}
//         >
//           {SCOPES.map((s) => {
//             const count = chipCounts?.[s];
//             const selected = scope === s;
//             return (
//               <button
//                 key={s}
//                 ref={(el) => {
//                   chipRefs.current[s] = el;
//                 }}
//                 type="button"
//                 role="radio"
//                 aria-checked={selected}
//                 tabIndex={-1}
//                 data-empty={count && count.n === 0 ? "true" : undefined}
//                 onMouseDown={keepInputFocus}
//                 onClick={() => changeScope(s)}
//                 className={cn("gsp-chip", selected ? "text-primary" : "text-muted-foreground")}
//               >
//                 {scopeLabel(s)}
//                 {count && <span className="gsp-chip__n">{count.text}</span>}
//               </button>
//             );
//           })}
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           {hasRows && (
//             <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//               <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                 <div className="gsp-lantern__ember text-primary" />
//                 <div className="gsp-lantern__pebble" />
//                 <div className="gsp-lantern__bar text-primary" />
//               </div>

//               {sections.map((section) => (
//                 <div
//                   key={section.id}
//                   role="group"
//                   aria-labelledby={`${uid}-g-${section.id}`}
//                   className="gsp-group"
//                   data-stale={section.kind === "records" && stale ? "true" : undefined}
//                 >
//                   <div className="gsp-headline bg-popover text-muted-foreground">
//                     <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                     {section.count != null && (
//                       <span className="gsp-headline__count">
//                         {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                       </span>
//                     )}
//                     {section.more && scope === "all" && section.category && (
//                       <button
//                         type="button"
//                         tabIndex={-1}
//                         onMouseDown={keepInputFocus}
//                         onClick={() => changeScope(section.category as CategoryKey)}
//                         className="gsp-more text-primary"
//                       >
//                         {t("dashboard.search.seeAll", "See all")}
//                         <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                       </button>
//                     )}
//                   </div>

//                   {section.rows.map((row) => {
//                     const index = indexByKey.get(row.key) ?? -1;
//                     const isActive = index === active;
//                     const tone = TONES[row.tone];
//                     const Icon = row.icon;
//                     // records are highlighted by the query they were fetched for, sections by what is typed
//                     const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                     return (
//                       <Link
//                         key={row.key}
//                         id={optionId(row.key)}
//                         to={row.route}
//                         role="option"
//                         aria-selected={isActive}
//                         tabIndex={-1}
//                         draggable={false}
//                         data-active={isActive}
//                         className="gsp-row"
//                         onMouseDown={keepInputFocus /* keep focus in the input */}
//                         onPointerMove={(e) => onRowPointerMove(e, index)}
//                         onPointerDown={pressRow}
//                         onPointerUp={releaseRow}
//                         onPointerCancel={releaseRow}
//                         onPointerLeave={releaseRow}
//                         onClick={(e) => onRowClick(e, row)}
//                       >
//                         <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                           <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                         </span>
//                         <span className="gsp-row__text">
//                           <span className="gsp-row__title">
//                             <HighlightedText text={row.title} query={highlight} />
//                           </span>
//                           {row.meta.length > 0 && (
//                             <span className="gsp-row__meta text-muted-foreground">
//                               {row.meta.map((part, i) => (
//                                 <span key={`${i}-${part}`}>{part}</span>
//                               ))}
//                             </span>
//                           )}
//                         </span>
//                         {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                         <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                       </Link>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           )}

//           {mode === "hint" && (
//             <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//               {t("dashboard.search.minChars", {
//                 defaultValue: "Keep typing ({{min}}+ characters)...",
//                 min: MIN_QUERY_LENGTH,
//               })}
//             </p>
//           )}

//           {showSkeleton && (
//             <div aria-hidden="true">
//               {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                 <div key={i} className="gsp-skel">
//                   <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                   <div className="flex-1 space-y-2">
//                     <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                     <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {showNoMatchNote && (
//             <p className="gsp-note text-muted-foreground">
//               {t("dashboard.search.noRecords", {
//                 defaultValue: "No records match “{{q}}”",
//                 q,
//                 interpolation: { escapeValue: false },
//               })}
//             </p>
//           )}

//           {showErrorNote && (
//             <div className="gsp-note text-muted-foreground">
//               <span>
//                 {t("dashboard.search.failedSome", {
//                   defaultValue: "Couldn't load {{what}}",
//                   what: failedWhat,
//                   interpolation: { escapeValue: false },
//                 })}
//               </span>
//               <button
//                 type="button"
//                 onMouseDown={keepInputFocus}
//                 onClick={retry}
//                 className="gsp-more text-primary"
//               >
//                 <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {showEmpty && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                 <SearchX className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">
//                 {t("dashboard.search.noResults", {
//                   defaultValue: "No results for “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {scope === "all"
//                   ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                   : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//               </p>
//               {scope !== "all" && (
//                 <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                   {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                 </button>
//               )}
//             </div>
//           )}

//           {showErrorState && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                 <CloudOff className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//               </p>
//               <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                 <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {mode === "browse" && !hasRows && (
//             <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//               {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//             </p>
//           )}

//           <div className="sr-only" role="status" aria-live="polite">
//             {srStatus}
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens only if
// // it is still past the arm point when the finger lifts. Listeners are passive, so the page scrolls exactly
// // as before. The browser's own pull-to-refresh would race the same gesture, so it is switched off
// // (overscroll-behavior) while this is active. Opt a region out with data-no-pull-search.
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   onCommit: (from: PullRect) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: { id: number; x0: number; y0: number; engaged: boolean; armed: boolean; travel: number } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // The pill slides in from above the screen and is in its slot once the pull has gone `travel`.
//     // Written straight onto the elements: no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p)}px, 0) scale(${0.94 + 0.06 * p + (p >= 1 ? 0.015 : 0)})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = { id: t.identifier, x0: t.clientX, y0: t.clientY, engaged: false, armed: false, travel: lastTravel };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         window.clearTimeout(settleTimer);
//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//       }

//       // resistance: the pill gives less than the finger does
//       const offset = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       paint(offset, track.travel);
//       const armed = offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) {
//           try {
//             navigator.vibrate?.(8); // a tick where the platform has one (Android)
//           } catch {
//             /* no haptics here */
//           }
//         }
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       if (e.type === "touchend" && cur.armed) {
//         // the pill is in its slot: that box is where the sheet's input row will be
//         pill.style.transition = "none";
//         pill.style.transform = "translate3d(0, 0, 0)";
//         const r = pill.getBoundingClientRect();
//         hide(true);
//         commitRef.current({ top: r.top, left: r.left, width: r.width, height: r.height });
//         return;
//       }
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   /** set when the pull-down opened it: the sheet grows out of this box */
//   from: PullRect | null;
// }

// let sessionCounter = 0;
// const newSession = (from: PullRect | null = null): Session => ({ id: ++sessionCounter, closing: false, from });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   const openPalette = useCallback(() => setSession((s) => (s && !s.closing ? s : newSession())), []);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback((from: PullRect) => flushSync(() => setSession(newSession(from))), []);
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openPalette}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           from={session.from}
//           onClose={closePalette}
//           onExited={finishClose}
//         />
//       )}

//       {pullEnabled &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   CSSProperties,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.

//    Phones (v3): the sheet is one object that lives in the search pill
//    · Pull down at the very top of any page: a pill descends with rubber-band resistance, a ring fills
//      around the lens, "Pull to search" turns into "Release to search" where it arms, a quick flick opens
//      it early, and the sheet opens out of the pill.
//    · Tapping the header pill opens the same way, out of the header pill.
//    · Closing runs the open backwards: the sheet folds back into the pill it came from.
//    · The sheet is draggable from anywhere: grabber, input row, chips, or the results list when it is
//      scrolled to the top. A flick dismisses it; a short pull springs back with a little life.
//    · Scrolling the results takes the keyboard away, the way Spotlight does.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";
// /** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
// type Via = "pull" | "trigger" | "key";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// /** a box on screen the sheet grows out of and folds back into (the pulled pill, or the header pill) */
// interface PullRect {
//   top: number;
//   left: number;
//   width: number;
//   height: number;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** finger travel before the sheet decides whether this is a drag or a scroll */
// const DRAG_SLOP_PX = 6;
// /** a vertical swipe over the results this far takes the keyboard away */
// const KEYBOARD_DISMISS_PX = 10;
// /** a cancelled drag settles on a spring (Apple's duration/bounce). It is the one place the sheet may overshoot */
// const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
// /** longer than every exit (90-240ms), so a missing animationend never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
// const PULL_OVERSHOOT = 0.25;
// const PULL_OVERSHOOT_MAX_PX = 28;
// /** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
// const PULL_FLICK_PX_PER_MS = 0.6;
// const PULL_FLICK_MIN_FRAC = 0.4;
// /** the sheet growing out of its pill, and folding back into it. Exit is quicker than enter */
// const MORPH_OPEN_MS = 300;
// const MORPH_CLOSE_MS = 240;
// /** first rows stagger in on open (phones only): short steps, and it never blocks a tap */
// const INTRO_MAX_ROWS = 7;
// const INTRO_CLEAR_MS = 800;
// /** --sh2-ease-drawer. Inline transitions and the Web Animations API cannot read the token */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
// /** the sheet's open shape; the same value the CSS uses for its corners */
// const CLIP_OPEN = "inset(0px 0px 0px 0px round 24px 24px 0px 0px)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// function clearRecent() {
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   clearRecent();
// }

// // ---------------------------------------------------------------------------
// // Small hooks and helpers
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// const reducedMotion = () =>
//   typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// /** An element's box in viewport coordinates, or null when it is not on screen (nothing to morph from). */
// function rectOf(el: Element | null): PullRect | null {
//   if (!el) return null;
//   const r = el.getBoundingClientRect();
//   if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
//   return { top: r.top, left: r.left, width: r.width, height: r.height };
// }

// /** The sheet clipped to a pill-shaped box: how it looks at the start of its opening, and the end of its closing. */
// function clipFromRect(card: DOMRect, f: PullRect): string {
//   const rad = f.height / 2;
//   return `inset(${f.top - card.top}px ${card.right - (f.left + f.width)}px ${
//     card.bottom - (f.top + f.height)
//   }px ${f.left - card.left}px round ${rad}px ${rad}px ${rad}px ${rad}px)`;
// }

// /**
//  * Apple's spring (duration + bounce) sampled into a CSS linear() easing, so it runs as a plain transition:
//  * interruptible, off the main thread. Where linear() is not supported it falls back to the drawer curve.
//  * mass 1, stiffness ω² and damping ratio ζ = 1 - bounce: x(t) = 1 - e^(-ζωt)(cos ωd·t + (ζω/ωd) sin ωd·t)
//  */
// const springCache = new Map<string, { easing: string; ms: number }>();
// function spring(duration: number, bounce: number): { easing: string; ms: number } {
//   const key = `${duration}|${bounce}`;
//   const hit = springCache.get(key);
//   if (hit) return hit;
//   let out = { easing: DRAWER_EASE, ms: Math.round(duration * 1000 * 0.7) };
//   if (typeof CSS !== "undefined" && CSS.supports?.("transition-timing-function", "linear(0, 1)")) {
//     const zeta = 1 - bounce;
//     const omega = (2 * Math.PI) / duration;
//     const wd = omega * Math.sqrt(1 - zeta * zeta);
//     const total = duration * 1.1;
//     const steps = 32;
//     const pts: string[] = [];
//     for (let i = 0; i <= steps; i++) {
//       const t = (i / steps) * total;
//       const x =
//         i === steps
//           ? 1
//           : 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
//       pts.push(x.toFixed(4));
//     }
//     out = { easing: `linear(${pts.join(", ")})`, ms: Math.round(total * 1000) };
//   }
//   springCache.set(key, out);
//   return out;
// }

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** how it was opened: decides whether it grows out of (and folds back into) a pill */
//   via: Via;
//   /** the box the sheet grows out of when it opened (pull: where the pill rested; trigger: the header pill) */
//   from: PullRect | null;
//   /** where the sheet folds back to, measured at close time (the header pill may have moved) */
//   getOrigin: () => PullRect | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, via, from, getOrigin, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   const closingRef = useRef(closing);
//   closingRef.current = closing;
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   /** a sheet that grows out of a pill (and folds back into it). Reduced motion gets the plain fade instead. */
//   const morph = (via === "pull" || via === "trigger") && !!from && isMobile && !reducedMotion();

//   // focus in, and start the phone intro (the first rows stagger in; cleared once they have, so a later list never replays it)
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     inputRef.current?.focus({ preventScroll: true });
//     if (!root) return;
//     root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
//     root.dataset.intro = "true";
//     const id = window.setTimeout(() => {
//       root.dataset.intro = "false";
//     }, INTRO_CLEAR_MS);
//     return () => window.clearTimeout(id);
//   }, []);

//   // lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet lives in the *visual* viewport, so it sits right on top of the on-screen keyboard
//   // instead of hiding behind it. Written straight onto the root (no CSS variable: those inherit, and
//   // every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     const sync = () => {
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${vv.height}px`;
//       root.style.bottom = "auto";
//       root.dataset.kb = window.innerHeight - vv.height > 120 ? "true" : "false";
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       delete root.dataset.kb;
//     };
//   }, [isMobile]);

//   // Opening: the sheet grows out of the box it came from (the pill the finger was holding, or the header
//   // pill that was tapped). The card starts clipped to that box and the clip opens to the whole sheet.
//   // Declared after the viewport effect above, so the card is already measured at its final size.
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     if (!morph || !from || !card) return;
//     const r = card.getBoundingClientRect();
//     const anim = card.animate?.([{ clipPath: clipFromRect(r, from) }, { clipPath: CLIP_OPEN }], {
//       duration: MORPH_OPEN_MS,
//       easing: DRAWER_EASE,
//       fill: "backwards",
//     });
//     return () => anim?.cancel();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Closing runs the open backwards: the sheet folds back into its pill, then fades in the last stretch so
//   // nothing blinks out. If the pill is not on screen any more (or the browser has no WAAPI) it slides down.
//   useLayoutEffect(() => {
//     if (!closing) return;
//     const card = cardRef.current;
//     if (!card || !morph) return;
//     const target = getOrigin();
//     if (!target || !card.animate) {
//       card.dataset.exit = "slide"; // lets the CSS slide-out run for this one
//       return;
//     }
//     const r = card.getBoundingClientRect();
//     const anim = card.animate(
//       [
//         { clipPath: CLIP_OPEN, opacity: 1, offset: 0 },
//         { opacity: 1, offset: 0.6 },
//         { clipPath: clipFromRect(r, target), opacity: 0, offset: 1 },
//       ],
//       { duration: MORPH_CLOSE_MS, easing: DRAWER_EASE, fill: "forwards" },
//     );
//     anim.onfinish = onExited;
//     return () => {
//       anim.onfinish = null;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [closing]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
//   // query: that is when Go opens the top match, so that is when "the selection" means something.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still sliding in measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + body.clientHeight) body.scrollTop = bottom + 8 - body.clientHeight;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   const changeScope = useCallback(
//     (next: Scope) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
//       const input = inputRef.current;
//       if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
//     },
//     [dequeue, isMobile],
//   );

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- The sheet is draggable from anywhere (phones) ------------------------------------------------
//   // One gesture handler on the card for all of it: grabber, input row, chips, and the results list when it
//   // is scrolled to the very top. The first few pixels decide the gesture: downward and mostly vertical is a
//   // drag of the sheet, anything else is left to the browser (a chip swipe, a list scroll, a caret handle).
//   // Written straight onto `style.transform`, never through state: no re-render per touchmove.
//   //  · a flick dismisses (velocity, not just distance); the sheet leaves at the speed the finger had
//   //  · a short pull settles back on a spring, starting from wherever the sheet is right now
//   //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
//   //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
//   useEffect(() => {
//     const card = cardRef.current;
//     if (!card || !isMobile) return;

//     type Gesture = {
//       id: number;
//       src: "grab" | "head" | "chips" | "body";
//       x0: number;
//       y0: number;
//       /** where the sheet already was when the drag took over (a drag grabbed mid-spring does not jump) */
//       base: number;
//       mode: "pending" | "drag" | "scroll";
//       lastY: number;
//       lastT: number;
//       v: number;
//       dy: number;
//       blurred: boolean;
//     };
//     let g: Gesture | null = null;
//     let leaving = false;
//     let settleTimer = 0;

//     const sourceOf = (target: EventTarget | null): Gesture["src"] | null => {
//       const el = target instanceof Element ? target : null;
//       if (!el) return null;
//       if (el.closest(".gsp-grab")) return "grab";
//       if (el.closest(".gsp-head")) return "head";
//       if (el.closest(".gsp-chips")) return "chips";
//       if (el.closest(".gsp-body")) return "body";
//       return null;
//     };

//     const onStart = (e: TouchEvent) => {
//       if (g || leaving || closingRef.current || e.touches.length !== 1) return;
//       const src = sourceOf(e.target);
//       if (!src) return;
//       const t = e.touches[0];
//       // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
//       const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
//       g = {
//         id: t.identifier,
//         src,
//         x0: t.clientX,
//         y0: t.clientY,
//         base: 0,
//         mode: scrolled ? "scroll" : "pending",
//         lastY: t.clientY,
//         lastT: e.timeStamp,
//         v: 0,
//         dy: 0,
//         blurred: false,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!g) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
//       if (!t) return;
//       const dx = t.clientX - g.x0;
//       const dyRaw = t.clientY - g.y0;

//       if (g.mode === "pending") {
//         if (Math.abs(dyRaw) < DRAG_SLOP_PX && Math.abs(dx) < DRAG_SLOP_PX) return;
//         if (dyRaw > 0 && dyRaw > Math.abs(dx) * 1.2) {
//           // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
//           window.clearTimeout(settleTimer);
//           let base = 0;
//           try {
//             base = new DOMMatrixReadOnly(getComputedStyle(card).transform).m42;
//           } catch {
//             /* no matrix: start from rest */
//           }
//           g.mode = "drag";
//           g.base = base;
//           g.y0 = t.clientY;
//           g.lastY = t.clientY;
//           g.lastT = e.timeStamp;
//           g.v = 0;
//           card.style.transition = "none";
//           if (scrimRef.current) scrimRef.current.style.transition = "none";
//         } else {
//           g.mode = "scroll";
//         }
//       }

//       if (g.mode === "scroll") {
//         // the list is moving under the finger: the keyboard has had its turn
//         if (
//           g.src === "body" &&
//           !g.blurred &&
//           Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
//           document.activeElement === inputRef.current
//         ) {
//           g.blurred = true;
//           inputRef.current?.blur();
//         }
//         return;
//       }

//       if (e.cancelable) e.preventDefault();
//       const raw = g.base + (t.clientY - g.y0);
//       // pulling up meets friction instead of a wall
//       const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//       const dt = e.timeStamp - g.lastT;
//       if (dt > 0) g.v = 0.6 * ((t.clientY - g.lastY) / dt) + 0.4 * g.v;
//       g.lastY = t.clientY;
//       g.lastT = e.timeStamp;
//       g.dy = dy;
//       card.style.transform = `translate3d(0, ${dy}px, 0)`;
//       if (scrimRef.current) {
//         scrimRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight));
//       }
//     };

//     const settle = (cur: Gesture, cancelled: boolean, now: number) => {
//       const scrim = scrimRef.current;
//       // a finger that stopped before it lifted has no velocity worth carrying
//       const v = now - cur.lastT > 80 ? 0 : cur.v;
//       const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//       const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

//       if (dismiss) {
//         // it leaves at the speed it was thrown, and is out of sight by the time the palette unmounts
//         leaving = true;
//         const remaining = card.offsetHeight - Math.max(0, cur.dy);
//         const ms = reducedMotion() ? 0 : Math.round(clamp(remaining / Math.max(v, 1.2), 160, 240));
//         card.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}` : "none";
//         card.style.transform = "translate3d(0, 100%, 0)";
//         if (scrim) {
//           scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//           scrim.style.opacity = "0";
//         }
//         window.setTimeout(() => onClose(false), ms);
//         return;
//       }

//       const sp = reducedMotion() ? { easing: "ease", ms: 0 } : spring(SNAP_SPRING.duration, SNAP_SPRING.bounce);
//       card.style.transition = sp.ms ? `transform ${sp.ms}ms ${sp.easing}` : "none";
//       card.style.transform = "translate3d(0, 0, 0)";
//       if (scrim) {
//         scrim.style.transition = sp.ms ? `opacity ${Math.min(sp.ms, 240)}ms ease` : "none";
//         scrim.style.opacity = "1";
//       }
//       settleTimer = window.setTimeout(() => {
//         card.style.transition = "";
//         card.style.transform = "";
//         if (scrim) {
//           scrim.style.transition = "";
//           scrim.style.opacity = "";
//         }
//       }, sp.ms + 20);
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!g) return;
//       const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
//       if (!mine) return;
//       const cur = g;
//       g = null;
//       if (cur.mode !== "drag") return;
//       settle(cur, e.type === "touchcancel", e.timeStamp);
//     };

//     card.addEventListener("touchstart", onStart, { passive: true });
//     card.addEventListener("touchmove", onMove, { passive: false });
//     card.addEventListener("touchend", onEnd, { passive: true });
//     card.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       card.removeEventListener("touchstart", onStart);
//       card.removeEventListener("touchmove", onMove);
//       card.removeEventListener("touchend", onEnd);
//       card.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//     };
//   }, [isMobile, onClose]);

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-via={morph ? via : "slide"}
//       data-mode={mode}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             onFocus={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "true";
//             }}
//             onBlur={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "false";
//             }}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div
//           ref={chipsRef}
//           className="gsp-chips"
//           role="radiogroup"
//           aria-label={t("dashboard.search.scope", "Search in")}
//         >
//           {SCOPES.map((s) => {
//             const count = chipCounts?.[s];
//             const selected = scope === s;
//             return (
//               <button
//                 key={s}
//                 ref={(el) => {
//                   chipRefs.current[s] = el;
//                 }}
//                 type="button"
//                 role="radio"
//                 aria-checked={selected}
//                 tabIndex={-1}
//                 data-empty={count && count.n === 0 ? "true" : undefined}
//                 onMouseDown={keepInputFocus}
//                 onClick={() => changeScope(s)}
//                 className={cn("gsp-chip", selected ? "text-primary" : "text-muted-foreground")}
//               >
//                 {scopeLabel(s)}
//                 {count && <span className="gsp-chip__n">{count.text}</span>}
//               </button>
//             );
//           })}
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           {hasRows && (
//             <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//               <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                 <div className="gsp-lantern__ember text-primary" />
//                 <div className="gsp-lantern__pebble" />
//                 <div className="gsp-lantern__bar text-primary" />
//               </div>

//               {sections.map((section) => (
//                 <div
//                   key={section.id}
//                   role="group"
//                   aria-labelledby={`${uid}-g-${section.id}`}
//                   className="gsp-group"
//                   data-stale={section.kind === "records" && stale ? "true" : undefined}
//                 >
//                   <div className="gsp-headline bg-popover text-muted-foreground">
//                     <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                     {section.count != null && (
//                       <span className="gsp-headline__count">
//                         {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                       </span>
//                     )}
//                     {section.kind === "recent" && (
//                       <button
//                         type="button"
//                         tabIndex={-1}
//                         onMouseDown={keepInputFocus}
//                         onClick={() => {
//                           clearRecent();
//                           setRecent([]);
//                         }}
//                         className="gsp-more text-muted-foreground"
//                       >
//                         {t("dashboard.search.clearRecent", "Clear")}
//                       </button>
//                     )}
//                     {section.more && scope === "all" && section.category && (
//                       <button
//                         type="button"
//                         tabIndex={-1}
//                         onMouseDown={keepInputFocus}
//                         onClick={() => changeScope(section.category as CategoryKey)}
//                         className="gsp-more text-primary"
//                       >
//                         {t("dashboard.search.seeAll", "See all")}
//                         <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                       </button>
//                     )}
//                   </div>

//                   {section.rows.map((row) => {
//                     const index = indexByKey.get(row.key) ?? -1;
//                     const isActive = index === active;
//                     const tone = TONES[row.tone];
//                     const Icon = row.icon;
//                     // records are highlighted by the query they were fetched for, sections by what is typed
//                     const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                     return (
//                       <Link
//                         key={row.key}
//                         id={optionId(row.key)}
//                         to={row.route}
//                         role="option"
//                         aria-selected={isActive}
//                         tabIndex={-1}
//                         draggable={false}
//                         data-active={isActive}
//                         className="gsp-row"
//                         style={{ "--i": clamp(index, 0, INTRO_MAX_ROWS) } as CSSProperties}
//                         onMouseDown={keepInputFocus /* keep focus in the input */}
//                         onPointerMove={(e) => onRowPointerMove(e, index)}
//                         onPointerDown={pressRow}
//                         onPointerUp={releaseRow}
//                         onPointerCancel={releaseRow}
//                         onPointerLeave={releaseRow}
//                         onClick={(e) => onRowClick(e, row)}
//                       >
//                         <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                           <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                         </span>
//                         <span className="gsp-row__text">
//                           <span className="gsp-row__title">
//                             <HighlightedText text={row.title} query={highlight} />
//                           </span>
//                           {row.meta.length > 0 && (
//                             <span className="gsp-row__meta text-muted-foreground">
//                               {row.meta.map((part, i) => (
//                                 <span key={`${i}-${part}`}>{part}</span>
//                               ))}
//                             </span>
//                           )}
//                         </span>
//                         {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                         <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                       </Link>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           )}

//           {mode === "hint" && (
//             <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//               {t("dashboard.search.minChars", {
//                 defaultValue: "Keep typing ({{min}}+ characters)...",
//                 min: MIN_QUERY_LENGTH,
//               })}
//             </p>
//           )}

//           {showSkeleton && (
//             <div aria-hidden="true">
//               {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                 <div key={i} className="gsp-skel">
//                   <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                   <div className="flex-1 space-y-2">
//                     <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                     <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {showNoMatchNote && (
//             <p className="gsp-note text-muted-foreground">
//               {t("dashboard.search.noRecords", {
//                 defaultValue: "No records match “{{q}}”",
//                 q,
//                 interpolation: { escapeValue: false },
//               })}
//             </p>
//           )}

//           {showErrorNote && (
//             <div className="gsp-note text-muted-foreground">
//               <span>
//                 {t("dashboard.search.failedSome", {
//                   defaultValue: "Couldn't load {{what}}",
//                   what: failedWhat,
//                   interpolation: { escapeValue: false },
//                 })}
//               </span>
//               <button
//                 type="button"
//                 onMouseDown={keepInputFocus}
//                 onClick={retry}
//                 className="gsp-more text-primary"
//               >
//                 <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {showEmpty && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                 <SearchX className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">
//                 {t("dashboard.search.noResults", {
//                   defaultValue: "No results for “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {scope === "all"
//                   ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                   : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//               </p>
//               {scope !== "all" && (
//                 <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                   {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                 </button>
//               )}
//             </div>
//           )}

//           {showErrorState && (
//             <div className="gsp-state">
//               <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                 <CloudOff className="h-5 w-5" aria-hidden="true" />
//               </span>
//               <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//               <p className="gsp-state__hint text-muted-foreground">
//                 {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//               </p>
//               <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                 <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                 {t("dashboard.search.retry", "Retry")}
//               </button>
//             </div>
//           )}

//           {mode === "browse" && !hasRows && (
//             <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//               {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//             </p>
//           )}

//           <div className="sr-only" role="status" aria-live="polite">
//             {srStatus}
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// // is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// // its way. Past the arm point the pill gives less and less (friction, not a wall). A ring fills around the
// // lens as the pull progresses; where it arms, the ring completes, the lens lights and "Pull to search"
// // becomes "Release to search". Listeners are passive, so the page scrolls exactly as before. The browser's
// // own pull-to-refresh would race the same gesture, so it is switched off (overscroll-behavior) while this
// // is active. Opt a region out with data-no-pull-search.
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   progressRef: RefObject<SVGCircleElement | null>,
//   onCommit: (from: PullRect) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     const ring = progressRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: {
//       id: number;
//       x0: number;
//       y0: number;
//       engaged: boolean;
//       armed: boolean;
//       travel: number;
//       /** last finger sample, for velocity (smoothed) */
//       y: number;
//       t: number;
//       v: number;
//       /** how far the pill has been pulled (after resistance) */
//       offset: number;
//     } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // The pill slides in from above the screen and is in its slot once the pull has gone `travel`; beyond
//     // that it keeps going a little (`over`). Written straight onto the elements: no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       const over = Math.max(0, offset - travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//       if (ring) ring.style.strokeDashoffset = String(1 - p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//         if (ring) ring.style.strokeDashoffset = "1";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = {
//         id: t.identifier,
//         x0: t.clientX,
//         y0: t.clientY,
//         engaged: false,
//         armed: false,
//         travel: lastTravel,
//         y: t.clientY,
//         t: e.timeStamp,
//         v: 0,
//         offset: 0,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         track.y = t.clientY;
//         track.t = e.timeStamp;
//         window.clearTimeout(settleTimer);
//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//       }

//       // finger velocity, smoothed: a quick flick should not need the whole distance
//       const dtv = e.timeStamp - track.t;
//       if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
//       track.y = t.clientY;
//       track.t = e.timeStamp;

//       // resistance: the pill gives less than the finger does, and less again past its slot
//       const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       const offset = Math.min(
//         raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
//         track.travel + PULL_OVERSHOOT_MAX_PX,
//       );
//       track.offset = offset;
//       paint(offset, track.travel);

//       // a little hysteresis, so hovering on the line does not flicker the hint
//       const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) {
//           try {
//             navigator.vibrate?.(8); // a tick where the platform has one (Android)
//           } catch {
//             /* no haptics here */
//           }
//         }
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       // a finger that paused before it lifted has no velocity worth acting on
//       const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
//       const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
//       if (e.type === "touchend" && (cur.armed || flick)) {
//         // the pill goes to its slot: that box is where the sheet's input row will be
//         pill.style.transition = "none";
//         pill.style.transform = "translate3d(0, 0, 0)";
//         const r = pill.getBoundingClientRect();
//         hide(true);
//         commitRef.current({ top: r.top, left: r.left, width: r.width, height: r.height });
//         return;
//       }
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef, progressRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   via: Via;
//   /** set when the sheet grows out of a pill: the box it started from */
//   from: PullRect | null;
// }

// let sessionCounter = 0;
// const newSession = (via: Via = "key", from: PullRect | null = null): Session => ({
//   id: ++sessionCounter,
//   closing: false,
//   via,
//   from,
// });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   const progressRef = useRef<SVGCircleElement>(null);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   /** keyboard and "/": no box to grow out of */
//   const openPalette = useCallback(() => setSession((s) => (s && !s.closing ? s : newSession())), []);
//   /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
//   const openFromTrigger = useCallback(() => {
//     const from = isMobile ? rectOf(triggerRef.current) : null;
//     setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
//   }, [isMobile]);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   /** where the sheet folds back to: the header pill as it is now, or the slot the pulled pill rested in */
//   const getOrigin = useCallback((): PullRect | null => {
//     if (!session) return null;
//     return session.via === "trigger" ? rectOf(triggerRef.current) : session.from;
//   }, [session]);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback((from: PullRect) => flushSync(() => setSession(newSession("pull", from))), []);
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, progressRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openFromTrigger}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           via={session.via}
//           from={session.from}
//           getOrigin={getOrigin}
//           onClose={closePalette}
//           onExited={finishClose}
//         />
//       )}

//       {pullEnabled &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
//                   <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
//                 </svg>
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 <span className="gsp-pull-pill__hint" data-for="pull">
//                   {t("dashboard.search.pullHint", "Pull to search")}
//                 </span>
//                 <span className="gsp-pull-pill__hint text-foreground" data-for="release">
//                   {t("dashboard.search.releaseHint", "Release to search")}
//                 </span>
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import { CLIP_OPEN, clamp, clipFromBox, haptic, rectOf, reducedMotion, springTween, type Box } from "./search-motion";
// import type { LiquidPull } from "./liquid_pull";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few. The highlight is one clip-path window that glides between
//      chips, so the colour change is exact at every frame.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.

//    Phones: the sheet is one object that lives in the search pill
//    · Pull down at the very top of any page. A drop of the sheet's surface forms at the top edge and
//      follows the finger on a loose spring, stretching on a thinning thread (liquid-pull.ts, Three.js,
//      loaded on idle). At the arm point the thread snaps, the drop springs up into the slot and widens
//      into the field: "Release to search". A quick flick opens it early.
//    · Tapping the header pill opens it the same way, out of that pill.
//    · Closing runs it backwards: the sheet folds into the pill it came from, and (after a pull) the drop
//      is drawn back up into the ceiling.
//    · The sheet drags from anywhere: grabber, input row, chips, or the results at the top. A flick throws
//      it away at the speed of the finger; a short pull settles back on a spring that carries the finger's
//      velocity. Swiping the results sideways changes the scope. Scrolling them puts the keyboard away.
//    · GSAP drives all of it on phones (core only, numeric properties only). Reduced motion, or no
//      WebGL, falls back to plain fades and the DOM pill: nothing is ever missing, only still.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";
// /** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
// type Via = "pull" | "trigger" | "key";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** the sheet growing out of its pill and folding back into it (expo.out: most of the move happens in the
//  *  first quarter, so it is usable at once and the tail is just settling) */
// const MORPH_OPEN_S = 0.8;
// const MORPH_CLOSE_S = 0.5;
// const SLIDE_OPEN_S = 0.7;
// const SLIDE_CLOSE_S = 0.5;
// /** the scope highlight, and the results sliding in the direction of the scope change */
// const SCOPE_GLIDE_S = 0.55;
// const SCOPE_GLIDE_DESKTOP_S = 0.3;
// /** how many rows animate in on open / when the first results land: it never delays a tap */
// const WAVE_MAX_ROWS = 7;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** finger travel before the sheet decides whether this is a drag, a swipe or a scroll */
// const DRAG_SLOP_PX = 6;
// /** a cancelled drag settles on a spring (Apple's duration/bounce) that starts with the finger's velocity */
// const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
// /** swiping the results sideways changes the scope: far enough, or a flick that has moved a little */
// const SWIPE_COMMIT_PX = 64;
// const SWIPE_FLICK_PX_PER_MS = 0.45;
// /** a swipe that starts this close to a screen edge belongs to the browser's back gesture */
// const SWIPE_EDGE_PX = 20;
// /** a vertical swipe over the results this far takes the keyboard away */
// const KEYBOARD_DISMISS_PX = 10;
// /** longer than every exit, so a missing end event never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// const EXIT_FALLBACK_GSAP_MS = 1100;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
// const PULL_OVERSHOOT = 0.25;
// const PULL_OVERSHOOT_MAX_PX = 28;
// /** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
// const PULL_FLICK_PX_PER_MS = 0.6;
// const PULL_FLICK_MIN_FRAC = 0.4;
// /** --sh2-ease-drawer, for the DOM pill's fallback transitions (inline styles cannot read the token) */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// function clearRecent() {
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   clearRecent();
// }

// // ---------------------------------------------------------------------------
// // Small hooks and helpers
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** how it was opened: decides whether it grows out of (and folds back into) a pill */
//   via: Via;
//   /** the box the sheet grows out of when it opened (pull: the drop; trigger: the header pill) */
//   from: Box | null;
//   /** where the sheet folds back to, measured at close time (the header pill may have moved) */
//   getOrigin: () => Box | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
//   /** the fold has reached its pill: after a pull, the drop is drawn back up into the ceiling */
//   onFolded: () => void;
// }

// function SearchPalette({ closing, via, from, getOrigin, onClose, onExited, onFolded }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const chipsInnerRef = useRef<HTMLDivElement>(null);
//   const litRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const bodyInnerRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   /** the scope highlight's window, in px from the left and right of the chip row: tweened, then written as a clip-path */
//   const litState = useRef({ l: 0, r: 0, h: 30 });
//   const openTlRef = useRef<gsap.core.Timeline | null>(null);
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   const closingRef = useRef(closing);
//   closingRef.current = closing;
//   const scopeRef = useRef<Scope>(scope);
//   scopeRef.current = scope;
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const hadRecordsRef = useRef(false);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   /** phones: GSAP drives the sheet. Reduced motion gets the plain CSS fade instead (no morph, no stagger) */
//   const motion = isMobile && !reducedMotion();
//   /** the sheet grows out of a pill (and folds back into it) */
//   const morph = motion && (via === "pull" || via === "trigger") && !!from;

//   // focus in
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//     const root = rootRef.current;
//     if (root) root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
//   }, []);

//   // lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet lives in the *visual* viewport, so it sits right on top of the on-screen keyboard
//   // instead of hiding behind it. Written straight onto the root (no CSS variable: those inherit, and
//   // every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     const sync = () => {
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${vv.height}px`;
//       root.style.bottom = "auto";
//       root.dataset.kb = window.innerHeight - vv.height > 120 ? "true" : "false";
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       delete root.dataset.kb;
//     };
//   }, [isMobile]);

//   // --- Opening (phones) ------------------------------------------------------------------------------
//   // The sheet grows out of the box it came from (the drop that was pulled down, or the header pill that
//   // was tapped): the card starts clipped to that box and the clip opens to the whole sheet. Then the
//   // furniture settles in behind it. Declared after the viewport effect above, so the card is measured at
//   // its final size. Without a pill to grow out of (keyboard, "/") it simply rises.
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!motion || !card || !scrim) return;
//     const ctx = gsap.context(() => {
//       const r = card.getBoundingClientRect();
//       const tl = gsap.timeline();
//       openTlRef.current = tl;

//       tl.fromTo(
//         scrim,
//         { opacity: via === "pull" ? 1 : 0 },
//         { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" },
//         0,
//       );

//       let at = 0.05;
//       if (morph && from) {
//         // a small start (the drop, the header pill) would show a sliver of whatever sits under it, so the
//         // furniture comes in once the window has some size; the full-width pill already shows what is there
//         const small = from.width < r.width * 0.8;
//         at = small ? 0.16 : 0.05;
//         tl.fromTo(
//           card,
//           { clipPath: clipFromBox(r, from) },
//           { clipPath: CLIP_OPEN, duration: MORPH_OPEN_S, ease: "expo.out", clearProps: "clipPath" },
//           0,
//         );
//         if (small) {
//           const furniture = card.querySelectorAll<HTMLElement>(".gsp-head, .gsp-chips, .gsp-body");
//           tl.fromTo(
//             furniture,
//             { opacity: 0 },
//             { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" },
//             0.12,
//           );
//         }
//       } else {
//         tl.fromTo(
//           card,
//           { yPercent: 100 },
//           { yPercent: 0, duration: SLIDE_OPEN_S, ease: "expo.out", clearProps: "transform" },
//           0,
//         );
//       }

//       const grab = card.querySelector<HTMLElement>(".gsp-grab");
//       const chips = card.querySelector<HTMLElement>(".gsp-chips__inner");
//       const rows = Array.from(card.querySelectorAll<HTMLElement>(".gsp-row")).slice(0, WAVE_MAX_ROWS);
//       if (grab) {
//         tl.from(grab, { opacity: 0, scaleX: 0.4, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, at);
//       }
//       if (chips) {
//         tl.from(chips, { opacity: 0, y: 8, duration: 0.7, ease: "expo.out", clearProps: "opacity,transform" }, at + 0.04);
//       }
//       if (rows.length > 0) {
//         tl.from(
//           rows,
//           { opacity: 0, y: 14, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
//           at + 0.1,
//         );
//       }
//     });
//     return () => {
//       openTlRef.current = null;
//       ctx.revert();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // --- Closing (phones) ------------------------------------------------------------------------------
//   // Opening backwards: the sheet folds into the pill it came from, then fades in its last stretch so
//   // nothing blinks out; if that pill is not on screen any more it slides down instead. Reduced motion
//   // leaves this to the CSS fade (onAnimationEnd below).
//   useLayoutEffect(() => {
//     if (!closing || !motion) return;
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!card || !scrim) return;
//     const ctx = gsap.context(() => {
//       openTlRef.current?.kill();
//       const target = morph ? getOrigin() : null;
//       const tl = gsap.timeline({ onComplete: onExited });
//       tl.to(scrim, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
//       if (target) {
//         const r = card.getBoundingClientRect();
//         const fadeAt = MORPH_CLOSE_S - 0.2;
//         tl.fromTo(
//           card,
//           { clipPath: CLIP_OPEN },
//           { clipPath: clipFromBox(r, target), duration: MORPH_CLOSE_S, ease: "expo.out" },
//           0,
//         )
//           .to(card, { opacity: 0, duration: 0.16, ease: "power2.out" }, fadeAt)
//           .call(onFolded, [], fadeAt);
//       } else {
//         tl.to(card, { yPercent: 100, duration: SLIDE_CLOSE_S, ease: "expo.out" }, 0);
//       }
//     });
//     return () => ctx.revert();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [closing]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, motion ? EXIT_FALLBACK_GSAP_MS : EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited, motion]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // The first results to land (after the skeleton, or after the field was cleared) rise in one after
//   // another. A later list replaces them in place: this never replays on a keystroke. Phones only.
//   useLayoutEffect(() => {
//     const had = hadRecordsRef.current;
//     hadRecordsRef.current = hasRecordRows;
//     if (!motion || !hasRecordRows || had) return;
//     const list = listRef.current;
//     if (!list) return;
//     const els = Array.from(list.querySelectorAll<HTMLElement>('.gsp-group[data-kind="records"] .gsp-row')).slice(
//       0,
//       WAVE_MAX_ROWS,
//     );
//     if (els.length === 0) return;
//     const tween = gsap.fromTo(
//       els,
//       { opacity: 0, y: 12 },
//       { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, clearProps: "opacity,transform" },
//     );
//     return () => {
//       tween.kill();
//       gsap.set(els, { clearProps: "opacity,transform" });
//     };
//   }, [hasRecordRows, motion]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
//   // query: that is when Go opens the top match, so that is when "the selection" means something.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still opening measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + body.clientHeight) body.scrollTop = bottom + 8 - body.clientHeight;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   // `dir` is the way the scope moved along the chip row; the results slide in from that side
//   const changeScope = useCallback(
//     (next: Scope, dir?: 1 | -1) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       const prev = scopeRef.current;
//       if (next !== prev) {
//         if (isMobile) haptic("select");
//         const inner = bodyInnerRef.current;
//         if (motion && inner) {
//           const d = dir ?? (SCOPES.indexOf(next) > SCOPES.indexOf(prev) ? 1 : -1);
//           gsap.fromTo(
//             inner,
//             { x: d * 22, opacity: 0.4 },
//             { x: 0, opacity: 1, duration: SCOPE_GLIDE_S, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" },
//           );
//         }
//       }
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
//       const input = inputRef.current;
//       if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
//     },
//     [dequeue, isMobile, motion],
//   );
//   const changeScopeRef = useRef(changeScope);
//   changeScopeRef.current = changeScope;

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // The scope highlight: a second copy of the chips in the active colours, clipped to a window over the
//   // chosen chip. The window glides (GSAP tweens its edges, we write the clip-path), so the colour change
//   // is exact at every frame and the label is never doubled. Counts appearing change the chips' widths,
//   // so a resize re-places the window: in place, unless it is mid-glide (then it retargets).
//   const placeLit = useCallback(
//     (animate: boolean) => {
//       const chip = chipRefs.current[scopeRef.current];
//       const inner = chipsInnerRef.current;
//       const lit = litRef.current;
//       if (!chip || !inner || !lit) return;
//       const st = litState.current;
//       const l = chip.offsetLeft;
//       const r = Math.max(0, inner.offsetWidth - l - chip.offsetWidth);
//       st.h = chip.offsetHeight;
//       const apply = () => {
//         lit.style.clipPath = `inset(0px ${st.r}px 0px ${st.l}px round ${st.h / 2}px)`;
//       };
//       if (!animate || reducedMotion()) {
//         gsap.killTweensOf(st);
//         st.l = l;
//         st.r = r;
//         apply();
//         return;
//       }
//       gsap.to(st, {
//         l,
//         r,
//         duration: isMobile ? SCOPE_GLIDE_S : SCOPE_GLIDE_DESKTOP_S,
//         ease: "expo.out",
//         overwrite: true,
//         onUpdate: apply,
//       });
//     },
//     [isMobile],
//   );
//   const litFirstRun = useRef(true);
//   useLayoutEffect(() => {
//     placeLit(!litFirstRun.current);
//     litFirstRun.current = false;
//   }, [scope, placeLit]);
//   useEffect(() => {
//     const inner = chipsInnerRef.current;
//     if (!inner || typeof ResizeObserver === "undefined") return;
//     const ro = new ResizeObserver(() => placeLit(gsap.isTweening(litState.current)));
//     ro.observe(inner);
//     return () => {
//       ro.disconnect();
//       gsap.killTweensOf(litState.current);
//     };
//   }, [placeLit]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- The sheet answers the finger from anywhere (phones) ----------------------------------------------
//   // One gesture handler on the card for all of it. The first few pixels decide what the gesture is:
//   //   · down and mostly vertical, from the grabber, the input row, the chips, or the results when they are
//   //     at the very top: a DRAG of the sheet
//   //   · mostly sideways over the results: a SWIPE between scopes
//   //   · anything else is left to the browser (a chip row scroll, a list scroll, a caret handle)
//   // Everything is written straight onto transforms (GSAP quickSetters), never through React state.
//   //  · a flick dismisses (velocity, not just distance), and the sheet leaves at the speed it was thrown
//   //  · a short pull settles back on a spring that starts with the finger's velocity, from wherever the
//   //    sheet is right now (grabbing it mid-spring does not jump)
//   //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
//   //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
//   useEffect(() => {
//     const card = cardRef.current;
//     const inner = bodyInnerRef.current;
//     if (!card || !inner || !isMobile) return;

//     const setY = gsap.quickSetter(card, "y", "px") as (v: number) => void;
//     const setX = gsap.quickSetter(inner, "x", "px") as (v: number) => void;
//     const setO = gsap.quickSetter(inner, "opacity") as (v: number) => void;

//     type Source = "grab" | "head" | "chips" | "body";
//     type Gesture = {
//       id: number;
//       src: Source;
//       x0: number;
//       y0: number;
//       /** where the sheet already was when the drag took over */
//       base: number;
//       mode: "pending" | "drag" | "swipe" | "scroll";
//       canDrag: boolean;
//       lastX: number;
//       lastY: number;
//       lastT: number;
//       vx: number;
//       vy: number;
//       dx: number;
//       dy: number;
//       blurred: boolean;
//     };
//     let g: Gesture | null = null;
//     let leaving = false;
//     let spring: gsap.core.Tween | null = null;

//     const sourceOf = (target: EventTarget | null): Source | null => {
//       const el = target instanceof Element ? target : null;
//       if (!el) return null;
//       if (el.closest(".gsp-grab")) return "grab";
//       if (el.closest(".gsp-head")) return "head";
//       if (el.closest(".gsp-chips")) return "chips";
//       if (el.closest(".gsp-body")) return "body";
//       return null;
//     };

//     const onStart = (e: TouchEvent) => {
//       if (g || leaving || closingRef.current || e.touches.length !== 1) return;
//       const src = sourceOf(e.target);
//       if (!src) return;
//       const t = e.touches[0];
//       // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
//       const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
//       g = {
//         id: t.identifier,
//         src,
//         x0: t.clientX,
//         y0: t.clientY,
//         base: 0,
//         mode: "pending",
//         canDrag: !scrolled,
//         lastX: t.clientX,
//         lastY: t.clientY,
//         lastT: e.timeStamp,
//         vx: 0,
//         vy: 0,
//         dx: 0,
//         dy: 0,
//         blurred: false,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!g) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
//       if (!t) return;
//       const dxRaw = t.clientX - g.x0;
//       const dyRaw = t.clientY - g.y0;

//       if (g.mode === "pending") {
//         const adx = Math.abs(dxRaw);
//         const ady = Math.abs(dyRaw);
//         if (adx < DRAG_SLOP_PX && ady < DRAG_SLOP_PX) return;
//         if (g.canDrag && dyRaw > 0 && dyRaw > adx * 1.2) {
//           // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
//           spring?.kill();
//           spring = null;
//           g.base = Number(gsap.getProperty(card, "y")) || 0;
//           g.mode = "drag";
//           g.y0 = t.clientY;
//           g.lastY = t.clientY;
//           g.lastT = e.timeStamp;
//           g.vy = 0;
//           if (scrimRef.current) gsap.killTweensOf(scrimRef.current);
//         } else if (
//           g.src === "body" &&
//           adx > ady * 1.6 &&
//           g.x0 > SWIPE_EDGE_PX &&
//           g.x0 < window.innerWidth - SWIPE_EDGE_PX
//         ) {
//           gsap.killTweensOf(inner);
//           g.mode = "swipe";
//           g.x0 = t.clientX;
//           g.lastX = t.clientX;
//           g.lastT = e.timeStamp;
//           g.vx = 0;
//         } else {
//           g.mode = "scroll";
//         }
//       }

//       if (g.mode === "scroll") {
//         // the list is moving under the finger: the keyboard has had its turn
//         if (
//           g.src === "body" &&
//           !g.blurred &&
//           Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
//           document.activeElement === inputRef.current
//         ) {
//           g.blurred = true;
//           inputRef.current?.blur();
//         }
//         return;
//       }

//       if (g.mode === "swipe") {
//         if (e.cancelable) e.preventDefault();
//         const dx = t.clientX - g.x0;
//         const dtm = e.timeStamp - g.lastT;
//         if (dtm > 0) g.vx = 0.6 * ((t.clientX - g.lastX) / dtm) + 0.4 * g.vx;
//         g.lastX = t.clientX;
//         g.lastT = e.timeStamp;
//         g.dx = dx;
//         // the way there is open if there is a scope on that side; at the ends it gives much less
//         const hasNext = !!SCOPES[SCOPES.indexOf(scopeRef.current) + (dx < 0 ? 1 : -1)];
//         setX(dx * (hasNext ? 0.3 : 0.1));
//         setO(1 - Math.min(0.35, Math.abs(dx) / 500));
//         return;
//       }

//       // drag
//       if (e.cancelable) e.preventDefault();
//       const raw = g.base + (t.clientY - g.y0);
//       // pulling up meets friction instead of a wall
//       const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//       const dtm = e.timeStamp - g.lastT;
//       if (dtm > 0) g.vy = 0.6 * ((t.clientY - g.lastY) / dtm) + 0.4 * g.vy;
//       g.lastY = t.clientY;
//       g.lastT = e.timeStamp;
//       g.dy = dy;
//       setY(dy);
//       if (scrimRef.current) {
//         gsap.set(scrimRef.current, { opacity: Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight) });
//       }
//     };

//     const settleDrag = (cur: Gesture, cancelled: boolean, now: number) => {
//       const scrim = scrimRef.current;
//       const reduced = reducedMotion();
//       // a finger that stopped before it lifted has no velocity worth carrying
//       const v = now - cur.lastT > 80 ? 0 : cur.vy;
//       const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//       const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

//       if (dismiss) {
//         leaving = true;
//         if (reduced) {
//           onClose(false);
//           return;
//         }
//         // it leaves at the speed it was thrown
//         const remaining = card.offsetHeight - Math.max(0, cur.dy);
//         const seconds = clamp(remaining / Math.max(v, 1.2), 160, 280) / 1000;
//         gsap.to(card, {
//           y: card.offsetHeight + 40,
//           duration: seconds,
//           ease: "power3.out",
//           overwrite: "auto",
//           onComplete: () => onClose(false),
//         });
//         if (scrim) gsap.to(scrim, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true });
//         return;
//       }

//       if (reduced) {
//         gsap.set(card, { clearProps: "transform" });
//         if (scrim) gsap.set(scrim, { clearProps: "opacity" });
//         return;
//       }
//       spring = springTween({
//         from: cur.dy,
//         to: 0,
//         velocity: v * 1000,
//         duration: SNAP_SPRING.duration,
//         bounce: SNAP_SPRING.bounce,
//         onUpdate: setY,
//         onComplete: () => {
//           gsap.set(card, { clearProps: "transform" });
//         },
//       });
//       if (scrim) {
//         gsap.to(scrim, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true, clearProps: "opacity" });
//       }
//     };

//     const settleSwipe = (cur: Gesture, now: number) => {
//       const dir: 1 | -1 = cur.dx < 0 ? 1 : -1;
//       const next = SCOPES[SCOPES.indexOf(scopeRef.current) + dir];
//       const v = now - cur.lastT > 80 ? 0 : cur.vx;
//       const commit =
//         !!next &&
//         (Math.abs(cur.dx) > SWIPE_COMMIT_PX || (Math.abs(v) > SWIPE_FLICK_PX_PER_MS && Math.abs(cur.dx) > 24));
//       if (commit && next) {
//         changeScopeRef.current(next, dir);
//         return;
//       }
//       if (reducedMotion()) {
//         gsap.set(inner, { clearProps: "transform,opacity" });
//         return;
//       }
//       gsap.to(inner, {
//         x: 0,
//         opacity: 1,
//         duration: 0.45,
//         ease: "power3.out",
//         overwrite: true,
//         clearProps: "transform,opacity",
//       });
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!g) return;
//       const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
//       if (!mine) return;
//       const cur = g;
//       g = null;
//       if (cur.mode === "drag") settleDrag(cur, e.type === "touchcancel", e.timeStamp);
//       else if (cur.mode === "swipe") settleSwipe(e.type === "touchcancel" ? { ...cur, dx: 0 } : cur, e.timeStamp);
//     };

//     card.addEventListener("touchstart", onStart, { passive: true });
//     card.addEventListener("touchmove", onMove, { passive: false });
//     card.addEventListener("touchend", onEnd, { passive: true });
//     card.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       card.removeEventListener("touchstart", onStart);
//       card.removeEventListener("touchmove", onMove);
//       card.removeEventListener("touchend", onEnd);
//       card.removeEventListener("touchcancel", onEnd);
//       spring?.kill();
//       gsap.killTweensOf(inner);
//     };
//   }, [isMobile, onClose]);

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-motion={motion ? "gsap" : "css"}
//       data-mode={mode}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             onFocus={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "true";
//             }}
//             onBlur={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "false";
//             }}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div ref={chipsRef} className="gsp-chips">
//           <div
//             ref={chipsInnerRef}
//             className="gsp-chips__inner"
//             role="radiogroup"
//             aria-label={t("dashboard.search.scope", "Search in")}
//           >
//             {SCOPES.map((s) => {
//               const count = chipCounts?.[s];
//               return (
//                 <button
//                   key={s}
//                   ref={(el) => {
//                     chipRefs.current[s] = el;
//                   }}
//                   type="button"
//                   role="radio"
//                   aria-checked={scope === s}
//                   tabIndex={-1}
//                   data-empty={count && count.n === 0 ? "true" : undefined}
//                   onMouseDown={keepInputFocus}
//                   onClick={() => changeScope(s)}
//                   className="gsp-chip text-muted-foreground"
//                 >
//                   {scopeLabel(s)}
//                   {count && <span className="gsp-chip__n">{count.text}</span>}
//                 </button>
//               );
//             })}
//             {/* the highlight: the same chips in the active colours, clipped to a window over the chosen one */}
//             <div ref={litRef} className="gsp-chips__lit" aria-hidden="true">
//               {SCOPES.map((s) => {
//                 const count = chipCounts?.[s];
//                 return (
//                   <span key={s} className="gsp-chip gsp-chip--lit bg-popover text-primary">
//                     {scopeLabel(s)}
//                     {count && <span className="gsp-chip__n">{count.text}</span>}
//                   </span>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           <div ref={bodyInnerRef} className="gsp-body__inner">
//             {hasRows && (
//               <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//                 <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                   <div className="gsp-lantern__ember text-primary" />
//                   <div className="gsp-lantern__pebble" />
//                   <div className="gsp-lantern__bar text-primary" />
//                 </div>

//                 {sections.map((section) => (
//                   <div
//                     key={section.id}
//                     role="group"
//                     aria-labelledby={`${uid}-g-${section.id}`}
//                     className="gsp-group"
//                     data-kind={section.kind}
//                     data-stale={section.kind === "records" && stale ? "true" : undefined}
//                   >
//                     <div className="gsp-headline bg-popover text-muted-foreground">
//                       <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                       {section.count != null && (
//                         <span className="gsp-headline__count">
//                           {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                         </span>
//                       )}
//                       {section.kind === "recent" && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => {
//                             clearRecent();
//                             setRecent([]);
//                           }}
//                           className="gsp-more text-muted-foreground"
//                         >
//                           {t("dashboard.search.clearRecent", "Clear")}
//                         </button>
//                       )}
//                       {section.more && scope === "all" && section.category && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => changeScope(section.category as CategoryKey)}
//                           className="gsp-more text-primary"
//                         >
//                           {t("dashboard.search.seeAll", "See all")}
//                           <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                         </button>
//                       )}
//                     </div>

//                     {section.rows.map((row) => {
//                       const index = indexByKey.get(row.key) ?? -1;
//                       const isActive = index === active;
//                       const tone = TONES[row.tone];
//                       const Icon = row.icon;
//                       // records are highlighted by the query they were fetched for, sections by what is typed
//                       const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                       return (
//                         <Link
//                           key={row.key}
//                           id={optionId(row.key)}
//                           to={row.route}
//                           role="option"
//                           aria-selected={isActive}
//                           tabIndex={-1}
//                           draggable={false}
//                           data-active={isActive}
//                           className="gsp-row"
//                           onMouseDown={keepInputFocus /* keep focus in the input */}
//                           onPointerMove={(e) => onRowPointerMove(e, index)}
//                           onPointerDown={pressRow}
//                           onPointerUp={releaseRow}
//                           onPointerCancel={releaseRow}
//                           onPointerLeave={releaseRow}
//                           onClick={(e) => onRowClick(e, row)}
//                         >
//                           {/* the row's own box is moved by the entrance; the press scales this one */}
//                           <span className="gsp-row__in">
//                             <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                               <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                             </span>
//                             <span className="gsp-row__text">
//                               <span className="gsp-row__title">
//                                 <HighlightedText text={row.title} query={highlight} />
//                               </span>
//                               {row.meta.length > 0 && (
//                                 <span className="gsp-row__meta text-muted-foreground">
//                                   {row.meta.map((part, i) => (
//                                     <span key={`${i}-${part}`}>{part}</span>
//                                   ))}
//                                 </span>
//                               )}
//                             </span>
//                             {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                             <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                           </span>
//                         </Link>
//                       );
//                     })}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {mode === "hint" && (
//               <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//                 {t("dashboard.search.minChars", {
//                   defaultValue: "Keep typing ({{min}}+ characters)...",
//                   min: MIN_QUERY_LENGTH,
//                 })}
//               </p>
//             )}

//             {showSkeleton && (
//               <div aria-hidden="true">
//                 {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                   <div key={i} className="gsp-skel">
//                     <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                     <div className="flex-1 space-y-2">
//                       <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                       <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {showNoMatchNote && (
//               <p className="gsp-note text-muted-foreground">
//                 {t("dashboard.search.noRecords", {
//                   defaultValue: "No records match “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//             )}

//             {showErrorNote && (
//               <div className="gsp-note text-muted-foreground">
//                 <span>
//                   {t("dashboard.search.failedSome", {
//                     defaultValue: "Couldn't load {{what}}",
//                     what: failedWhat,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </span>
//                 <button
//                   type="button"
//                   onMouseDown={keepInputFocus}
//                   onClick={retry}
//                   className="gsp-more text-primary"
//                 >
//                   <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {showEmpty && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                   <SearchX className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">
//                   {t("dashboard.search.noResults", {
//                     defaultValue: "No results for “{{q}}”",
//                     q,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {scope === "all"
//                     ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                     : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//                 </p>
//                 {scope !== "all" && (
//                   <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                     {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                   </button>
//                 )}
//               </div>
//             )}

//             {showErrorState && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                   <CloudOff className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//                 </p>
//                 <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                   <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {mode === "browse" && !hasRows && (
//               <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//                 {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//               </p>
//             )}

//             <div className="sr-only" role="status" aria-live="polite">
//               {srStatus}
//             </div>
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// // is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// // its way. Past the arm point the pill gives less and less (friction, not a wall). Listeners are passive,
// // so the page scrolls exactly as before. The browser's own pull-to-refresh would race the same gesture,
// // so it is switched off (overscroll-behavior) while this is active. Opt a region out with
// // data-no-pull-search.
// //
// // What is drawn: with the liquid renderer (liquid-pull.ts) a drop forms at the top edge and the DOM pill
// // only carries the text and icon, which appear once the drop has become the field. Without it (reduced
// // motion, no WebGL, still loading, context lost) the pill itself comes down: a ring fills around the lens,
// // the lens lights where it arms, and "Pull to search" becomes "Release to search".
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// /** the pill's resting box, from layout (it ignores the transform the pill is moved with) */
// function slotOf(pill: HTMLElement): Box {
//   const cs = getComputedStyle(pill);
//   return {
//     top: parseFloat(cs.top) || 0,
//     left: parseFloat(cs.left) || 0,
//     width: pill.offsetWidth,
//     height: pill.offsetHeight,
//   };
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   progressRef: RefObject<SVGCircleElement | null>,
//   liquidRef: RefObject<LiquidPull | null>,
//   onCommit: (from: Box, slot: Box) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     const ring = progressRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: {
//       id: number;
//       x0: number;
//       y0: number;
//       engaged: boolean;
//       armed: boolean;
//       travel: number;
//       /** last finger sample, for velocity (smoothed) */
//       y: number;
//       t: number;
//       v: number;
//       /** how far the pill has been pulled (after resistance) */
//       offset: number;
//       /** the drop, when WebGL is drawing it */
//       liquid: LiquidPull | null;
//     } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // Fallback (no liquid): the pill slides in from above the screen and is in its slot once the pull has
//     // gone `travel`; beyond that it keeps going a little (`over`). Written straight onto the elements:
//     // no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       const over = Math.max(0, offset - travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//       if (ring) ring.style.strokeDashoffset = String(1 - p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//         delete pill.dataset.liquid;
//         if (ring) ring.style.strokeDashoffset = "1";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track.liquid?.cancel();
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = {
//         id: t.identifier,
//         x0: t.clientX,
//         y0: t.clientY,
//         engaged: false,
//         armed: false,
//         travel: lastTravel,
//         y: t.clientY,
//         t: e.timeStamp,
//         v: 0,
//         offset: 0,
//         liquid: null,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         track.y = t.clientY;
//         track.t = e.timeStamp;
//         window.clearTimeout(settleTimer);

//         const slot = slotOf(pill);
//         track.travel = slot.top + slot.height + 8;
//         lastTravel = track.travel;
//         const liquid = liquidRef.current;
//         track.liquid = liquid && !reducedMotion() && liquid.begin(slot, window.innerWidth) ? liquid : null;

//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//         if (track.liquid) {
//           // the drop is the surface; the pill only carries its text and icon
//           pill.dataset.liquid = "true";
//           pill.style.opacity = "1";
//           pill.style.transform = "translate3d(0, 0, 0)";
//         } else {
//           delete pill.dataset.liquid;
//         }
//       }

//       // finger velocity, smoothed: a quick flick should not need the whole distance
//       const dtv = e.timeStamp - track.t;
//       if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
//       track.y = t.clientY;
//       track.t = e.timeStamp;

//       // resistance: the pill gives less than the finger does, and less again past its slot
//       const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       const offset = Math.min(
//         raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
//         track.travel + PULL_OVERSHOOT_MAX_PX,
//       );
//       track.offset = offset;

//       // a little hysteresis, so hovering on the line does not flicker the hint
//       const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) haptic("arm"); // a tick where the platform has one (Android)
//       }

//       if (track.liquid) {
//         scrim.style.opacity = String(Math.min(1, offset / track.travel));
//         track.liquid.pull(offset, track.travel, t.clientX, armed);
//       } else {
//         paint(offset, track.travel);
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       // a finger that paused before it lifted has no velocity worth acting on
//       const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
//       const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
//       if (e.type === "touchend" && (cur.armed || flick)) {
//         // the sheet grows out of the drop as it is right now (or out of the pill, in its slot)
//         const slot = slotOf(pill);
//         let from: Box;
//         if (cur.liquid) {
//           from = cur.liquid.box();
//           cur.liquid.commit();
//         } else {
//           pill.style.transition = "none";
//           pill.style.transform = "translate3d(0, 0, 0)";
//           from = slot;
//         }
//         hide(true);
//         haptic("commit");
//         commitRef.current(from, slot);
//         return;
//       }
//       cur.liquid?.cancel();
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef, progressRef, liquidRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   via: Via;
//   /** set when the sheet grows out of a pill: the box it started from */
//   from: Box | null;
//   /** after a pull: the pill's resting slot, which the sheet folds back into */
//   slot: Box | null;
// }

// let sessionCounter = 0;
// const newSession = (via: Via = "key", from: Box | null = null, slot: Box | null = null): Session => ({
//   id: ++sessionCounter,
//   closing: false,
//   via,
//   from,
//   slot,
// });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const sessionRef = useRef<Session | null>(null);
//   sessionRef.current = session;
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   const progressRef = useRef<SVGCircleElement>(null);
//   const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
//   const probeSurfaceRef = useRef<HTMLSpanElement>(null);
//   const probeAccentRef = useRef<HTMLSpanElement>(null);
//   const probeForegroundRef = useRef<HTMLSpanElement>(null);
//   const liquidRef = useRef<LiquidPull | null>(null);
//   const retractedFor = useRef(0);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   /** keyboard and "/": no box to grow out of */
//   const openPalette = useCallback(() => {
//     liquidRef.current?.stop();
//     setSession((s) => (s && !s.closing ? s : newSession()));
//   }, []);
//   /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
//   const openFromTrigger = useCallback(() => {
//     liquidRef.current?.stop();
//     const from = isMobile ? rectOf(triggerRef.current) : null;
//     setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
//   }, [isMobile]);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   /** where the sheet folds back to: the header pill as it is now, or the slot the pulled drop settled in */
//   const getOrigin = useCallback((): Box | null => {
//     const s = sessionRef.current;
//     if (!s) return null;
//     return s.via === "trigger" ? rectOf(triggerRef.current) : s.slot;
//   }, []);

//   /** the sheet has folded into the slot after a pull: the drop is drawn back up into the ceiling */
//   const foldedBack = useCallback(() => {
//     const s = sessionRef.current;
//     if (!s || s.via !== "pull" || !s.slot || retractedFor.current === s.id) return;
//     retractedFor.current = s.id;
//     liquidRef.current?.retract(s.slot, window.innerWidth);
//   }, []);

//   // The liquid renderer: created once, on idle, on touch-sized screens that allow motion. It is Three.js,
//   // so it is a dynamic import (a separate chunk, never on the way to first paint). If anything about it
//   // fails, the pull simply uses the DOM pill. It lives for as long as this component does.
//   useEffect(() => {
//     if (!isMobile || reducedMotion()) return;
//     const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
//     if (nav.connection?.saveData) return;
//     const canvas = liquidCanvasRef.current;
//     if (!canvas) return;
//     let cancelled = false;
//     let created: LiquidPull | null = null;

//     const boot = () => {
//       import("./liquid_pull")
//         .then(({ createLiquidPull }) =>
//           createLiquidPull({
//             canvas,
//             probes: {
//               surface: probeSurfaceRef.current,
//               accent: probeAccentRef.current,
//               foreground: probeForegroundRef.current,
//             },
//             // the pill's text and icon ride with the drop
//             onPillOffset: (dy) => {
//               const pill = pillRef.current;
//               if (pill && pill.dataset.liquid === "true") pill.style.transform = `translate3d(0, ${dy}px, 0)`;
//             },
//             onLost: () => {
//               liquidRef.current = null;
//             },
//             onRestored: () => {
//               liquidRef.current = created;
//             },
//           }),
//         )
//         .then((lp) => {
//           if (cancelled) {
//             lp?.dispose();
//             return;
//           }
//           created = lp;
//           liquidRef.current = lp;
//         })
//         .catch(() => {
//           /* the DOM pill is the fallback */
//         });
//     };

//     let handle = 0;
//     const hasIdle = typeof window.requestIdleCallback === "function";
//     if (hasIdle) handle = window.requestIdleCallback(boot, { timeout: 2500 });
//     else handle = window.setTimeout(boot, 800);
//     return () => {
//       cancelled = true;
//       if (hasIdle) window.cancelIdleCallback(handle);
//       else window.clearTimeout(handle);
//       created?.dispose();
//       liquidRef.current = null;
//     };
//   }, [isMobile]);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback(
//     (from: Box, slot: Box) => flushSync(() => setSession(newSession("pull", from, slot))),
//     [],
//   );
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, progressRef, liquidRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openFromTrigger}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           via={session.via}
//           from={session.from}
//           getOrigin={getOrigin}
//           onClose={closePalette}
//           onExited={finishClose}
//           onFolded={foldedBack}
//         />
//       )}

//       {/* the pull layer stays mounted on phones (hidden): the renderer and its canvas live as long as the
//           bar does, instead of being rebuilt every time the palette closes. Order matters: the scrim, then
//           the drop, then the pill's text, all under the palette (z-index 100). */}
//       {isMobile &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <canvas ref={liquidCanvasRef} className="gsp-pull-liquid" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
//                   <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
//                 </svg>
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 <span className="gsp-pull-pill__hint" data-for="pull">
//                   {t("dashboard.search.pullHint", "Pull to search")}
//                 </span>
//                 <span className="gsp-pull-pill__hint text-foreground" data-for="release">
//                   {t("dashboard.search.releaseHint", "Release to search")}
//                 </span>
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//             {/* the theme's own colours, read by the renderer when a pull starts */}
//             <span ref={probeSurfaceRef} className="gsp-probe bg-popover" aria-hidden="true" />
//             <span ref={probeAccentRef} className="gsp-probe text-primary" aria-hidden="true" />
//             <span ref={probeForegroundRef} className="gsp-probe text-foreground" aria-hidden="true" />
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import { CLIP_OPEN, clamp, clipFromBox, haptic, rectOf, reducedMotion, springTween, type Box } from "./search-motion";
// import type { LiquidPull } from "./liquid_pull";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few. The highlight is one clip-path window that glides between
//      chips, so the colour change is exact at every frame.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.

//    Phones: the sheet is one object that lives in the search pill
//    · Pull down at the very top of any page. A drop of the sheet's surface forms at the top edge and
//      follows the finger on a loose spring, stretching on a thinning thread (liquid-pull.ts, Three.js,
//      loaded on idle). At the arm point the thread snaps, the drop springs up into the slot and widens
//      into the field: "Release to search". A quick flick opens it early.
//    · Tapping the header pill opens it the same way, out of that pill.
//    · Closing runs it backwards: the sheet folds into the pill it came from.
//    · The sheet drags from anywhere: grabber, input row, chips, or the results at the top. A flick throws
//      it away at the speed of the finger; a short pull settles back on a spring that carries the finger's
//      velocity. Swiping the results sideways changes the scope. Scrolling them puts the keyboard away.
//    · GSAP drives all of it on phones (core only, numeric properties only). Reduced motion, or no
//      WebGL, falls back to plain fades and the DOM pill: nothing is ever missing, only still.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";
// /** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
// type Via = "pull" | "trigger" | "key";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** the sheet growing out of its pill and folding back into it (expo.out: most of the move happens in the
//  *  first quarter, so it is usable at once and the tail is just settling) */
// const MORPH_OPEN_S = 0.8;
// const MORPH_CLOSE_S = 0.5;
// const SLIDE_OPEN_S = 0.7;
// const SLIDE_CLOSE_S = 0.5;
// /** the scope highlight, and the results sliding in the direction of the scope change */
// const SCOPE_GLIDE_S = 0.55;
// const SCOPE_GLIDE_DESKTOP_S = 0.3;
// /** how many rows animate in on open / when the first results land: it never delays a tap */
// const WAVE_MAX_ROWS = 7;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** finger travel before the sheet decides whether this is a drag, a swipe or a scroll */
// const DRAG_SLOP_PX = 6;
// /** a cancelled drag settles on a spring (Apple's duration/bounce) that starts with the finger's velocity */
// const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
// /** swiping the results sideways changes the scope: far enough, or a flick that has moved a little */
// const SWIPE_COMMIT_PX = 64;
// const SWIPE_FLICK_PX_PER_MS = 0.45;
// /** a swipe that starts this close to a screen edge belongs to the browser's back gesture */
// const SWIPE_EDGE_PX = 20;
// /** a vertical swipe over the results this far takes the keyboard away */
// const KEYBOARD_DISMISS_PX = 10;
// /** longer than every exit, so a missing end event never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// const EXIT_FALLBACK_GSAP_MS = 1100;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
// const PULL_OVERSHOOT = 0.25;
// const PULL_OVERSHOOT_MAX_PX = 28;
// /** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
// const PULL_FLICK_PX_PER_MS = 0.6;
// const PULL_FLICK_MIN_FRAC = 0.4;
// /** --sh2-ease-drawer, for the DOM pill's fallback transitions (inline styles cannot read the token) */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// function clearRecent() {
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   clearRecent();
// }

// // ---------------------------------------------------------------------------
// // Small hooks and helpers
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** how it was opened: decides whether it grows out of (and folds back into) a pill */
//   via: Via;
//   /** the box the sheet grows out of when it opened (pull: the drop; trigger: the header pill) */
//   from: Box | null;
//   /** where the sheet folds back to, measured at close time (the header pill may have moved) */
//   getOrigin: () => Box | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, via, from, getOrigin, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const chipsInnerRef = useRef<HTMLDivElement>(null);
//   const litRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const bodyInnerRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   /** the scope highlight's window, in px from the left and right of the chip row: tweened, then written as a clip-path */
//   const litState = useRef({ l: 0, r: 0, h: 30 });
//   const openTlRef = useRef<gsap.core.Timeline | null>(null);
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   const closingRef = useRef(closing);
//   closingRef.current = closing;
//   const scopeRef = useRef<Scope>(scope);
//   scopeRef.current = scope;
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const hadRecordsRef = useRef(false);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   /** phones: GSAP drives the sheet. Reduced motion gets the plain CSS fade instead (no morph, no stagger) */
//   const motion = isMobile && !reducedMotion();
//   /** the sheet grows out of a pill (and folds back into it) */
//   const morph = motion && (via === "pull" || via === "trigger") && !!from;

//   // focus in
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//     const root = rootRef.current;
//     if (root) root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
//   }, []);

//   // lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet lives in the *visual* viewport, so it sits right on top of the on-screen keyboard
//   // instead of hiding behind it. Written straight onto the root (no CSS variable: those inherit, and
//   // every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     const sync = () => {
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${vv.height}px`;
//       root.style.bottom = "auto";
//       root.dataset.kb = window.innerHeight - vv.height > 120 ? "true" : "false";
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       delete root.dataset.kb;
//     };
//   }, [isMobile]);

//   // --- Opening (phones) ------------------------------------------------------------------------------
//   // The sheet grows out of the box it came from (the drop that was pulled down, or the header pill that
//   // was tapped): the card starts clipped to that box and the clip opens to the whole sheet. Then the
//   // furniture settles in behind it. Declared after the viewport effect above, so the card is measured at
//   // its final size. Without a pill to grow out of (keyboard, "/") it simply rises.
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!motion || !card || !scrim) return;
//     const ctx = gsap.context(() => {
//       const r = card.getBoundingClientRect();
//       const tl = gsap.timeline();
//       openTlRef.current = tl;

//       tl.fromTo(
//         scrim,
//         { opacity: via === "pull" ? 1 : 0 },
//         { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" },
//         0,
//       );

//       let at = 0.05;
//       if (morph && from) {
//         // a small start (the drop, the header pill) would show a sliver of whatever sits under it, so the
//         // furniture comes in once the window has some size; the full-width pill already shows what is there
//         const small = from.width < r.width * 0.8;
//         at = small ? 0.16 : 0.05;
//         tl.fromTo(
//           card,
//           { clipPath: clipFromBox(r, from) },
//           { clipPath: CLIP_OPEN, duration: MORPH_OPEN_S, ease: "expo.out", clearProps: "clipPath" },
//           0,
//         );
//         if (small) {
//           const furniture = card.querySelectorAll<HTMLElement>(".gsp-head, .gsp-chips, .gsp-body");
//           tl.fromTo(
//             furniture,
//             { opacity: 0 },
//             { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" },
//             0.12,
//           );
//         }
//       } else {
//         tl.fromTo(
//           card,
//           { yPercent: 100 },
//           { yPercent: 0, duration: SLIDE_OPEN_S, ease: "expo.out", clearProps: "transform" },
//           0,
//         );
//       }

//       const grab = card.querySelector<HTMLElement>(".gsp-grab");
//       const chips = card.querySelector<HTMLElement>(".gsp-chips__inner");
//       const rows = Array.from(card.querySelectorAll<HTMLElement>(".gsp-row")).slice(0, WAVE_MAX_ROWS);
//       if (grab) {
//         tl.from(grab, { opacity: 0, scaleX: 0.4, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, at);
//       }
//       if (chips) {
//         tl.from(chips, { opacity: 0, y: 8, duration: 0.7, ease: "expo.out", clearProps: "opacity,transform" }, at + 0.04);
//       }
//       if (rows.length > 0) {
//         tl.from(
//           rows,
//           { opacity: 0, y: 14, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
//           at + 0.1,
//         );
//       }
//     });
//     return () => {
//       openTlRef.current = null;
//       ctx.revert();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // --- Closing (phones) ------------------------------------------------------------------------------
//   // Opening backwards: the sheet folds into the pill it came from, then fades in its last stretch so
//   // nothing blinks out; if that pill is not on screen any more it slides down instead. Reduced motion
//   // leaves this to the CSS fade (onAnimationEnd below).
//   useLayoutEffect(() => {
//     if (!closing || !motion) return;
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!card || !scrim) return;
//     const ctx = gsap.context(() => {
//       openTlRef.current?.kill();
//       const target = morph ? getOrigin() : null;
//       const tl = gsap.timeline({ onComplete: onExited });
//       tl.to(scrim, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
//       if (target) {
//         const r = card.getBoundingClientRect();
//         const fadeAt = MORPH_CLOSE_S - 0.2;
//         tl.fromTo(
//           card,
//           { clipPath: CLIP_OPEN },
//           { clipPath: clipFromBox(r, target), duration: MORPH_CLOSE_S, ease: "expo.out" },
//           0,
//         )
//           .to(card, { opacity: 0, duration: 0.16, ease: "power2.out" }, fadeAt);
//       } else {
//         tl.to(card, { yPercent: 100, duration: SLIDE_CLOSE_S, ease: "expo.out" }, 0);
//       }
//     });
//     return () => ctx.revert();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [closing]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, motion ? EXIT_FALLBACK_GSAP_MS : EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited, motion]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // The first results to land (after the skeleton, or after the field was cleared) rise in one after
//   // another. A later list replaces them in place: this never replays on a keystroke. Phones only.
//   useLayoutEffect(() => {
//     const had = hadRecordsRef.current;
//     hadRecordsRef.current = hasRecordRows;
//     if (!motion || !hasRecordRows || had) return;
//     const list = listRef.current;
//     if (!list) return;
//     const els = Array.from(list.querySelectorAll<HTMLElement>('.gsp-group[data-kind="records"] .gsp-row')).slice(
//       0,
//       WAVE_MAX_ROWS,
//     );
//     if (els.length === 0) return;
//     const tween = gsap.fromTo(
//       els,
//       { opacity: 0, y: 12 },
//       { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, clearProps: "opacity,transform" },
//     );
//     return () => {
//       tween.kill();
//       gsap.set(els, { clearProps: "opacity,transform" });
//     };
//   }, [hasRecordRows, motion]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
//   // query: that is when Go opens the top match, so that is when "the selection" means something.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still opening measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + body.clientHeight) body.scrollTop = bottom + 8 - body.clientHeight;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   // `dir` is the way the scope moved along the chip row; the results slide in from that side
//   const changeScope = useCallback(
//     (next: Scope, dir?: 1 | -1) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       const prev = scopeRef.current;
//       if (next !== prev) {
//         if (isMobile) haptic("select");
//         const inner = bodyInnerRef.current;
//         if (motion && inner) {
//           const d = dir ?? (SCOPES.indexOf(next) > SCOPES.indexOf(prev) ? 1 : -1);
//           gsap.fromTo(
//             inner,
//             { x: d * 22, opacity: 0.4 },
//             { x: 0, opacity: 1, duration: SCOPE_GLIDE_S, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" },
//           );
//         }
//       }
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
//       const input = inputRef.current;
//       if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
//     },
//     [dequeue, isMobile, motion],
//   );
//   const changeScopeRef = useRef(changeScope);
//   changeScopeRef.current = changeScope;

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // The scope highlight: a second copy of the chips in the active colours, clipped to a window over the
//   // chosen chip. The window glides (GSAP tweens its edges, we write the clip-path), so the colour change
//   // is exact at every frame and the label is never doubled. Counts appearing change the chips' widths,
//   // so a resize re-places the window: in place, unless it is mid-glide (then it retargets).
//   const placeLit = useCallback(
//     (animate: boolean) => {
//       const chip = chipRefs.current[scopeRef.current];
//       const inner = chipsInnerRef.current;
//       const lit = litRef.current;
//       if (!chip || !inner || !lit) return;
//       const st = litState.current;
//       const l = chip.offsetLeft;
//       const r = Math.max(0, inner.offsetWidth - l - chip.offsetWidth);
//       st.h = chip.offsetHeight;
//       const apply = () => {
//         lit.style.clipPath = `inset(0px ${st.r}px 0px ${st.l}px round ${st.h / 2}px)`;
//       };
//       if (!animate || reducedMotion()) {
//         gsap.killTweensOf(st);
//         st.l = l;
//         st.r = r;
//         apply();
//         return;
//       }
//       gsap.to(st, {
//         l,
//         r,
//         duration: isMobile ? SCOPE_GLIDE_S : SCOPE_GLIDE_DESKTOP_S,
//         ease: "expo.out",
//         overwrite: true,
//         onUpdate: apply,
//       });
//     },
//     [isMobile],
//   );
//   const litFirstRun = useRef(true);
//   useLayoutEffect(() => {
//     placeLit(!litFirstRun.current);
//     litFirstRun.current = false;
//   }, [scope, placeLit]);
//   useEffect(() => {
//     const inner = chipsInnerRef.current;
//     if (!inner || typeof ResizeObserver === "undefined") return;
//     const ro = new ResizeObserver(() => placeLit(gsap.isTweening(litState.current)));
//     ro.observe(inner);
//     return () => {
//       ro.disconnect();
//       gsap.killTweensOf(litState.current);
//     };
//   }, [placeLit]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- The sheet answers the finger from anywhere (phones) ----------------------------------------------
//   // One gesture handler on the card for all of it. The first few pixels decide what the gesture is:
//   //   · down and mostly vertical, from the grabber, the input row, the chips, or the results when they are
//   //     at the very top: a DRAG of the sheet
//   //   · mostly sideways over the results: a SWIPE between scopes
//   //   · anything else is left to the browser (a chip row scroll, a list scroll, a caret handle)
//   // Everything is written straight onto transforms (GSAP quickSetters), never through React state.
//   //  · a flick dismisses (velocity, not just distance), and the sheet leaves at the speed it was thrown
//   //  · a short pull settles back on a spring that starts with the finger's velocity, from wherever the
//   //    sheet is right now (grabbing it mid-spring does not jump)
//   //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
//   //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
//   useEffect(() => {
//     const card = cardRef.current;
//     const inner = bodyInnerRef.current;
//     if (!card || !inner || !isMobile) return;

//     const setY = gsap.quickSetter(card, "y", "px") as (v: number) => void;
//     const setX = gsap.quickSetter(inner, "x", "px") as (v: number) => void;
//     const setO = gsap.quickSetter(inner, "opacity") as (v: number) => void;

//     type Source = "grab" | "head" | "chips" | "body";
//     type Gesture = {
//       id: number;
//       src: Source;
//       x0: number;
//       y0: number;
//       /** where the sheet already was when the drag took over */
//       base: number;
//       mode: "pending" | "drag" | "swipe" | "scroll";
//       canDrag: boolean;
//       lastX: number;
//       lastY: number;
//       lastT: number;
//       vx: number;
//       vy: number;
//       dx: number;
//       dy: number;
//       blurred: boolean;
//     };
//     let g: Gesture | null = null;
//     let leaving = false;
//     let spring: gsap.core.Tween | null = null;

//     const sourceOf = (target: EventTarget | null): Source | null => {
//       const el = target instanceof Element ? target : null;
//       if (!el) return null;
//       if (el.closest(".gsp-grab")) return "grab";
//       if (el.closest(".gsp-head")) return "head";
//       if (el.closest(".gsp-chips")) return "chips";
//       if (el.closest(".gsp-body")) return "body";
//       return null;
//     };

//     const onStart = (e: TouchEvent) => {
//       if (g || leaving || closingRef.current || e.touches.length !== 1) return;
//       const src = sourceOf(e.target);
//       if (!src) return;
//       const t = e.touches[0];
//       // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
//       const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
//       g = {
//         id: t.identifier,
//         src,
//         x0: t.clientX,
//         y0: t.clientY,
//         base: 0,
//         mode: "pending",
//         canDrag: !scrolled,
//         lastX: t.clientX,
//         lastY: t.clientY,
//         lastT: e.timeStamp,
//         vx: 0,
//         vy: 0,
//         dx: 0,
//         dy: 0,
//         blurred: false,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!g) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
//       if (!t) return;
//       const dxRaw = t.clientX - g.x0;
//       const dyRaw = t.clientY - g.y0;

//       if (g.mode === "pending") {
//         const adx = Math.abs(dxRaw);
//         const ady = Math.abs(dyRaw);
//         if (adx < DRAG_SLOP_PX && ady < DRAG_SLOP_PX) return;
//         if (g.canDrag && dyRaw > 0 && dyRaw > adx * 1.2) {
//           // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
//           spring?.kill();
//           spring = null;
//           g.base = Number(gsap.getProperty(card, "y")) || 0;
//           g.mode = "drag";
//           g.y0 = t.clientY;
//           g.lastY = t.clientY;
//           g.lastT = e.timeStamp;
//           g.vy = 0;
//           if (scrimRef.current) gsap.killTweensOf(scrimRef.current);
//         } else if (
//           g.src === "body" &&
//           adx > ady * 1.6 &&
//           g.x0 > SWIPE_EDGE_PX &&
//           g.x0 < window.innerWidth - SWIPE_EDGE_PX
//         ) {
//           gsap.killTweensOf(inner);
//           g.mode = "swipe";
//           g.x0 = t.clientX;
//           g.lastX = t.clientX;
//           g.lastT = e.timeStamp;
//           g.vx = 0;
//         } else {
//           g.mode = "scroll";
//         }
//       }

//       if (g.mode === "scroll") {
//         // the list is moving under the finger: the keyboard has had its turn
//         if (
//           g.src === "body" &&
//           !g.blurred &&
//           Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
//           document.activeElement === inputRef.current
//         ) {
//           g.blurred = true;
//           inputRef.current?.blur();
//         }
//         return;
//       }

//       if (g.mode === "swipe") {
//         if (e.cancelable) e.preventDefault();
//         const dx = t.clientX - g.x0;
//         const dtm = e.timeStamp - g.lastT;
//         if (dtm > 0) g.vx = 0.6 * ((t.clientX - g.lastX) / dtm) + 0.4 * g.vx;
//         g.lastX = t.clientX;
//         g.lastT = e.timeStamp;
//         g.dx = dx;
//         // the way there is open if there is a scope on that side; at the ends it gives much less
//         const hasNext = !!SCOPES[SCOPES.indexOf(scopeRef.current) + (dx < 0 ? 1 : -1)];
//         setX(dx * (hasNext ? 0.3 : 0.1));
//         setO(1 - Math.min(0.35, Math.abs(dx) / 500));
//         return;
//       }

//       // drag
//       if (e.cancelable) e.preventDefault();
//       const raw = g.base + (t.clientY - g.y0);
//       // pulling up meets friction instead of a wall
//       const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//       const dtm = e.timeStamp - g.lastT;
//       if (dtm > 0) g.vy = 0.6 * ((t.clientY - g.lastY) / dtm) + 0.4 * g.vy;
//       g.lastY = t.clientY;
//       g.lastT = e.timeStamp;
//       g.dy = dy;
//       setY(dy);
//       if (scrimRef.current) {
//         gsap.set(scrimRef.current, { opacity: Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight) });
//       }
//     };

//     const settleDrag = (cur: Gesture, cancelled: boolean, now: number) => {
//       const scrim = scrimRef.current;
//       const reduced = reducedMotion();
//       // a finger that stopped before it lifted has no velocity worth carrying
//       const v = now - cur.lastT > 80 ? 0 : cur.vy;
//       const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//       const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

//       if (dismiss) {
//         leaving = true;
//         if (reduced) {
//           onClose(false);
//           return;
//         }
//         // it leaves at the speed it was thrown
//         const remaining = card.offsetHeight - Math.max(0, cur.dy);
//         const seconds = clamp(remaining / Math.max(v, 1.2), 160, 280) / 1000;
//         gsap.to(card, {
//           y: card.offsetHeight + 40,
//           duration: seconds,
//           ease: "power3.out",
//           overwrite: "auto",
//           onComplete: () => onClose(false),
//         });
//         if (scrim) gsap.to(scrim, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true });
//         return;
//       }

//       if (reduced) {
//         gsap.set(card, { clearProps: "transform" });
//         if (scrim) gsap.set(scrim, { clearProps: "opacity" });
//         return;
//       }
//       spring = springTween({
//         from: cur.dy,
//         to: 0,
//         velocity: v * 1000,
//         duration: SNAP_SPRING.duration,
//         bounce: SNAP_SPRING.bounce,
//         onUpdate: setY,
//         onComplete: () => {
//           gsap.set(card, { clearProps: "transform" });
//         },
//       });
//       if (scrim) {
//         gsap.to(scrim, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true, clearProps: "opacity" });
//       }
//     };

//     const settleSwipe = (cur: Gesture, now: number) => {
//       const dir: 1 | -1 = cur.dx < 0 ? 1 : -1;
//       const next = SCOPES[SCOPES.indexOf(scopeRef.current) + dir];
//       const v = now - cur.lastT > 80 ? 0 : cur.vx;
//       const commit =
//         !!next &&
//         (Math.abs(cur.dx) > SWIPE_COMMIT_PX || (Math.abs(v) > SWIPE_FLICK_PX_PER_MS && Math.abs(cur.dx) > 24));
//       if (commit && next) {
//         changeScopeRef.current(next, dir);
//         return;
//       }
//       if (reducedMotion()) {
//         gsap.set(inner, { clearProps: "transform,opacity" });
//         return;
//       }
//       gsap.to(inner, {
//         x: 0,
//         opacity: 1,
//         duration: 0.45,
//         ease: "power3.out",
//         overwrite: true,
//         clearProps: "transform,opacity",
//       });
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!g) return;
//       const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
//       if (!mine) return;
//       const cur = g;
//       g = null;
//       if (cur.mode === "drag") settleDrag(cur, e.type === "touchcancel", e.timeStamp);
//       else if (cur.mode === "swipe") settleSwipe(e.type === "touchcancel" ? { ...cur, dx: 0 } : cur, e.timeStamp);
//     };

//     card.addEventListener("touchstart", onStart, { passive: true });
//     card.addEventListener("touchmove", onMove, { passive: false });
//     card.addEventListener("touchend", onEnd, { passive: true });
//     card.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       card.removeEventListener("touchstart", onStart);
//       card.removeEventListener("touchmove", onMove);
//       card.removeEventListener("touchend", onEnd);
//       card.removeEventListener("touchcancel", onEnd);
//       spring?.kill();
//       gsap.killTweensOf(inner);
//     };
//   }, [isMobile, onClose]);

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-motion={motion ? "gsap" : "css"}
//       data-mode={mode}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             onFocus={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "true";
//             }}
//             onBlur={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "false";
//             }}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div ref={chipsRef} className="gsp-chips">
//           <div
//             ref={chipsInnerRef}
//             className="gsp-chips__inner"
//             role="radiogroup"
//             aria-label={t("dashboard.search.scope", "Search in")}
//           >
//             {SCOPES.map((s) => {
//               const count = chipCounts?.[s];
//               return (
//                 <button
//                   key={s}
//                   ref={(el) => {
//                     chipRefs.current[s] = el;
//                   }}
//                   type="button"
//                   role="radio"
//                   aria-checked={scope === s}
//                   tabIndex={-1}
//                   data-empty={count && count.n === 0 ? "true" : undefined}
//                   onMouseDown={keepInputFocus}
//                   onClick={() => changeScope(s)}
//                   className="gsp-chip text-muted-foreground"
//                 >
//                   {scopeLabel(s)}
//                   {count && <span className="gsp-chip__n">{count.text}</span>}
//                 </button>
//               );
//             })}
//             {/* the highlight: the same chips in the active colours, clipped to a window over the chosen one */}
//             <div ref={litRef} className="gsp-chips__lit" aria-hidden="true">
//               {SCOPES.map((s) => {
//                 const count = chipCounts?.[s];
//                 return (
//                   <span key={s} className="gsp-chip gsp-chip--lit bg-popover text-primary">
//                     {scopeLabel(s)}
//                     {count && <span className="gsp-chip__n">{count.text}</span>}
//                   </span>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           <div ref={bodyInnerRef} className="gsp-body__inner">
//             {hasRows && (
//               <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//                 <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                   <div className="gsp-lantern__ember text-primary" />
//                   <div className="gsp-lantern__pebble" />
//                   <div className="gsp-lantern__bar text-primary" />
//                 </div>

//                 {sections.map((section) => (
//                   <div
//                     key={section.id}
//                     role="group"
//                     aria-labelledby={`${uid}-g-${section.id}`}
//                     className="gsp-group"
//                     data-kind={section.kind}
//                     data-stale={section.kind === "records" && stale ? "true" : undefined}
//                   >
//                     <div className="gsp-headline bg-popover text-muted-foreground">
//                       <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                       {section.count != null && (
//                         <span className="gsp-headline__count">
//                           {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                         </span>
//                       )}
//                       {section.kind === "recent" && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => {
//                             clearRecent();
//                             setRecent([]);
//                           }}
//                           className="gsp-more text-muted-foreground"
//                         >
//                           {t("dashboard.search.clearRecent", "Clear")}
//                         </button>
//                       )}
//                       {section.more && scope === "all" && section.category && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => changeScope(section.category as CategoryKey)}
//                           className="gsp-more text-primary"
//                         >
//                           {t("dashboard.search.seeAll", "See all")}
//                           <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                         </button>
//                       )}
//                     </div>

//                     {section.rows.map((row) => {
//                       const index = indexByKey.get(row.key) ?? -1;
//                       const isActive = index === active;
//                       const tone = TONES[row.tone];
//                       const Icon = row.icon;
//                       // records are highlighted by the query they were fetched for, sections by what is typed
//                       const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                       return (
//                         <Link
//                           key={row.key}
//                           id={optionId(row.key)}
//                           to={row.route}
//                           role="option"
//                           aria-selected={isActive}
//                           tabIndex={-1}
//                           draggable={false}
//                           data-active={isActive}
//                           className="gsp-row"
//                           onMouseDown={keepInputFocus /* keep focus in the input */}
//                           onPointerMove={(e) => onRowPointerMove(e, index)}
//                           onPointerDown={pressRow}
//                           onPointerUp={releaseRow}
//                           onPointerCancel={releaseRow}
//                           onPointerLeave={releaseRow}
//                           onClick={(e) => onRowClick(e, row)}
//                         >
//                           {/* the row's own box is moved by the entrance; the press scales this one */}
//                           <span className="gsp-row__in">
//                             <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                               <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                             </span>
//                             <span className="gsp-row__text">
//                               <span className="gsp-row__title">
//                                 <HighlightedText text={row.title} query={highlight} />
//                               </span>
//                               {row.meta.length > 0 && (
//                                 <span className="gsp-row__meta text-muted-foreground">
//                                   {row.meta.map((part, i) => (
//                                     <span key={`${i}-${part}`}>{part}</span>
//                                   ))}
//                                 </span>
//                               )}
//                             </span>
//                             {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                             <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                           </span>
//                         </Link>
//                       );
//                     })}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {mode === "hint" && (
//               <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//                 {t("dashboard.search.minChars", {
//                   defaultValue: "Keep typing ({{min}}+ characters)...",
//                   min: MIN_QUERY_LENGTH,
//                 })}
//               </p>
//             )}

//             {showSkeleton && (
//               <div aria-hidden="true">
//                 {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                   <div key={i} className="gsp-skel">
//                     <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                     <div className="flex-1 space-y-2">
//                       <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                       <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {showNoMatchNote && (
//               <p className="gsp-note text-muted-foreground">
//                 {t("dashboard.search.noRecords", {
//                   defaultValue: "No records match “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//             )}

//             {showErrorNote && (
//               <div className="gsp-note text-muted-foreground">
//                 <span>
//                   {t("dashboard.search.failedSome", {
//                     defaultValue: "Couldn't load {{what}}",
//                     what: failedWhat,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </span>
//                 <button
//                   type="button"
//                   onMouseDown={keepInputFocus}
//                   onClick={retry}
//                   className="gsp-more text-primary"
//                 >
//                   <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {showEmpty && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                   <SearchX className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">
//                   {t("dashboard.search.noResults", {
//                     defaultValue: "No results for “{{q}}”",
//                     q,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {scope === "all"
//                     ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                     : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//                 </p>
//                 {scope !== "all" && (
//                   <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                     {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                   </button>
//                 )}
//               </div>
//             )}

//             {showErrorState && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                   <CloudOff className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//                 </p>
//                 <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                   <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {mode === "browse" && !hasRows && (
//               <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//                 {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//               </p>
//             )}

//             <div className="sr-only" role="status" aria-live="polite">
//               {srStatus}
//             </div>
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// // is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// // its way. Past the arm point the pill gives less and less (friction, not a wall). Listeners are passive,
// // so the page scrolls exactly as before. The browser's own pull-to-refresh would race the same gesture,
// // so it is switched off (overscroll-behavior) while this is active. Opt a region out with
// // data-no-pull-search.
// //
// // What is drawn: with the liquid renderer (liquid-pull.ts) a drop forms at the top edge and the DOM pill
// // only carries the text and icon, which appear once the drop has become the field. Without it (reduced
// // motion, no WebGL, still loading, context lost) the pill itself comes down: a ring fills around the lens,
// // the lens lights where it arms, and "Pull to search" becomes "Release to search".
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// /** the pill's resting box, from layout (it ignores the transform the pill is moved with) */
// function slotOf(pill: HTMLElement): Box {
//   const cs = getComputedStyle(pill);
//   return {
//     top: parseFloat(cs.top) || 0,
//     left: parseFloat(cs.left) || 0,
//     width: pill.offsetWidth,
//     height: pill.offsetHeight,
//   };
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   progressRef: RefObject<SVGCircleElement | null>,
//   liquidRef: RefObject<LiquidPull | null>,
//   onCommit: (from: Box, slot: Box) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     const ring = progressRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: {
//       id: number;
//       x0: number;
//       y0: number;
//       engaged: boolean;
//       armed: boolean;
//       travel: number;
//       /** last finger sample, for velocity (smoothed) */
//       y: number;
//       t: number;
//       v: number;
//       /** how far the pill has been pulled (after resistance) */
//       offset: number;
//       /** the drop, when WebGL is drawing it */
//       liquid: LiquidPull | null;
//     } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // Fallback (no liquid): the pill slides in from above the screen and is in its slot once the pull has
//     // gone `travel`; beyond that it keeps going a little (`over`). Written straight onto the elements:
//     // no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       const over = Math.max(0, offset - travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//       if (ring) ring.style.strokeDashoffset = String(1 - p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//         delete pill.dataset.liquid;
//         if (ring) ring.style.strokeDashoffset = "1";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track.liquid?.cancel();
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = {
//         id: t.identifier,
//         x0: t.clientX,
//         y0: t.clientY,
//         engaged: false,
//         armed: false,
//         travel: lastTravel,
//         y: t.clientY,
//         t: e.timeStamp,
//         v: 0,
//         offset: 0,
//         liquid: null,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         track.y = t.clientY;
//         track.t = e.timeStamp;
//         window.clearTimeout(settleTimer);

//         const slot = slotOf(pill);
//         track.travel = slot.top + slot.height + 8;
//         lastTravel = track.travel;
//         const liquid = liquidRef.current;
//         track.liquid = liquid && !reducedMotion() && liquid.begin(slot, window.innerWidth) ? liquid : null;

//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//         if (track.liquid) {
//           // the drop is the surface; the pill only carries its text and icon
//           pill.dataset.liquid = "true";
//           pill.style.opacity = "1";
//           pill.style.transform = "translate3d(0, 0, 0)";
//         } else {
//           delete pill.dataset.liquid;
//         }
//       }

//       // finger velocity, smoothed: a quick flick should not need the whole distance
//       const dtv = e.timeStamp - track.t;
//       if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
//       track.y = t.clientY;
//       track.t = e.timeStamp;

//       // resistance: the pill gives less than the finger does, and less again past its slot
//       const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       const offset = Math.min(
//         raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
//         track.travel + PULL_OVERSHOOT_MAX_PX,
//       );
//       track.offset = offset;

//       // a little hysteresis, so hovering on the line does not flicker the hint
//       const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) haptic("arm"); // a tick where the platform has one (Android)
//       }

//       if (track.liquid) {
//         scrim.style.opacity = String(Math.min(1, offset / track.travel));
//         track.liquid.pull(offset, track.travel, t.clientX, armed);
//       } else {
//         paint(offset, track.travel);
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       // a finger that paused before it lifted has no velocity worth acting on
//       const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
//       const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
//       if (e.type === "touchend" && (cur.armed || flick)) {
//         // the sheet grows out of the drop as it is right now (or out of the pill, in its slot)
//         const slot = slotOf(pill);
//         let from: Box;
//         if (cur.liquid) {
//           from = cur.liquid.box();
//           cur.liquid.commit();
//         } else {
//           pill.style.transition = "none";
//           pill.style.transform = "translate3d(0, 0, 0)";
//           from = slot;
//         }
//         hide(true);
//         haptic("commit");
//         commitRef.current(from, slot);
//         return;
//       }
//       cur.liquid?.cancel();
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef, progressRef, liquidRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   via: Via;
//   /** set when the sheet grows out of a pill: the box it started from */
//   from: Box | null;
//   /** after a pull: the pill's resting slot, which the sheet folds back into */
//   slot: Box | null;
// }

// let sessionCounter = 0;
// const newSession = (via: Via = "key", from: Box | null = null, slot: Box | null = null): Session => ({
//   id: ++sessionCounter,
//   closing: false,
//   via,
//   from,
//   slot,
// });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const sessionRef = useRef<Session | null>(null);
//   sessionRef.current = session;
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   const progressRef = useRef<SVGCircleElement>(null);
//   const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
//   const probeSurfaceRef = useRef<HTMLSpanElement>(null);
//   const probeAccentRef = useRef<HTMLSpanElement>(null);
//   const probeForegroundRef = useRef<HTMLSpanElement>(null);
//   const liquidRef = useRef<LiquidPull | null>(null);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   /** keyboard and "/": no box to grow out of */
//   const openPalette = useCallback(() => {
//     liquidRef.current?.stop();
//     setSession((s) => (s && !s.closing ? s : newSession()));
//   }, []);
//   /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
//   const openFromTrigger = useCallback(() => {
//     liquidRef.current?.stop();
//     const from = isMobile ? rectOf(triggerRef.current) : null;
//     setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
//   }, [isMobile]);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   /** where the sheet folds back to: the header pill as it is now, or the slot the pulled drop settled in */
//   const getOrigin = useCallback((): Box | null => {
//     const s = sessionRef.current;
//     if (!s) return null;
//     return s.via === "trigger" ? rectOf(triggerRef.current) : s.slot;
//   }, []);

//   // The liquid renderer: created once, on idle, on touch-sized screens that allow motion. It is Three.js,
//   // so it is a dynamic import (a separate chunk, never on the way to first paint). If anything about it
//   // fails, the pull simply uses the DOM pill. It lives for as long as this component does.
//   useEffect(() => {
//     if (!isMobile || reducedMotion()) return;
//     const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
//     if (nav.connection?.saveData) return;
//     const canvas = liquidCanvasRef.current;
//     if (!canvas) return;
//     let cancelled = false;
//     let created: LiquidPull | null = null;

//     const boot = () => {
//       import("./liquid_pull")
//         .then(({ createLiquidPull }) =>
//           createLiquidPull({
//             canvas,
//             probes: {
//               surface: probeSurfaceRef.current,
//               accent: probeAccentRef.current,
//               foreground: probeForegroundRef.current,
//             },
//             // the pill's text and icon ride with the drop
//             onPillOffset: (dy) => {
//               const pill = pillRef.current;
//               if (pill && pill.dataset.liquid === "true") pill.style.transform = `translate3d(0, ${dy}px, 0)`;
//             },
//             onLost: () => {
//               liquidRef.current = null;
//             },
//             onRestored: () => {
//               liquidRef.current = created;
//             },
//           }),
//         )
//         .then((lp) => {
//           if (cancelled) {
//             lp?.dispose();
//             return;
//           }
//           created = lp;
//           liquidRef.current = lp;
//         })
//         .catch(() => {
//           /* the DOM pill is the fallback */
//         });
//     };

//     let handle = 0;
//     const hasIdle = typeof window.requestIdleCallback === "function";
//     if (hasIdle) handle = window.requestIdleCallback(boot, { timeout: 2500 });
//     else handle = window.setTimeout(boot, 800);
//     return () => {
//       cancelled = true;
//       if (hasIdle) window.cancelIdleCallback(handle);
//       else window.clearTimeout(handle);
//       created?.dispose();
//       liquidRef.current = null;
//     };
//   }, [isMobile]);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback(
//     (from: Box, slot: Box) => flushSync(() => setSession(newSession("pull", from, slot))),
//     [],
//   );
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, progressRef, liquidRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openFromTrigger}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           via={session.via}
//           from={session.from}
//           getOrigin={getOrigin}
//           onClose={closePalette}
//           onExited={finishClose}
//         />
//       )}

//       {/* the pull layer stays mounted on phones (hidden): the renderer and its canvas live as long as the
//           bar does, instead of being rebuilt every time the palette closes. Order matters: the scrim, then
//           the drop, then the pill's text, all under the palette (z-index 100). */}
//       {isMobile &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <canvas ref={liquidCanvasRef} className="gsp-pull-liquid" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
//                   <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
//                 </svg>
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 <span className="gsp-pull-pill__hint" data-for="pull">
//                   {t("dashboard.search.pullHint", "Pull to search")}
//                 </span>
//                 <span className="gsp-pull-pill__hint text-foreground" data-for="release">
//                   {t("dashboard.search.releaseHint", "Release to search")}
//                 </span>
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//             {/* the theme's own colours, read by the renderer when a pull starts */}
//             <span ref={probeSurfaceRef} className="gsp-probe bg-popover" aria-hidden="true" />
//             <span ref={probeAccentRef} className="gsp-probe text-primary" aria-hidden="true" />
//             <span ref={probeForegroundRef} className="gsp-probe text-foreground" aria-hidden="true" />
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import { CLIP_OPEN, clamp, clipFromBox, haptic, rectOf, reducedMotion, springTween, type Box } from "./search-motion";
// import type { LiquidPull } from "./liquid_pull";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few. The highlight is one clip-path window that glides between
//      chips, so the colour change is exact at every frame.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.

//    Phones: the sheet is one object that lives in the search pill
//    · Pull down at the very top of any page. A drop of the sheet's surface forms at the top edge and
//      follows the finger on a loose spring, stretching on a thinning thread (liquid-pull.ts, Three.js,
//      loaded on idle). At the arm point the thread snaps, the drop springs up into the slot and widens
//      into the field: "Release to search". A quick flick opens it early.
//    · Tapping the header pill opens it the same way, out of that pill.
//    · Closing runs it backwards: the sheet folds into the pill it came from.
//    · The sheet drags from anywhere: grabber, input row, chips, or the results at the top. A flick throws
//      it away at the speed of the finger; a short pull settles back on a spring that carries the finger's
//      velocity. Swiping the results sideways changes the scope. Scrolling them, or dragging the sheet, puts
//      the keyboard away. The sheet keeps one size while it is open: the keyboard only insets the scroller.
//    · GSAP drives all of it on phones (core only, numeric properties only). Reduced motion, or no
//      WebGL, falls back to plain fades and the DOM pill: nothing is ever missing, only still.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";
// /** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
// type Via = "pull" | "trigger" | "key";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** the sheet growing out of its pill and folding back into it (expo.out: most of the move happens in the
//  *  first quarter, so it is usable at once and the tail is just settling) */
// const MORPH_OPEN_S = 0.8;
// const MORPH_CLOSE_S = 0.5;
// const SLIDE_OPEN_S = 0.7;
// const SLIDE_CLOSE_S = 0.5;
// /** the scope highlight, and the results sliding in the direction of the scope change */
// const SCOPE_GLIDE_S = 0.55;
// const SCOPE_GLIDE_DESKTOP_S = 0.3;
// /** how many rows animate in on open / when the first results land: it never delays a tap */
// const WAVE_MAX_ROWS = 7;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** finger travel before the sheet decides whether this is a drag, a swipe or a scroll */
// const DRAG_SLOP_PX = 6;
// /** a cancelled drag settles on a spring (Apple's duration/bounce) that starts with the finger's velocity */
// const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
// /** swiping the results sideways changes the scope: far enough, or a flick that has moved a little */
// const SWIPE_COMMIT_PX = 64;
// const SWIPE_FLICK_PX_PER_MS = 0.45;
// /** a swipe that starts this close to a screen edge belongs to the browser's back gesture */
// const SWIPE_EDGE_PX = 20;
// /** a vertical swipe over the results this far takes the keyboard away */
// const KEYBOARD_DISMISS_PX = 10;
// /** longer than every exit, so a missing end event never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// const EXIT_FALLBACK_GSAP_MS = 1100;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
// const PULL_OVERSHOOT = 0.25;
// const PULL_OVERSHOOT_MAX_PX = 28;
// /** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
// const PULL_FLICK_PX_PER_MS = 0.6;
// const PULL_FLICK_MIN_FRAC = 0.4;
// /** --sh2-ease-drawer, for the DOM pill's fallback transitions (inline styles cannot read the token) */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// function clearRecent() {
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   clearRecent();
// }

// // ---------------------------------------------------------------------------
// // Small hooks and helpers
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** how it was opened: decides whether it grows out of (and folds back into) a pill */
//   via: Via;
//   /** the box the sheet grows out of when it opened (pull: the drop; trigger: the header pill) */
//   from: Box | null;
//   /** where the sheet folds back to, measured at close time (the header pill may have moved) */
//   getOrigin: () => Box | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, via, from, getOrigin, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const chipsInnerRef = useRef<HTMLDivElement>(null);
//   const litRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const bodyInnerRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   /** the scope highlight's window, in px from the left and right of the chip row: tweened, then written as a clip-path */
//   const litState = useRef({ l: 0, r: 0, h: 30 });
//   const openTlRef = useRef<gsap.core.Timeline | null>(null);
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   const closingRef = useRef(closing);
//   closingRef.current = closing;
//   const scopeRef = useRef<Scope>(scope);
//   scopeRef.current = scope;
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const hadRecordsRef = useRef(false);
//   /** how much of the bottom of the sheet the on-screen keyboard covers, px */
//   const kbRef = useRef(0);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   /** phones: GSAP drives the sheet. Reduced motion gets the plain CSS fade instead (no morph, no stagger) */
//   const motion = isMobile && !reducedMotion();
//   /** the sheet grows out of a pill (and folds back into it) */
//   const morph = motion && (via === "pull" || via === "trigger") && !!from;

//   // focus in
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//     const root = rootRef.current;
//     if (root) root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
//   }, []);

//   // lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet keeps ONE size for as long as it is open, whatever the keyboard does. The keyboard
//   // only insets the scroller (bottom padding), so the last rows can still be scrolled clear of it. A sheet
//   // that resized with the keyboard changed height in the middle of its own opening and folding, and every
//   // number those animations were built from (the clip-path window, the slide's yPercent) went stale.
//   // `fullH` only ever grows (a keyboard that is already up when the sheet opens must not shrink it for
//   // good). `top` follows the visual viewport, for iOS panning it. Written straight onto the elements (no
//   // CSS variable: those inherit, and every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     let fullH = 0;
//     const sync = () => {
//       fullH = Math.max(fullH, window.innerHeight, vv.height + vv.offsetTop);
//       const kb = Math.max(0, Math.round(fullH - (vv.height + vv.offsetTop)));
//       kbRef.current = kb;
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${fullH}px`;
//       root.style.bottom = "auto";
//       const body = bodyRef.current;
//       if (body) body.style.paddingBottom = `${8 + kb}px`;
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       kbRef.current = 0;
//       const body = bodyRef.current;
//       if (body) body.style.paddingBottom = "";
//     };
//   }, [isMobile]);

//   // --- Opening (phones) ------------------------------------------------------------------------------
//   // The sheet grows out of the box it came from (the drop that was pulled down, or the header pill that
//   // was tapped): the card starts clipped to that box and the clip opens to the whole sheet. Then the
//   // furniture settles in behind it. Declared after the viewport effect above, so the card is measured at
//   // its final size. Without a pill to grow out of (keyboard, "/") it simply rises.
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!motion || !card || !scrim) return;
//     const ctx = gsap.context(() => {
//       const r = card.getBoundingClientRect();
//       const tl = gsap.timeline();
//       openTlRef.current = tl;

//       tl.fromTo(
//         scrim,
//         { opacity: via === "pull" ? 1 : 0 },
//         { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" },
//         0,
//       );

//       let at = 0.05;
//       if (morph && from) {
//         // a small start (the drop, the header pill) would show a sliver of whatever sits under it, so the
//         // furniture comes in once the window has some size; the full-width pill already shows what is there
//         const small = from.width < r.width * 0.8;
//         at = small ? 0.16 : 0.05;
//         tl.fromTo(
//           card,
//           { clipPath: clipFromBox(r, from) },
//           { clipPath: CLIP_OPEN, duration: MORPH_OPEN_S, ease: "expo.out", clearProps: "clipPath" },
//           0,
//         );
//         if (small) {
//           const furniture = card.querySelectorAll<HTMLElement>(".gsp-head, .gsp-chips, .gsp-body");
//           tl.fromTo(
//             furniture,
//             { opacity: 0 },
//             { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" },
//             0.12,
//           );
//         }
//       } else {
//         tl.fromTo(
//           card,
//           { yPercent: 100 },
//           { yPercent: 0, duration: SLIDE_OPEN_S, ease: "expo.out", clearProps: "transform" },
//           0,
//         );
//       }

//       const grab = card.querySelector<HTMLElement>(".gsp-grab");
//       const chips = card.querySelector<HTMLElement>(".gsp-chips__inner");
//       const rows = Array.from(card.querySelectorAll<HTMLElement>(".gsp-row")).slice(0, WAVE_MAX_ROWS);
//       if (grab) {
//         tl.from(grab, { opacity: 0, scaleX: 0.4, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, at);
//       }
//       if (chips) {
//         tl.from(chips, { opacity: 0, y: 8, duration: 0.7, ease: "expo.out", clearProps: "opacity,transform" }, at + 0.04);
//       }
//       if (rows.length > 0) {
//         tl.from(
//           rows,
//           { opacity: 0, y: 14, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
//           at + 0.1,
//         );
//       }
//     });
//     return () => {
//       openTlRef.current = null;
//       ctx.revert();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // --- Closing (phones) ------------------------------------------------------------------------------
//   // Opening backwards: the sheet folds into the pill it came from, then fades in its last stretch so
//   // nothing blinks out; if that pill is not on screen any more it slides down instead. Reduced motion
//   // leaves this to the CSS fade (onAnimationEnd below).
//   useLayoutEffect(() => {
//     if (!closing || !motion) return;
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!card || !scrim) return;
//     const ctx = gsap.context(() => {
//       openTlRef.current?.kill();
//       const target = morph ? getOrigin() : null;
//       const tl = gsap.timeline({ onComplete: onExited });
//       tl.to(scrim, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
//       if (target) {
//         const r = card.getBoundingClientRect();
//         const fadeAt = MORPH_CLOSE_S - 0.2;
//         tl.fromTo(
//           card,
//           { clipPath: CLIP_OPEN },
//           { clipPath: clipFromBox(r, target), duration: MORPH_CLOSE_S, ease: "expo.out" },
//           0,
//         )
//           .to(card, { opacity: 0, duration: 0.16, ease: "power2.out" }, fadeAt);
//       } else {
//         tl.to(card, { yPercent: 100, duration: SLIDE_CLOSE_S, ease: "expo.out" }, 0);
//       }
//     });
//     return () => ctx.revert();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [closing]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, motion ? EXIT_FALLBACK_GSAP_MS : EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited, motion]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // The first results to land (after the skeleton, or after the field was cleared) rise in one after
//   // another. A later list replaces them in place: this never replays on a keystroke. Phones only.
//   useLayoutEffect(() => {
//     const had = hadRecordsRef.current;
//     hadRecordsRef.current = hasRecordRows;
//     if (!motion || !hasRecordRows || had) return;
//     const list = listRef.current;
//     if (!list) return;
//     const els = Array.from(list.querySelectorAll<HTMLElement>('.gsp-group[data-kind="records"] .gsp-row')).slice(
//       0,
//       WAVE_MAX_ROWS,
//     );
//     if (els.length === 0) return;
//     const tween = gsap.fromTo(
//       els,
//       { opacity: 0, y: 12 },
//       { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, clearProps: "opacity,transform" },
//     );
//     return () => {
//       tween.kill();
//       gsap.set(els, { clearProps: "opacity,transform" });
//     };
//   }, [hasRecordRows, motion]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
//   // query: that is when Go opens the top match, so that is when "the selection" means something.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still opening measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     const visibleH = body.clientHeight - kbRef.current;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + visibleH) body.scrollTop = bottom + 8 - visibleH;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   // `dir` is the way the scope moved along the chip row; the results slide in from that side
//   const changeScope = useCallback(
//     (next: Scope, dir?: 1 | -1) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       const prev = scopeRef.current;
//       if (next !== prev) {
//         if (isMobile) haptic("select");
//         const inner = bodyInnerRef.current;
//         if (motion && inner) {
//           const d = dir ?? (SCOPES.indexOf(next) > SCOPES.indexOf(prev) ? 1 : -1);
//           gsap.fromTo(
//             inner,
//             { x: d * 22, opacity: 0.4 },
//             { x: 0, opacity: 1, duration: SCOPE_GLIDE_S, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" },
//           );
//         }
//       }
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
//       const input = inputRef.current;
//       if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
//     },
//     [dequeue, isMobile, motion],
//   );
//   const changeScopeRef = useRef(changeScope);
//   changeScopeRef.current = changeScope;

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // The scope highlight: a second copy of the chips in the active colours, clipped to a window over the
//   // chosen chip. The window glides (GSAP tweens its edges, we write the clip-path), so the colour change
//   // is exact at every frame and the label is never doubled. Counts appearing change the chips' widths,
//   // so a resize re-places the window: in place, unless it is mid-glide (then it retargets).
//   const placeLit = useCallback(
//     (animate: boolean) => {
//       const chip = chipRefs.current[scopeRef.current];
//       const inner = chipsInnerRef.current;
//       const lit = litRef.current;
//       if (!chip || !inner || !lit) return;
//       const st = litState.current;
//       const l = chip.offsetLeft;
//       const r = Math.max(0, inner.offsetWidth - l - chip.offsetWidth);
//       st.h = chip.offsetHeight;
//       const apply = () => {
//         lit.style.clipPath = `inset(0px ${st.r}px 0px ${st.l}px round ${st.h / 2}px)`;
//       };
//       if (!animate || reducedMotion()) {
//         gsap.killTweensOf(st);
//         st.l = l;
//         st.r = r;
//         apply();
//         return;
//       }
//       gsap.to(st, {
//         l,
//         r,
//         duration: isMobile ? SCOPE_GLIDE_S : SCOPE_GLIDE_DESKTOP_S,
//         ease: "expo.out",
//         overwrite: true,
//         onUpdate: apply,
//       });
//     },
//     [isMobile],
//   );
//   const litFirstRun = useRef(true);
//   useLayoutEffect(() => {
//     placeLit(!litFirstRun.current);
//     litFirstRun.current = false;
//   }, [scope, placeLit]);
//   useEffect(() => {
//     const inner = chipsInnerRef.current;
//     if (!inner || typeof ResizeObserver === "undefined") return;
//     const ro = new ResizeObserver(() => placeLit(gsap.isTweening(litState.current)));
//     ro.observe(inner);
//     return () => {
//       ro.disconnect();
//       gsap.killTweensOf(litState.current);
//     };
//   }, [placeLit]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- The sheet answers the finger from anywhere (phones) ----------------------------------------------
//   // One gesture handler on the card for all of it. The first few pixels decide what the gesture is:
//   //   · down and mostly vertical, from the grabber, the input row, the chips, or the results when they are
//   //     at the very top: a DRAG of the sheet
//   //   · mostly sideways over the results: a SWIPE between scopes
//   //   · anything else is left to the browser (a chip row scroll, a list scroll, a caret handle)
//   // Everything is written straight onto transforms (GSAP quickSetters), never through React state.
//   //  · a flick dismisses (velocity, not just distance), and the sheet leaves at the speed it was thrown
//   //  · a short pull settles back on a spring that starts with the finger's velocity, from wherever the
//   //    sheet is right now (grabbing it mid-spring does not jump)
//   //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
//   //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
//   useEffect(() => {
//     const card = cardRef.current;
//     const inner = bodyInnerRef.current;
//     if (!card || !inner || !isMobile) return;

//     const setY = gsap.quickSetter(card, "y", "px") as (v: number) => void;
//     const setX = gsap.quickSetter(inner, "x", "px") as (v: number) => void;
//     const setO = gsap.quickSetter(inner, "opacity") as (v: number) => void;

//     type Source = "grab" | "head" | "chips" | "body";
//     type Gesture = {
//       id: number;
//       src: Source;
//       x0: number;
//       y0: number;
//       /** where the sheet already was when the drag took over */
//       base: number;
//       mode: "pending" | "drag" | "swipe" | "scroll";
//       canDrag: boolean;
//       lastX: number;
//       lastY: number;
//       lastT: number;
//       vx: number;
//       vy: number;
//       dx: number;
//       dy: number;
//       blurred: boolean;
//     };
//     let g: Gesture | null = null;
//     let leaving = false;
//     let spring: gsap.core.Tween | null = null;

//     const sourceOf = (target: EventTarget | null): Source | null => {
//       const el = target instanceof Element ? target : null;
//       if (!el) return null;
//       if (el.closest(".gsp-grab")) return "grab";
//       if (el.closest(".gsp-head")) return "head";
//       if (el.closest(".gsp-chips")) return "chips";
//       if (el.closest(".gsp-body")) return "body";
//       return null;
//     };

//     const onStart = (e: TouchEvent) => {
//       if (g || leaving || closingRef.current || e.touches.length !== 1) return;
//       const src = sourceOf(e.target);
//       if (!src) return;
//       const t = e.touches[0];
//       // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
//       const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
//       g = {
//         id: t.identifier,
//         src,
//         x0: t.clientX,
//         y0: t.clientY,
//         base: 0,
//         mode: "pending",
//         canDrag: !scrolled,
//         lastX: t.clientX,
//         lastY: t.clientY,
//         lastT: e.timeStamp,
//         vx: 0,
//         vy: 0,
//         dx: 0,
//         dy: 0,
//         blurred: false,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!g) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
//       if (!t) return;
//       const dxRaw = t.clientX - g.x0;
//       const dyRaw = t.clientY - g.y0;

//       if (g.mode === "pending") {
//         const adx = Math.abs(dxRaw);
//         const ady = Math.abs(dyRaw);
//         if (adx < DRAG_SLOP_PX && ady < DRAG_SLOP_PX) return;
//         if (g.canDrag && dyRaw > 0 && dyRaw > adx * 1.2) {
//           // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
//           spring?.kill();
//           spring = null;
//           // the keyboard starts leaving with the sheet, so no strip of page shows above it
//           if (document.activeElement === inputRef.current) inputRef.current?.blur();
//           g.base = Number(gsap.getProperty(card, "y")) || 0;
//           g.mode = "drag";
//           g.y0 = t.clientY;
//           g.lastY = t.clientY;
//           g.lastT = e.timeStamp;
//           g.vy = 0;
//           if (scrimRef.current) gsap.killTweensOf(scrimRef.current);
//         } else if (
//           g.src === "body" &&
//           adx > ady * 1.6 &&
//           g.x0 > SWIPE_EDGE_PX &&
//           g.x0 < window.innerWidth - SWIPE_EDGE_PX
//         ) {
//           gsap.killTweensOf(inner);
//           g.mode = "swipe";
//           g.x0 = t.clientX;
//           g.lastX = t.clientX;
//           g.lastT = e.timeStamp;
//           g.vx = 0;
//         } else {
//           g.mode = "scroll";
//         }
//       }

//       if (g.mode === "scroll") {
//         // the list is moving under the finger: the keyboard has had its turn
//         if (
//           g.src === "body" &&
//           !g.blurred &&
//           Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
//           document.activeElement === inputRef.current
//         ) {
//           g.blurred = true;
//           inputRef.current?.blur();
//         }
//         return;
//       }

//       if (g.mode === "swipe") {
//         if (e.cancelable) e.preventDefault();
//         const dx = t.clientX - g.x0;
//         const dtm = e.timeStamp - g.lastT;
//         if (dtm > 0) g.vx = 0.6 * ((t.clientX - g.lastX) / dtm) + 0.4 * g.vx;
//         g.lastX = t.clientX;
//         g.lastT = e.timeStamp;
//         g.dx = dx;
//         // the way there is open if there is a scope on that side; at the ends it gives much less
//         const hasNext = !!SCOPES[SCOPES.indexOf(scopeRef.current) + (dx < 0 ? 1 : -1)];
//         setX(dx * (hasNext ? 0.3 : 0.1));
//         setO(1 - Math.min(0.35, Math.abs(dx) / 500));
//         return;
//       }

//       // drag
//       if (e.cancelable) e.preventDefault();
//       const raw = g.base + (t.clientY - g.y0);
//       // pulling up meets friction instead of a wall
//       const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//       const dtm = e.timeStamp - g.lastT;
//       if (dtm > 0) g.vy = 0.6 * ((t.clientY - g.lastY) / dtm) + 0.4 * g.vy;
//       g.lastY = t.clientY;
//       g.lastT = e.timeStamp;
//       g.dy = dy;
//       setY(dy);
//       if (scrimRef.current) {
//         gsap.set(scrimRef.current, { opacity: Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight) });
//       }
//     };

//     const settleDrag = (cur: Gesture, cancelled: boolean, now: number) => {
//       const scrim = scrimRef.current;
//       const reduced = reducedMotion();
//       // a finger that stopped before it lifted has no velocity worth carrying
//       const v = now - cur.lastT > 80 ? 0 : cur.vy;
//       const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//       const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

//       if (dismiss) {
//         leaving = true;
//         if (reduced) {
//           onClose(false);
//           return;
//         }
//         // it leaves at the speed it was thrown
//         const remaining = card.offsetHeight - Math.max(0, cur.dy);
//         const seconds = clamp(remaining / Math.max(v, 1.2), 160, 280) / 1000;
//         gsap.to(card, {
//           y: card.offsetHeight + 40,
//           duration: seconds,
//           ease: "power3.out",
//           overwrite: "auto",
//           onComplete: () => onClose(false),
//         });
//         if (scrim) gsap.to(scrim, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true });
//         return;
//       }

//       if (reduced) {
//         gsap.set(card, { clearProps: "transform" });
//         if (scrim) gsap.set(scrim, { clearProps: "opacity" });
//         return;
//       }
//       spring = springTween({
//         from: cur.dy,
//         to: 0,
//         velocity: v * 1000,
//         duration: SNAP_SPRING.duration,
//         bounce: SNAP_SPRING.bounce,
//         onUpdate: setY,
//         onComplete: () => {
//           gsap.set(card, { clearProps: "transform" });
//         },
//       });
//       if (scrim) {
//         gsap.to(scrim, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true, clearProps: "opacity" });
//       }
//     };

//     const settleSwipe = (cur: Gesture, now: number) => {
//       const dir: 1 | -1 = cur.dx < 0 ? 1 : -1;
//       const next = SCOPES[SCOPES.indexOf(scopeRef.current) + dir];
//       const v = now - cur.lastT > 80 ? 0 : cur.vx;
//       const commit =
//         !!next &&
//         (Math.abs(cur.dx) > SWIPE_COMMIT_PX || (Math.abs(v) > SWIPE_FLICK_PX_PER_MS && Math.abs(cur.dx) > 24));
//       if (commit && next) {
//         changeScopeRef.current(next, dir);
//         return;
//       }
//       if (reducedMotion()) {
//         gsap.set(inner, { clearProps: "transform,opacity" });
//         return;
//       }
//       gsap.to(inner, {
//         x: 0,
//         opacity: 1,
//         duration: 0.45,
//         ease: "power3.out",
//         overwrite: true,
//         clearProps: "transform,opacity",
//       });
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!g) return;
//       const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
//       if (!mine) return;
//       const cur = g;
//       g = null;
//       if (cur.mode === "drag") settleDrag(cur, e.type === "touchcancel", e.timeStamp);
//       else if (cur.mode === "swipe") settleSwipe(e.type === "touchcancel" ? { ...cur, dx: 0 } : cur, e.timeStamp);
//     };

//     card.addEventListener("touchstart", onStart, { passive: true });
//     card.addEventListener("touchmove", onMove, { passive: false });
//     card.addEventListener("touchend", onEnd, { passive: true });
//     card.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       card.removeEventListener("touchstart", onStart);
//       card.removeEventListener("touchmove", onMove);
//       card.removeEventListener("touchend", onEnd);
//       card.removeEventListener("touchcancel", onEnd);
//       spring?.kill();
//       gsap.killTweensOf(inner);
//     };
//   }, [isMobile, onClose]);

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-motion={motion ? "gsap" : "css"}
//       data-mode={mode}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             onFocus={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "true";
//             }}
//             onBlur={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "false";
//             }}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div ref={chipsRef} className="gsp-chips">
//           <div
//             ref={chipsInnerRef}
//             className="gsp-chips__inner"
//             role="radiogroup"
//             aria-label={t("dashboard.search.scope", "Search in")}
//           >
//             {SCOPES.map((s) => {
//               const count = chipCounts?.[s];
//               return (
//                 <button
//                   key={s}
//                   ref={(el) => {
//                     chipRefs.current[s] = el;
//                   }}
//                   type="button"
//                   role="radio"
//                   aria-checked={scope === s}
//                   tabIndex={-1}
//                   data-empty={count && count.n === 0 ? "true" : undefined}
//                   onMouseDown={keepInputFocus}
//                   onClick={() => changeScope(s)}
//                   className="gsp-chip text-muted-foreground"
//                 >
//                   {scopeLabel(s)}
//                   {count && <span className="gsp-chip__n">{count.text}</span>}
//                 </button>
//               );
//             })}
//             {/* the highlight: the same chips in the active colours, clipped to a window over the chosen one */}
//             <div ref={litRef} className="gsp-chips__lit" aria-hidden="true">
//               {SCOPES.map((s) => {
//                 const count = chipCounts?.[s];
//                 return (
//                   <span key={s} className="gsp-chip gsp-chip--lit bg-popover text-primary">
//                     {scopeLabel(s)}
//                     {count && <span className="gsp-chip__n">{count.text}</span>}
//                   </span>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           <div ref={bodyInnerRef} className="gsp-body__inner">
//             {hasRows && (
//               <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//                 <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                   <div className="gsp-lantern__ember text-primary" />
//                   <div className="gsp-lantern__pebble" />
//                   <div className="gsp-lantern__bar text-primary" />
//                 </div>

//                 {sections.map((section) => (
//                   <div
//                     key={section.id}
//                     role="group"
//                     aria-labelledby={`${uid}-g-${section.id}`}
//                     className="gsp-group"
//                     data-kind={section.kind}
//                     data-stale={section.kind === "records" && stale ? "true" : undefined}
//                   >
//                     <div className="gsp-headline bg-popover text-muted-foreground">
//                       <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                       {section.count != null && (
//                         <span className="gsp-headline__count">
//                           {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                         </span>
//                       )}
//                       {section.kind === "recent" && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => {
//                             clearRecent();
//                             setRecent([]);
//                           }}
//                           className="gsp-more text-muted-foreground"
//                         >
//                           {t("dashboard.search.clearRecent", "Clear")}
//                         </button>
//                       )}
//                       {section.more && scope === "all" && section.category && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => changeScope(section.category as CategoryKey)}
//                           className="gsp-more text-primary"
//                         >
//                           {t("dashboard.search.seeAll", "See all")}
//                           <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                         </button>
//                       )}
//                     </div>

//                     {section.rows.map((row) => {
//                       const index = indexByKey.get(row.key) ?? -1;
//                       const isActive = index === active;
//                       const tone = TONES[row.tone];
//                       const Icon = row.icon;
//                       // records are highlighted by the query they were fetched for, sections by what is typed
//                       const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                       return (
//                         <Link
//                           key={row.key}
//                           id={optionId(row.key)}
//                           to={row.route}
//                           role="option"
//                           aria-selected={isActive}
//                           tabIndex={-1}
//                           draggable={false}
//                           data-active={isActive}
//                           className="gsp-row"
//                           onMouseDown={keepInputFocus /* keep focus in the input */}
//                           onPointerMove={(e) => onRowPointerMove(e, index)}
//                           onPointerDown={pressRow}
//                           onPointerUp={releaseRow}
//                           onPointerCancel={releaseRow}
//                           onPointerLeave={releaseRow}
//                           onClick={(e) => onRowClick(e, row)}
//                         >
//                           {/* the row's own box is moved by the entrance; the press scales this one */}
//                           <span className="gsp-row__in">
//                             <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                               <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                             </span>
//                             <span className="gsp-row__text">
//                               <span className="gsp-row__title">
//                                 <HighlightedText text={row.title} query={highlight} />
//                               </span>
//                               {row.meta.length > 0 && (
//                                 <span className="gsp-row__meta text-muted-foreground">
//                                   {row.meta.map((part, i) => (
//                                     <span key={`${i}-${part}`}>{part}</span>
//                                   ))}
//                                 </span>
//                               )}
//                             </span>
//                             {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                             <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                           </span>
//                         </Link>
//                       );
//                     })}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {mode === "hint" && (
//               <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//                 {t("dashboard.search.minChars", {
//                   defaultValue: "Keep typing ({{min}}+ characters)...",
//                   min: MIN_QUERY_LENGTH,
//                 })}
//               </p>
//             )}

//             {showSkeleton && (
//               <div aria-hidden="true">
//                 {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                   <div key={i} className="gsp-skel">
//                     <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                     <div className="flex-1 space-y-2">
//                       <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                       <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {showNoMatchNote && (
//               <p className="gsp-note text-muted-foreground">
//                 {t("dashboard.search.noRecords", {
//                   defaultValue: "No records match “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//             )}

//             {showErrorNote && (
//               <div className="gsp-note text-muted-foreground">
//                 <span>
//                   {t("dashboard.search.failedSome", {
//                     defaultValue: "Couldn't load {{what}}",
//                     what: failedWhat,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </span>
//                 <button
//                   type="button"
//                   onMouseDown={keepInputFocus}
//                   onClick={retry}
//                   className="gsp-more text-primary"
//                 >
//                   <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {showEmpty && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                   <SearchX className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">
//                   {t("dashboard.search.noResults", {
//                     defaultValue: "No results for “{{q}}”",
//                     q,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {scope === "all"
//                     ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                     : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//                 </p>
//                 {scope !== "all" && (
//                   <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                     {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                   </button>
//                 )}
//               </div>
//             )}

//             {showErrorState && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                   <CloudOff className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//                 </p>
//                 <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                   <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {mode === "browse" && !hasRows && (
//               <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//                 {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//               </p>
//             )}

//             <div className="sr-only" role="status" aria-live="polite">
//               {srStatus}
//             </div>
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// // is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// // its way. Past the arm point the pill gives less and less (friction, not a wall). Listeners are passive,
// // so the page scrolls exactly as before. The browser's own pull-to-refresh would race the same gesture,
// // so it is switched off (overscroll-behavior) while this is active. Opt a region out with
// // data-no-pull-search.
// //
// // What is drawn: with the liquid renderer (liquid-pull.ts) a drop forms at the top edge and the DOM pill
// // only carries the text and icon, which appear once the drop has become the field. Without it (reduced
// // motion, no WebGL, still loading, context lost) the pill itself comes down: a ring fills around the lens,
// // the lens lights where it arms, and "Pull to search" becomes "Release to search".
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// /** the pill's resting box, from layout (it ignores the transform the pill is moved with) */
// function slotOf(pill: HTMLElement): Box {
//   const cs = getComputedStyle(pill);
//   return {
//     top: parseFloat(cs.top) || 0,
//     left: parseFloat(cs.left) || 0,
//     width: pill.offsetWidth,
//     height: pill.offsetHeight,
//   };
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   progressRef: RefObject<SVGCircleElement | null>,
//   liquidRef: RefObject<LiquidPull | null>,
//   onCommit: (from: Box, slot: Box) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     const ring = progressRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: {
//       id: number;
//       x0: number;
//       y0: number;
//       engaged: boolean;
//       armed: boolean;
//       travel: number;
//       /** last finger sample, for velocity (smoothed) */
//       y: number;
//       t: number;
//       v: number;
//       /** how far the pill has been pulled (after resistance) */
//       offset: number;
//       /** the drop, when WebGL is drawing it */
//       liquid: LiquidPull | null;
//     } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // Fallback (no liquid): the pill slides in from above the screen and is in its slot once the pull has
//     // gone `travel`; beyond that it keeps going a little (`over`). Written straight onto the elements:
//     // no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       const over = Math.max(0, offset - travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//       if (ring) ring.style.strokeDashoffset = String(1 - p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//         delete pill.dataset.liquid;
//         if (ring) ring.style.strokeDashoffset = "1";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track.liquid?.cancel();
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = {
//         id: t.identifier,
//         x0: t.clientX,
//         y0: t.clientY,
//         engaged: false,
//         armed: false,
//         travel: lastTravel,
//         y: t.clientY,
//         t: e.timeStamp,
//         v: 0,
//         offset: 0,
//         liquid: null,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         track.y = t.clientY;
//         track.t = e.timeStamp;
//         window.clearTimeout(settleTimer);

//         const slot = slotOf(pill);
//         track.travel = slot.top + slot.height + 8;
//         lastTravel = track.travel;
//         const liquid = liquidRef.current;
//         track.liquid = liquid && !reducedMotion() && liquid.begin(slot, window.innerWidth) ? liquid : null;

//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//         if (track.liquid) {
//           // the drop is the surface; the pill only carries its text and icon
//           pill.dataset.liquid = "true";
//           pill.style.opacity = "1";
//           pill.style.transform = "translate3d(0, 0, 0)";
//         } else {
//           delete pill.dataset.liquid;
//         }
//       }

//       // finger velocity, smoothed: a quick flick should not need the whole distance
//       const dtv = e.timeStamp - track.t;
//       if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
//       track.y = t.clientY;
//       track.t = e.timeStamp;

//       // resistance: the pill gives less than the finger does, and less again past its slot
//       const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       const offset = Math.min(
//         raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
//         track.travel + PULL_OVERSHOOT_MAX_PX,
//       );
//       track.offset = offset;

//       // a little hysteresis, so hovering on the line does not flicker the hint
//       const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) haptic("arm"); // a tick where the platform has one (Android)
//       }

//       if (track.liquid) {
//         scrim.style.opacity = String(Math.min(1, offset / track.travel));
//         track.liquid.pull(offset, track.travel, t.clientX, armed);
//       } else {
//         paint(offset, track.travel);
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       // a finger that paused before it lifted has no velocity worth acting on
//       const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
//       const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
//       if (e.type === "touchend" && (cur.armed || flick)) {
//         // the sheet grows out of the drop as it is right now (or out of the pill, in its slot)
//         const slot = slotOf(pill);
//         let from: Box;
//         if (cur.liquid) {
//           from = cur.liquid.box();
//           cur.liquid.commit();
//         } else {
//           pill.style.transition = "none";
//           pill.style.transform = "translate3d(0, 0, 0)";
//           from = slot;
//         }
//         hide(true);
//         haptic("commit");
//         commitRef.current(from, slot);
//         return;
//       }
//       cur.liquid?.cancel();
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef, progressRef, liquidRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   via: Via;
//   /** set when the sheet grows out of a pill: the box it started from */
//   from: Box | null;
//   /** after a pull: the pill's resting slot, which the sheet folds back into */
//   slot: Box | null;
// }

// let sessionCounter = 0;
// const newSession = (via: Via = "key", from: Box | null = null, slot: Box | null = null): Session => ({
//   id: ++sessionCounter,
//   closing: false,
//   via,
//   from,
//   slot,
// });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const sessionRef = useRef<Session | null>(null);
//   sessionRef.current = session;
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   const progressRef = useRef<SVGCircleElement>(null);
//   const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
//   const probeSurfaceRef = useRef<HTMLSpanElement>(null);
//   const probeAccentRef = useRef<HTMLSpanElement>(null);
//   const probeForegroundRef = useRef<HTMLSpanElement>(null);
//   const liquidRef = useRef<LiquidPull | null>(null);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   /** keyboard and "/": no box to grow out of */
//   const openPalette = useCallback(() => {
//     liquidRef.current?.stop();
//     setSession((s) => (s && !s.closing ? s : newSession()));
//   }, []);
//   /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
//   const openFromTrigger = useCallback(() => {
//     liquidRef.current?.stop();
//     const from = isMobile ? rectOf(triggerRef.current) : null;
//     setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
//   }, [isMobile]);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   /** where the sheet folds back to: the header pill as it is now, or the slot the pulled drop settled in */
//   const getOrigin = useCallback((): Box | null => {
//     const s = sessionRef.current;
//     if (!s) return null;
//     return s.via === "trigger" ? rectOf(triggerRef.current) : s.slot;
//   }, []);

//   // The liquid renderer: created once, on idle, on touch-sized screens that allow motion. It is Three.js,
//   // so it is a dynamic import (a separate chunk, never on the way to first paint). If anything about it
//   // fails, the pull simply uses the DOM pill. It lives for as long as this component does.
//   useEffect(() => {
//     if (!isMobile || reducedMotion()) return;
//     const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
//     if (nav.connection?.saveData) return;
//     const canvas = liquidCanvasRef.current;
//     if (!canvas) return;
//     let cancelled = false;
//     let created: LiquidPull | null = null;

//     const boot = () => {
//       import("./liquid_pull")
//         .then(({ createLiquidPull }) =>
//           createLiquidPull({
//             canvas,
//             probes: {
//               surface: probeSurfaceRef.current,
//               accent: probeAccentRef.current,
//               foreground: probeForegroundRef.current,
//             },
//             // the pill's text and icon ride with the drop
//             onPillOffset: (dy) => {
//               const pill = pillRef.current;
//               if (pill && pill.dataset.liquid === "true") pill.style.transform = `translate3d(0, ${dy}px, 0)`;
//             },
//             onLost: () => {
//               liquidRef.current = null;
//             },
//             onRestored: () => {
//               liquidRef.current = created;
//             },
//           }),
//         )
//         .then((lp) => {
//           if (cancelled) {
//             lp?.dispose();
//             return;
//           }
//           created = lp;
//           liquidRef.current = lp;
//         })
//         .catch(() => {
//           /* the DOM pill is the fallback */
//         });
//     };

//     let handle = 0;
//     const hasIdle = typeof window.requestIdleCallback === "function";
//     if (hasIdle) handle = window.requestIdleCallback(boot, { timeout: 2500 });
//     else handle = window.setTimeout(boot, 800);
//     return () => {
//       cancelled = true;
//       if (hasIdle) window.cancelIdleCallback(handle);
//       else window.clearTimeout(handle);
//       created?.dispose();
//       liquidRef.current = null;
//     };
//   }, [isMobile]);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback(
//     (from: Box, slot: Box) => flushSync(() => setSession(newSession("pull", from, slot))),
//     [],
//   );
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, progressRef, liquidRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openFromTrigger}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           via={session.via}
//           from={session.from}
//           getOrigin={getOrigin}
//           onClose={closePalette}
//           onExited={finishClose}
//         />
//       )}

//       {/* the pull layer stays mounted on phones (hidden): the renderer and its canvas live as long as the
//           bar does, instead of being rebuilt every time the palette closes. Order matters: the scrim, then
//           the drop, then the pill's text, all under the palette (z-index 100). */}
//       {isMobile &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <canvas ref={liquidCanvasRef} className="gsp-pull-liquid" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
//                   <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
//                 </svg>
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 <span className="gsp-pull-pill__hint" data-for="pull">
//                   {t("dashboard.search.pullHint", "Pull to search")}
//                 </span>
//                 <span className="gsp-pull-pill__hint text-foreground" data-for="release">
//                   {t("dashboard.search.releaseHint", "Release to search")}
//                 </span>
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//             {/* the theme's own colours, read by the renderer when a pull starts */}
//             <span ref={probeSurfaceRef} className="gsp-probe bg-popover" aria-hidden="true" />
//             <span ref={probeAccentRef} className="gsp-probe text-primary" aria-hidden="true" />
//             <span ref={probeForegroundRef} className="gsp-probe text-foreground" aria-hidden="true" />
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

// import {
//   useCallback,
//   useEffect,
//   useId,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import type {
//   AnimationEvent as ReactAnimationEvent,
//   ChangeEvent,
//   KeyboardEvent as ReactKeyboardEvent,
//   MouseEvent as ReactMouseEvent,
//   PointerEvent as ReactPointerEvent,
//   ReactNode,
//   RefObject,
// } from "react";
// import { createPortal, flushSync } from "react-dom";
// import { Link, useNavigate } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import {
//   Calendar,
//   ChevronRight,
//   CloudOff,
//   CornerDownLeft,
//   FileText,
//   Gift,
//   HandHeart,
//   LayoutDashboard,
//   RefreshCw,
//   Search,
//   SearchX,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
// import type { Family, Donor, Event, Donation } from "@/types/api";
// import { useAuth } from "@/contexts/AuthContext";
// import { cn } from "@/lib/utils";
// import { CLIP_OPEN, clamp, clipFromBox, haptic, rectOf, reducedMotion, springTween, type Box } from "./search-motion";
// import type { LiquidPull } from "./liquid_pull";
// import "./global-search.css";

// /* ════════════════════════════════════════════════════════════════════════════
//    Global search = a trigger pill in the header + a command palette.

//    · The pill looks and sizes exactly like before; it just opens the palette.
//    · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
//    · The selection is the rail's lantern: one pebble that glides between rows on the compositor
//      (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
//    · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
//      Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
//      instead of four endpoints for a few. The highlight is one clip-path window that glides between
//      chips, so the colour change is exact at every frame.
//    · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
//      Enter on a record while results are still in flight queues itself and opens the top match the
//      moment it lands.
//    · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
//    · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
//    · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
//      otherwise pin a `fixed` overlay inside the header.

//    Phones: the sheet is one object that lives in the search pill
//    · Pull down at the very top of any page. A drop of the sheet's surface forms at the top edge and
//      follows the finger on a loose spring, stretching on a thinning thread (liquid-pull.ts, Three.js,
//      loaded on idle). At the arm point the thread snaps, the drop springs up into the slot and widens
//      into the field: "Release to search". A quick flick opens it early.
//    · Tapping the header pill opens it the same way, out of that pill.
//    · Closing runs it backwards: the sheet folds into the pill it came from.
//    · The sheet drags from anywhere: grabber, input row, chips, or the results at the top. A flick throws
//      it away at the speed of the finger; a short pull settles back on a spring that carries the finger's
//      velocity. Swiping the results sideways changes the scope. Scrolling them, or dragging the sheet, puts
//      the keyboard away. The sheet keeps one size while it is open: the keyboard only insets the scroller.
//    · GSAP drives all of it on phones (core only, numeric properties only). Reduced motion, or no
//      WebGL, falls back to plain fades and the DOM pill: nothing is ever missing, only still.
//    ════════════════════════════════════════════════════════════════════════════ */

// // ---------------------------------------------------------------------------
// // Types
// // ---------------------------------------------------------------------------
// type CategoryKey = "families" | "donors" | "events" | "donations";
// type Scope = "all" | CategoryKey;
// type Tone = "primary" | "success" | "info" | "warning" | "neutral";
// /** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
// type Via = "pull" | "trigger" | "key";

// interface NormalizedResult {
//   id: string;
//   category: CategoryKey;
//   title: string;
//   /** "a · b": split into meta parts when drawn */
//   subtitle: string;
//   /** right-aligned figure (money) */
//   trailing?: string;
//   route: string;
// }

// type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

// interface SearchState {
//   /** lower-cased query these results belong to ("" = nothing yet) */
//   q: string;
//   scope: Scope;
//   results: CategorizedResults;
//   /** endpoints that rejected: shown as a notice, and never cached */
//   failed: CategoryKey[];
// }

// /** One selectable line in the palette. */
// interface PaletteRow {
//   key: string;
//   /** go = a section matched locally, recent = stored in this tab, record = from the API */
//   kind: "go" | "recent" | "record";
//   tone: Tone;
//   icon: LucideIcon;
//   title: string;
//   meta: string[];
//   trailing?: string;
//   route: string;
//   /** set on rows that represent a record, so opening them lands in "Recent" */
//   remember?: NormalizedResult;
// }

// interface PaletteSection {
//   id: string;
//   kind: "recent" | "go" | "records";
//   label: string;
//   rows: PaletteRow[];
//   category?: CategoryKey;
//   count?: number;
//   /** the endpoint returned a full page, so there is probably more behind "See all" */
//   more?: boolean;
// }

// // ---------------------------------------------------------------------------
// // Tunables: the knobs that control how much load this puts on the API
// // ---------------------------------------------------------------------------
// const DEBOUNCE_MS = 250;
// const MIN_QUERY_LENGTH = 2;
// const RESULTS_PER_CATEGORY = 5;
// /** a scope hits one endpoint, so it can afford a longer page */
// const SCOPED_LIMIT = 12;
// const CACHE_TTL_MS = 60_000;
// const CACHE_MAX_ENTRIES = 50;
// const RECENT_MAX = 5;
// /** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
// const RECENT_KEY = "amana-search-recent";

// // ---------------------------------------------------------------------------
// // Tunables: motion and layout
// // ---------------------------------------------------------------------------
// const MOBILE_QUERY = "(max-width: 767px)";
// /** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
// const GLIDE_KEY_MIN_MS = 60;
// const GLIDE_KEY_MAX_MS = 90;
// const GLIDE_POINTER_MIN_MS = 100;
// const GLIDE_POINTER_MAX_MS = 150;
// /** the sheet growing out of its pill and folding back into it (expo.out: most of the move happens in the
//  *  first quarter, so it is usable at once and the tail is just settling) */
// const MORPH_OPEN_S = 0.8;
// const MORPH_CLOSE_S = 0.5;
// const SLIDE_OPEN_S = 0.7;
// const SLIDE_CLOSE_S = 0.5;
// /** the scope highlight, and the results sliding in the direction of the scope change */
// const SCOPE_GLIDE_S = 0.55;
// const SCOPE_GLIDE_DESKTOP_S = 0.3;
// /** how many rows animate in on open / when the first results land: it never delays a tap */
// const WAVE_MAX_ROWS = 7;
// /** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
//  *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
// const DRAG_DISMISS_MAX_PX = 140;
// const DRAG_FLICK_PX_PER_MS = 0.4;
// const DRAG_FLICK_MIN_PX = 24;
// const DRAG_RUBBER_MAX_PX = 14;
// /** finger travel before the sheet decides whether this is a drag, a swipe or a scroll */
// const DRAG_SLOP_PX = 6;
// /** a cancelled drag settles on a spring (Apple's duration/bounce) that starts with the finger's velocity */
// const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
// /** swiping the results sideways changes the scope: far enough, or a flick that has moved a little */
// const SWIPE_COMMIT_PX = 64;
// const SWIPE_FLICK_PX_PER_MS = 0.45;
// /** a swipe that starts this close to a screen edge belongs to the browser's back gesture */
// const SWIPE_EDGE_PX = 20;
// /** a vertical swipe over the results this far takes the keyboard away */
// const KEYBOARD_DISMISS_PX = 10;
// /** longer than every exit, so a missing end event never strands the palette */
// const EXIT_FALLBACK_MS = 320;
// const EXIT_FALLBACK_GSAP_MS = 1100;
// /** sticky group header height: what a row scrolled into view must clear */
// const HEADER_CLEARANCE = 34;
// /** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
// const PULL_SLOP_PX = 10;
// const PULL_RESIST = 0.6;
// /** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
// const PULL_OVERSHOOT = 0.25;
// const PULL_OVERSHOOT_MAX_PX = 28;
// /** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
// const PULL_FLICK_PX_PER_MS = 0.6;
// const PULL_FLICK_MIN_FRAC = 0.4;
// /** --sh2-ease-drawer, for the DOM pill's fallback transitions (inline styles cannot read the token) */
// const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// // Adjust to match your actual router paths
// const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
//   families: (id) => `/dashboard/families/${id}`,
//   donors: (id) => `/dashboard/donors/${id}`,
//   events: (id) => `/dashboard/events/${id}`,
//   donations: (id) => `/dashboard/donations/${id}`,
// };

// const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
// const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

// const EMPTY_RESULTS: CategorizedResults = {
//   families: [],
//   donors: [],
//   events: [],
//   donations: [],
// };
// const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

// const TONES: Record<Tone, { color: string; bg: string }> = {
//   primary: { color: "text-primary", bg: "bg-primary/10" },
//   success: { color: "text-success", bg: "bg-success/10" },
//   info: { color: "text-info", bg: "bg-info/10" },
//   warning: { color: "text-warning", bg: "bg-warning/10" },
//   neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
// };

// /** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
// const CATEGORY_META: Record<
//   CategoryKey,
//   {
//     labelKey: string;
//     fallbackLabel: string;
//     placeholderKey: string;
//     placeholderFallback: string;
//     icon: LucideIcon;
//     tone: Tone;
//   }
// > = {
//   families: {
//     labelKey: "dashboard.search.families",
//     fallbackLabel: "Families",
//     placeholderKey: "dashboard.search.placeholderFamilies",
//     placeholderFallback: "Search families...",
//     icon: UsersRound,
//     tone: "primary",
//   },
//   donors: {
//     labelKey: "dashboard.search.donors",
//     fallbackLabel: "Donors",
//     placeholderKey: "dashboard.search.placeholderDonors",
//     placeholderFallback: "Search donors...",
//     icon: HandHeart,
//     tone: "success",
//   },
//   events: {
//     labelKey: "dashboard.search.events",
//     fallbackLabel: "Events",
//     placeholderKey: "dashboard.search.placeholderEvents",
//     placeholderFallback: "Search events...",
//     icon: Calendar,
//     tone: "info",
//   },
//   donations: {
//     labelKey: "dashboard.search.donations",
//     fallbackLabel: "Donations",
//     placeholderKey: "dashboard.search.placeholderDonations",
//     placeholderFallback: "Search donations...",
//     icon: Gift,
//     tone: "warning",
//   },
// };

// interface Destination {
//   id: string;
//   labelKey: string;
//   fallback: string;
//   icon: LucideIcon;
//   route: string;
//   permission: string | null;
//   tone: Tone;
//   /** set when the section is also a searchable category (it follows the scope) */
//   category?: CategoryKey;
// }

// /** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
// const DESTINATIONS: Destination[] = [
//   { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
//   { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
//   { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
//   { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
//   { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
//   { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
//   { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
//   { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
// ];

// /** What each key lights up in the footer's keycaps. */
// const KEYCAP: Record<string, string> = {
//   ArrowUp: "up",
//   ArrowDown: "down",
//   Enter: "enter",
//   Tab: "tab",
// };

// const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// // ---------------------------------------------------------------------------
// // Module-level cache: survives remounts, doesn't trigger re-renders itself.
// // TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// // ---------------------------------------------------------------------------
// const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

// function getCached(key: string): CategorizedResults | null {
//   const hit = searchCache.get(key);
//   if (!hit) return null;
//   if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
//     searchCache.delete(key);
//     return null;
//   }
//   return hit.data;
// }

// function setCached(key: string, data: CategorizedResults) {
//   if (searchCache.size >= CACHE_MAX_ENTRIES) {
//     const oldestKey = searchCache.keys().next().value;
//     if (oldestKey) searchCache.delete(oldestKey);
//   }
//   searchCache.set(key, { data, timestamp: Date.now() });
// }

// // ---------------------------------------------------------------------------
// // Recent records (this tab only)
// // ---------------------------------------------------------------------------

// /** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
// const isStoredResult = (v: unknown): v is NormalizedResult => {
//   const r = v as Partial<NormalizedResult> | null;
//   return (
//     !!r &&
//     typeof r.id === "string" &&
//     typeof r.title === "string" &&
//     typeof r.subtitle === "string" &&
//     (r.trailing === undefined || typeof r.trailing === "string") &&
//     typeof r.route === "string" &&
//     r.route.startsWith("/dashboard/") &&
//     CATEGORY_ORDER.includes(r.category as CategoryKey)
//   );
// };

// function readRecent(): NormalizedResult[] {
//   try {
//     const raw = sessionStorage.getItem(RECENT_KEY);
//     const parsed: unknown = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
//   } catch {
//     return [];
//   }
// }

// function pushRecent(entry: NormalizedResult) {
//   const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
//     0,
//     RECENT_MAX,
//   );
//   try {
//     sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
//   } catch {
//     /* storage unavailable — recents just won't persist */
//   }
// }

// function clearRecent() {
//   try {
//     sessionStorage.removeItem(RECENT_KEY);
//   } catch {
//     /* ignore */
//   }
// }

// /** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
// export function clearSearchState() {
//   searchCache.clear();
//   clearRecent();
// }

// // ---------------------------------------------------------------------------
// // Small hooks and helpers
// // ---------------------------------------------------------------------------
// function useDebouncedValue<T>(value: T, delayMs: number): T {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const timer = setTimeout(() => setDebounced(value), delayMs);
//     return () => clearTimeout(timer);
//   }, [value, delayMs]);
//   return debounced;
// }

// /** Correct on the very first render (the palette is a card or a sheet from its first frame). */
// function useMediaQuery(query: string): boolean {
//   return useSyncExternalStore(
//     (onChange) => {
//       const mql = window.matchMedia(query);
//       mql.addEventListener("change", onChange);
//       return () => mql.removeEventListener("change", onChange);
//     },
//     () => window.matchMedia(query).matches,
//     () => false,
//   );
// }

// /** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
// const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// const isEditableTarget = (target: EventTarget | null) => {
//   const el = target as HTMLElement | null;
//   if (!el || !el.tagName) return false;
//   if (el.isContentEditable) return true;
//   const role = el.getAttribute("role");
//   return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
// };

// // ---------------------------------------------------------------------------
// // One typed place to handle "does this record use `id` or `_id`" instead of
// // casting to `any` per call site. Family/Donor/Donation types only declare
// // `id`, but Mongo's default is `_id` — this covers whichever actually shows
// // up without losing type safety everywhere else on the object.
// // ---------------------------------------------------------------------------
// function extractId(record: { id?: string; _id?: string }): string {
//   return record._id ?? record.id ?? "";
// }

// // ---------------------------------------------------------------------------
// // Normalizes both response shapes your backend actually sends: a raw array
// // (what /families, /donors, /donations currently return) or { data: [...] }
// // (what the types claim). The nested-array case is unverified — I haven't
// // seen a route return [{ data, pagination }] anywhere; keeping it since it
// // may be covering something real, but worth confirming.
// // ---------------------------------------------------------------------------
// function unwrapList<T>(raw: unknown): T[] {
//   if (Array.isArray(raw)) {
//     if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
//       return (raw[0] as any).data;
//     }
//     return raw as T[];
//   }
//   if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
//     return (raw as any).data;
//   }
//   return [];
// }

// function formatCurrency(amount: number | undefined, currency = "ETB"): string {
//   if (amount == null) return "";
//   try {
//     return new Intl.NumberFormat(undefined, {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   } catch {
//     return `${amount} ${currency}`;
//   }
// }

// // ---------------------------------------------------------------------------
// // Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// // ---------------------------------------------------------------------------
// function mapFamily(f: Family): NormalizedResult {
//   const id = extractId(f);
//   return {
//     id,
//     category: "families",
//     title: f.familyName || "",
//     subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.families(id),
//   };
// }

// function mapDonor(d: Donor): NormalizedResult {
//   const id = extractId(d);
//   return {
//     id,
//     category: "donors",
//     title: d.isAnonymous ? "Anonymous donor" : d.name || "",
//     subtitle: d.donorType ?? "",
//     trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
//     route: ROUTE_BUILDERS.donors(id),
//   };
// }

// function mapEvent(e: Event): NormalizedResult {
//   const id = extractId(e);
//   return {
//     id,
//     category: "events",
//     title: e.title,
//     subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
//     route: ROUTE_BUILDERS.events(id),
//   };
// }

// function mapDonation(don: Donation): NormalizedResult {
//   // Backend stores/searches a flat `donorName` on the Donation document
//   // itself; the TS interface only declares a nested `donor?: Donor`.
//   const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
//   const id = extractId(don);
//   return {
//     id,
//     category: "donations",
//     title: donorName,
//     subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
//       .filter(Boolean)
//       .join(" · "),
//     trailing: formatCurrency(don.amount, don.currency) || undefined,
//     route: ROUTE_BUILDERS.donations(id),
//   };
// }

// type LoaderParams = { search: string; limit: number };

// /** One loader per endpoint, so a scope can call just the one it needs. */
// const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
//   families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
//   donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
//   events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
//   donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
// };

// const subtitleParts = (subtitle: string) =>
//   subtitle
//     .split(" · ")
//     .map((s) => s.trim())
//     .filter(Boolean);

// function HighlightedText({ text, query }: { text: string; query: string }) {
//   if (!text) return null;
//   const needle = query.trim();
//   if (!needle) return <>{text}</>;
//   const idx = text.toLowerCase().indexOf(needle.toLowerCase());
//   if (idx === -1) return <>{text}</>;
//   return (
//     <>
//       {text.slice(0, idx)}
//       <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
//       {text.slice(idx + needle.length)}
//     </>
//   );
// }

// const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
//   <kbd
//     data-k={k}
//     className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
//   >
//     {children}
//   </kbd>
// );

// const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

// // ---------------------------------------------------------------------------
// // The palette
// // ---------------------------------------------------------------------------
// type LenisLike = { stop?: () => void; start?: () => void };

// interface PaletteProps {
//   /** it is on its way out: it stays mounted until its exit animation ends */
//   closing: boolean;
//   /** how it was opened: decides whether it grows out of (and folds back into) a pill */
//   via: Via;
//   /** the box the sheet grows out of when it opened (pull: the drop; trigger: the header pill) */
//   from: Box | null;
//   /** where the sheet folds back to, measured at close time (the header pill may have moved) */
//   getOrigin: () => Box | null;
//   /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
//   onClose: (animated: boolean) => void;
//   onExited: () => void;
// }

// function SearchPalette({ closing, via, from, getOrigin, onClose, onExited }: PaletteProps) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { hasPermission } = useAuth();
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const uid = useId();
//   const listId = `${uid}-list`;
//   const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

//   const [query, setQuery] = useState("");
//   const [scope, setScope] = useState<Scope>("all");
//   const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [retryNonce, setRetryNonce] = useState(0);
//   /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
//   const [retrying, setRetrying] = useState(false);
//   const [queued, setQueued] = useState(false);
//   const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

//   const rootRef = useRef<HTMLDivElement>(null);
//   const scrimRef = useRef<HTMLDivElement>(null);
//   const cardRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);
//   const chipsRef = useRef<HTMLDivElement>(null);
//   const chipsInnerRef = useRef<HTMLDivElement>(null);
//   const litRef = useRef<HTMLDivElement>(null);
//   const bodyRef = useRef<HTMLDivElement>(null);
//   const bodyInnerRef = useRef<HTMLDivElement>(null);
//   const listRef = useRef<HTMLDivElement>(null);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const footRef = useRef<HTMLDivElement>(null);
//   const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
//   /** the scope highlight's window, in px from the left and right of the chip row: tweened, then written as a clip-path */
//   const litState = useRef({ l: 0, r: 0, h: 30 });
//   const openTlRef = useRef<gsap.core.Timeline | null>(null);
//   const requestIdRef = useRef(0);
//   const queuedRef = useRef(false);
//   const closingRef = useRef(closing);
//   closingRef.current = closing;
//   const scopeRef = useRef<Scope>(scope);
//   scopeRef.current = scope;
//   /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
//   const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
//   const lastPointerRef = useRef({ x: -1, y: -1 });
//   const placedRef = useRef({ placed: false, y: 0, signature: "" });
//   const hadRecordsRef = useRef(false);
//   /** how much of the bottom of the sheet the on-screen keyboard covers, px */
//   const kbRef = useRef(0);

//   const q = query.trim();
//   const qLower = q.toLowerCase();
//   const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
//   const mode: "browse" | "hint" | "results" =
//     q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
//   /** these results are for the text on screen, whatever the scope */
//   const sameQuery = search.q === qLower;
//   /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
//   const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
//   const pending = mode === "results" && !settled;
//   const recordsFresh = settled || sameQuery;

//   /** phones: GSAP drives the sheet. Reduced motion gets the plain CSS fade instead (no morph, no stagger) */
//   const motion = isMobile && !reducedMotion();
//   /** the sheet grows out of a pill (and folds back into it) */
//   const morph = motion && (via === "pull" || via === "trigger") && !!from;

//   // focus in
//   useLayoutEffect(() => {
//     inputRef.current?.focus({ preventScroll: true });
//     const root = rootRef.current;
//     if (root) root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
//   }, []);

//   // lock the page behind us, give everything back on the way out
//   useEffect(() => {
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     lenis?.stop?.();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       lenis?.start?.();
//     };
//   }, []);

//   // Phones: the sheet keeps ONE size for as long as it is open, whatever the keyboard does. The keyboard
//   // only insets the scroller (bottom padding), so the last rows can still be scrolled clear of it. A sheet
//   // that resized with the keyboard changed height in the middle of its own opening and folding, and every
//   // number those animations were built from (the clip-path window, the slide's yPercent) went stale.
//   // `fullH` only ever grows (a keyboard that is already up when the sheet opens must not shrink it for
//   // good). `top` follows the visual viewport, for iOS panning it. Written straight onto the elements (no
//   // CSS variable: those inherit, and every descendant would restyle on each resize).
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const vv = typeof window !== "undefined" ? window.visualViewport : null;
//     if (!root || !vv || !isMobile) return;
//     let fullH = 0;
//     const sync = () => {
//       fullH = Math.max(fullH, window.innerHeight, vv.height + vv.offsetTop);
//       const kb = Math.max(0, Math.round(fullH - (vv.height + vv.offsetTop)));
//       kbRef.current = kb;
//       root.style.top = `${vv.offsetTop}px`;
//       root.style.height = `${fullH}px`;
//       root.style.bottom = "auto";
//       const body = bodyRef.current;
//       if (body) body.style.paddingBottom = `${8 + kb}px`;
//     };
//     sync();
//     vv.addEventListener("resize", sync);
//     vv.addEventListener("scroll", sync);
//     return () => {
//       vv.removeEventListener("resize", sync);
//       vv.removeEventListener("scroll", sync);
//       root.style.top = "";
//       root.style.height = "";
//       root.style.bottom = "";
//       kbRef.current = 0;
//       const body = bodyRef.current;
//       if (body) body.style.paddingBottom = "";
//     };
//   }, [isMobile]);

//   // --- Opening (phones) ------------------------------------------------------------------------------
//   // The sheet grows out of the box it came from (the drop that was pulled down, or the header pill that
//   // was tapped): the card starts clipped to that box and the clip opens to the whole sheet. Then the
//   // furniture settles in behind it. Declared after the viewport effect above, so the card is measured at
//   // its final size. Without a pill to grow out of (keyboard, "/") it simply rises.
//   useLayoutEffect(() => {
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!motion || !card || !scrim) return;
//     const ctx = gsap.context(() => {
//       const r = card.getBoundingClientRect();
//       const tl = gsap.timeline();
//       openTlRef.current = tl;

//       tl.fromTo(
//         scrim,
//         { opacity: via === "pull" ? 1 : 0 },
//         { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" },
//         0,
//       );

//       let at = 0.05;
//       if (morph && from) {
//         // a small start (the drop, the header pill) would show a sliver of whatever sits under it, so the
//         // furniture comes in once the window has some size; the full-width pill already shows what is there
//         const small = from.width < r.width * 0.8;
//         at = small ? 0.16 : 0.05;
//         tl.fromTo(
//           card,
//           { clipPath: clipFromBox(r, from) },
//           { clipPath: CLIP_OPEN, duration: MORPH_OPEN_S, ease: "expo.out", clearProps: "clipPath" },
//           0,
//         );
//         if (small) {
//           const furniture = card.querySelectorAll<HTMLElement>(".gsp-head, .gsp-chips, .gsp-body");
//           tl.fromTo(
//             furniture,
//             { opacity: 0 },
//             { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" },
//             0.12,
//           );
//         }
//       } else {
//         tl.fromTo(
//           card,
//           { yPercent: 100 },
//           { yPercent: 0, duration: SLIDE_OPEN_S, ease: "expo.out", clearProps: "transform" },
//           0,
//         );
//       }

//       const grab = card.querySelector<HTMLElement>(".gsp-grab");
//       const chips = card.querySelector<HTMLElement>(".gsp-chips__inner");
//       const rows = Array.from(card.querySelectorAll<HTMLElement>(".gsp-row")).slice(0, WAVE_MAX_ROWS);
//       if (grab) {
//         tl.from(grab, { opacity: 0, scaleX: 0.4, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, at);
//       }
//       if (chips) {
//         tl.from(chips, { opacity: 0, y: 8, duration: 0.7, ease: "expo.out", clearProps: "opacity,transform" }, at + 0.04);
//       }
//       if (rows.length > 0) {
//         tl.from(
//           rows,
//           { opacity: 0, y: 14, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
//           at + 0.1,
//         );
//       }
//     });
//     return () => {
//       openTlRef.current = null;
//       ctx.revert();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // --- Closing (phones) ------------------------------------------------------------------------------
//   // Opening backwards: the sheet folds into the pill it came from, then fades in its last stretch so
//   // nothing blinks out; if that pill is not on screen any more it slides down instead. Reduced motion
//   // leaves this to the CSS fade (onAnimationEnd below).
//   useLayoutEffect(() => {
//     if (!closing || !motion) return;
//     const card = cardRef.current;
//     const scrim = scrimRef.current;
//     if (!card || !scrim) return;
//     const ctx = gsap.context(() => {
//       openTlRef.current?.kill();
//       const target = morph ? getOrigin() : null;
//       const tl = gsap.timeline({ onComplete: onExited });
//       tl.to(scrim, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
//       if (target) {
//         const r = card.getBoundingClientRect();
//         const fadeAt = MORPH_CLOSE_S - 0.2;
//         tl.fromTo(
//           card,
//           { clipPath: CLIP_OPEN },
//           { clipPath: clipFromBox(r, target), duration: MORPH_CLOSE_S, ease: "expo.out" },
//           0,
//         )
//           .to(card, { opacity: 0, duration: 0.16, ease: "power2.out" }, fadeAt);
//       } else {
//         tl.to(card, { yPercent: 100, duration: SLIDE_CLOSE_S, ease: "expo.out" }, 0);
//       }
//     });
//     return () => ctx.revert();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [closing]);

//   // the sheet stays mounted for its exit animation; this makes sure it always leaves
//   useEffect(() => {
//     if (!closing) return;
//     const id = window.setTimeout(onExited, motion ? EXIT_FALLBACK_GSAP_MS : EXIT_FALLBACK_MS);
//     return () => window.clearTimeout(id);
//   }, [closing, onExited, motion]);

//   // --- Queued Enter -------------------------------------------------------
//   const dequeue = useCallback(() => {
//     if (!queuedRef.current) return;
//     queuedRef.current = false;
//     setQueued(false);
//   }, []);

//   // --- Fetch orchestration ---------------------------------------------
//   useEffect(() => {
//     if (debouncedQuery.length < MIN_QUERY_LENGTH) {
//       setRetrying(false);
//       setSearch(EMPTY_SEARCH);
//       return;
//     }

//     const qKey = debouncedQuery.toLowerCase();
//     const cacheKey = `${scope}|${qKey}`;
//     const cached = getCached(cacheKey);
//     if (cached) {
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: cached, failed: [] });
//       setActiveIndex(0);
//       return;
//     }

//     const thisRequestId = ++requestIdRef.current;
//     const cats = scope === "all" ? CATEGORY_ORDER : [scope];
//     const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

//     Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
//       if (thisRequestId !== requestIdRef.current) return; // stale response guard

//       const next: CategorizedResults = { ...EMPTY_RESULTS };
//       const failed: CategoryKey[] = [];
//       outcomes.forEach((outcome, i) => {
//         if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
//         else failed.push(cats[i]);
//       });

//       // a failed endpoint is not "no results", so a partial answer is never cached
//       if (failed.length === 0) setCached(cacheKey, next);
//       setRetrying(false);
//       setSearch({ q: qKey, scope, results: next, failed });
//       setActiveIndex(0);
//     });

//     // a newer run (or unmounting) bumps the id, which discards this response
//     return () => {
//       requestIdRef.current++;
//     };
//   }, [debouncedQuery, scope, retryNonce]);

//   // --- What's on screen ------------------------------------------------
//   const labelOf = useCallback(
//     (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
//     [t],
//   );

//   const destinations = useMemo(
//     () =>
//       DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
//         ...d,
//         label: t(d.labelKey, d.fallback),
//       })),
//     [hasPermission, t],
//   );

//   const sections = useMemo<PaletteSection[]>(() => {
//     const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
//     const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

//     const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
//       key: `go-${d.id}`,
//       kind: "go",
//       tone: d.tone,
//       icon: d.icon,
//       title: d.label,
//       meta: [],
//       route: d.route,
//     });
//     const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
//       const meta = CATEGORY_META[r.category];
//       return {
//         key: `${keyPrefix}-${r.category}-${r.id || i}`,
//         kind,
//         tone: meta.tone,
//         icon: meta.icon,
//         title: r.title,
//         meta: subtitleParts(r.subtitle),
//         trailing: r.trailing,
//         route: r.route,
//         remember: r,
//       };
//     };

//     const out: PaletteSection[] = [];

//     if (mode === "browse") {
//       const rec = recent.filter((r) => inScope(r.category));
//       if (rec.length > 0) {
//         out.push({
//           id: "recent",
//           kind: "recent",
//           label: t("dashboard.search.recent", "Recent"),
//           rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
//         });
//       }
//       const go = destinations.filter((d) => scope === "all" || d.category === scope);
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//       return out;
//     }

//     // typing: sections that match the text come first, and they never wait for the network
//     if (scope === "all") {
//       const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
//       if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
//     }

//     if (mode === "results") {
//       const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//       for (const cat of CATEGORY_ORDER) {
//         if (!inScope(cat)) continue;
//         const list = search.results[cat];
//         if (list.length === 0) continue;
//         out.push({
//           id: cat,
//           kind: "records",
//           label: labelOf(cat),
//           category: cat,
//           count: list.length,
//           more: list.length >= cap,
//           rows: list.map((r, i) => recordRow(r, "record", "r", i)),
//         });
//       }
//     }
//     return out;
//   }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

//   const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
//   const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
//   const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
//   const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
//   const activeKey = active >= 0 ? rows[active].key : null;
//   const hasRecordRows = sections.some((s) => s.kind === "records");

//   const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
//   const failedNow = settled ? search.failed : [];
//   const showSkeleton = pending && !hasRecordRows;
//   const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
//   const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
//   const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
//   const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
//   const stale = pending && !sameQuery && hasRecordRows;
//   const hasRows = rows.length > 0;

//   /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
//   const chipCounts = useMemo(() => {
//     if (!settled) return null;
//     const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
//     const out: Partial<Record<Scope, { n: number; text: string }>> = {};
//     for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
//       if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
//       const n = search.results[cat].length;
//       out[cat] = { n, text: formatCount(n, cap) };
//     }
//     return out;
//   }, [settled, scope, search.results, search.failed]);

//   // The first results to land (after the skeleton, or after the field was cleared) rise in one after
//   // another. A later list replaces them in place: this never replays on a keystroke. Phones only.
//   useLayoutEffect(() => {
//     const had = hadRecordsRef.current;
//     hadRecordsRef.current = hasRecordRows;
//     if (!motion || !hasRecordRows || had) return;
//     const list = listRef.current;
//     if (!list) return;
//     const els = Array.from(list.querySelectorAll<HTMLElement>('.gsp-group[data-kind="records"] .gsp-row')).slice(
//       0,
//       WAVE_MAX_ROWS,
//     );
//     if (els.length === 0) return;
//     const tween = gsap.fromTo(
//       els,
//       { opacity: 0, y: 12 },
//       { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, clearProps: "opacity,transform" },
//     );
//     return () => {
//       tween.kill();
//       gsap.set(els, { clearProps: "opacity,transform" });
//     };
//   }, [hasRecordRows, motion]);

//   // --- The lantern: glide to the active row ---------------------------------
//   // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
//   // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
//   // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
//   // query: that is when Go opens the top match, so that is when "the selection" means something.
//   const activeKeyRef = useRef<string | null>(null);
//   activeKeyRef.current = activeKey;
//   const signatureRef = useRef("");
//   signatureRef.current = signature;

//   const placeLantern = useCallback(
//     (allowGlide: boolean) => {
//       const lantern = lanternRef.current;
//       const list = listRef.current;
//       const key = activeKeyRef.current;
//       const row = key ? document.getElementById(optionId(key)) : null;
//       if (!lantern || !list || !row) {
//         if (lantern) lantern.dataset.show = "false";
//         placedRef.current.placed = false;
//         return;
//       }
//       // offsetTop ignores transforms, so a sheet that is still opening measures correctly
//       const y =
//         row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
//       const prev = placedRef.current;
//       const source = navSourceRef.current;
//       const glide =
//         allowGlide &&
//         prev.placed &&
//         prev.signature === signatureRef.current &&
//         source !== "key-repeat" &&
//         !reducedMotion();
//       const dist = Math.abs(y - prev.y);
//       const ms =
//         source === "pointer"
//           ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
//           : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

//       lantern.dataset.glide = glide ? "true" : "false";
//       lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
//       lantern.style.transform = `translate3d(0, ${y}px, 0)`;
//       lantern.dataset.show = "true";
//       placedRef.current = { placed: true, y, signature: signatureRef.current };
//     },
//     [optionId],
//   );

//   useLayoutEffect(() => {
//     placeLantern(true);
//   }, [activeKey, signature, placeLantern]);

//   // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return;
//       lastHeight = list.offsetHeight;
//       placeLantern(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, [placeLantern, hasRows]);

//   // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
//   useEffect(() => {
//     if (navSourceRef.current === "pointer" || !activeKey) return;
//     const body = bodyRef.current;
//     const list = listRef.current;
//     const row = document.getElementById(optionId(activeKey));
//     if (!body || !list || !row) return;
//     const top = row.offsetTop + list.offsetTop;
//     const bottom = top + row.offsetHeight;
//     const visibleH = body.clientHeight - kbRef.current;
//     if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
//     else if (bottom + 8 > body.scrollTop + visibleH) body.scrollTop = bottom + 8 - visibleH;
//   }, [activeKey, optionId]);

//   // --- Opening things -----------------------------------------------------
//   const openRow = useCallback(
//     (row: PaletteRow) => {
//       if (row.remember) pushRecent(row.remember);
//       navigate(row.route);
//       onClose(true);
//     },
//     [navigate, onClose],
//   );

//   const openInNewTab = useCallback(
//     (row: PaletteRow) => {
//       // the anchor's href already carries the router's basename; the palette stays open for the next one
//       const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
//       if (row.remember) pushRecent(row.remember);
//       window.open(href, "_blank", "noopener,noreferrer");
//     },
//     [optionId],
//   );

//   // Enter pressed while results were still in flight: open the top match as soon as it lands
//   useEffect(() => {
//     if (!queuedRef.current) return;
//     if (mode !== "results") {
//       dequeue();
//       return;
//     }
//     if (!settled) return;
//     dequeue();
//     const first = rows[0];
//     if (first) openRow(first);
//   }, [mode, settled, rows, dequeue, openRow]);

//   // --- Scope ----------------------------------------------------------------
//   // `dir` is the way the scope moved along the chip row; the results slide in from that side
//   const changeScope = useCallback(
//     (next: Scope, dir?: 1 | -1) => {
//       navSourceRef.current = "pointer";
//       dequeue();
//       const prev = scopeRef.current;
//       if (next !== prev) {
//         if (isMobile) haptic("select");
//         const inner = bodyInnerRef.current;
//         if (motion && inner) {
//           const d = dir ?? (SCOPES.indexOf(next) > SCOPES.indexOf(prev) ? 1 : -1);
//           gsap.fromTo(
//             inner,
//             { x: d * 22, opacity: 0.4 },
//             { x: 0, opacity: 1, duration: SCOPE_GLIDE_S, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" },
//           );
//         }
//       }
//       setScope(next);
//       setActiveIndex(0);
//       if (bodyRef.current) bodyRef.current.scrollTop = 0;
//       // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
//       const input = inputRef.current;
//       if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
//     },
//     [dequeue, isMobile, motion],
//   );
//   const changeScopeRef = useRef(changeScope);
//   changeScopeRef.current = changeScope;

//   const cycleScope = useCallback(
//     (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
//     [scope, changeScope],
//   );

//   // keep the chosen chip inside the (swipeable) chip row
//   const firstScopeRun = useRef(true);
//   useEffect(() => {
//     if (firstScopeRun.current) {
//       firstScopeRun.current = false;
//       return;
//     }
//     const chip = chipRefs.current[scope];
//     const bar = chipsRef.current;
//     if (!chip || !bar) return;
//     const left = chip.offsetLeft - 12;
//     const right = chip.offsetLeft + chip.offsetWidth + 12;
//     if (left < bar.scrollLeft) bar.scrollLeft = left;
//     else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
//   }, [scope]);

//   // The scope highlight: a second copy of the chips in the active colours, clipped to a window over the
//   // chosen chip. The window glides (GSAP tweens its edges, we write the clip-path), so the colour change
//   // is exact at every frame and the label is never doubled. Counts appearing change the chips' widths,
//   // so a resize re-places the window: in place, unless it is mid-glide (then it retargets).
//   const placeLit = useCallback(
//     (animate: boolean) => {
//       const chip = chipRefs.current[scopeRef.current];
//       const inner = chipsInnerRef.current;
//       const lit = litRef.current;
//       if (!chip || !inner || !lit) return;
//       const st = litState.current;
//       const l = chip.offsetLeft;
//       const r = Math.max(0, inner.offsetWidth - l - chip.offsetWidth);
//       st.h = chip.offsetHeight;
//       const apply = () => {
//         lit.style.clipPath = `inset(0px ${st.r}px 0px ${st.l}px round ${st.h / 2}px)`;
//       };
//       if (!animate || reducedMotion()) {
//         gsap.killTweensOf(st);
//         st.l = l;
//         st.r = r;
//         apply();
//         return;
//       }
//       gsap.to(st, {
//         l,
//         r,
//         duration: isMobile ? SCOPE_GLIDE_S : SCOPE_GLIDE_DESKTOP_S,
//         ease: "expo.out",
//         overwrite: true,
//         onUpdate: apply,
//       });
//     },
//     [isMobile],
//   );
//   const litFirstRun = useRef(true);
//   useLayoutEffect(() => {
//     placeLit(!litFirstRun.current);
//     litFirstRun.current = false;
//   }, [scope, placeLit]);
//   useEffect(() => {
//     const inner = chipsInnerRef.current;
//     if (!inner || typeof ResizeObserver === "undefined") return;
//     const ro = new ResizeObserver(() => placeLit(gsap.isTweening(litState.current)));
//     ro.observe(inner);
//     return () => {
//       ro.disconnect();
//       gsap.killTweensOf(litState.current);
//     };
//   }, [placeLit]);

//   // --- Keyboard -----------------------------------------------------------
//   const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     navSourceRef.current = "pointer";
//     dequeue();
//     setQuery(e.target.value);
//     setActiveIndex(0);
//     if (bodyRef.current) bodyRef.current.scrollTop = 0;
//   };

//   const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
//     if (isImeEvent(e)) return;

//     if (e.key === "ArrowDown" || e.key === "ArrowUp") {
//       e.preventDefault();
//       dequeue();
//       if (rows.length === 0) return;
//       navSourceRef.current = e.repeat ? "key-repeat" : "key";
//       const step = e.key === "ArrowDown" ? 1 : -1;
//       setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
//       return;
//     }

//     if (e.key === "Enter") {
//       e.preventDefault();
//       if (e.repeat) return;
//       const newTab = e.metaKey || e.ctrlKey;
//       const row = rows[active];
//       // local rows are always current; records only once they belong to what is typed
//       if (row && (row.kind !== "record" || recordsFresh)) {
//         if (newTab) openInNewTab(row);
//         else openRow(row);
//         return;
//       }
//       if (mode === "results" && !newTab) {
//         queuedRef.current = true;
//         setQueued(true);
//       }
//       return;
//     }

//     // Backspace on an empty field leaves the scope, the way it removes a token
//     if (e.key === "Backspace" && query === "" && scope !== "all") {
//       e.preventDefault();
//       changeScope("all");
//     }
//   };

//   // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
//   // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
//   const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cap = KEYCAP[e.key] as string | undefined;
//     if (cap && footRef.current) footRef.current.dataset.key = cap;
//     if (isImeEvent(e)) return;
//     if (e.key === "Escape") {
//       e.preventDefault();
//       e.stopPropagation();
//       onClose(true);
//       return;
//     }
//     if (e.key === "Tab") {
//       e.preventDefault();
//       cycleScope(e.shiftKey ? -1 : 1);
//     }
//   };
//   const onCardKeyUp = () => {
//     if (footRef.current) delete footRef.current.dataset.key;
//   };

//   // --- Pointer on rows ----------------------------------------------------
//   const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
//     if (e.pointerType === "touch") return;
//     // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
//     const last = lastPointerRef.current;
//     if (e.clientX === last.x && e.clientY === last.y) return;
//     lastPointerRef.current = { x: e.clientX, y: e.clientY };
//     navSourceRef.current = "pointer";
//     if (index !== active) setActiveIndex(index);
//   };
//   const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
//     e.currentTarget.dataset.pressed = "true";
//   };
//   const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
//     delete e.currentTarget.dataset.pressed;
//   };
//   const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
//     if (row.remember) pushRecent(row.remember);
//     // a modified click is the browser opening a tab: keep the palette for the next pick
//     if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
//     onClose(true);
//   };

//   // --- The sheet answers the finger from anywhere (phones) ----------------------------------------------
//   // One gesture handler on the card for all of it. The first few pixels decide what the gesture is:
//   //   · down and mostly vertical, from the grabber, the input row, the chips, or the results when they are
//   //     at the very top: a DRAG of the sheet
//   //   · mostly sideways over the results: a SWIPE between scopes
//   //   · anything else is left to the browser (a chip row scroll, a list scroll, a caret handle)
//   // Everything is written straight onto transforms (GSAP quickSetters), never through React state.
//   //  · a flick dismisses (velocity, not just distance), and the sheet leaves at the speed it was thrown
//   //  · a short pull settles back on a spring that starts with the finger's velocity, from wherever the
//   //    sheet is right now (grabbing it mid-spring does not jump)
//   //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
//   //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
//   useEffect(() => {
//     const card = cardRef.current;
//     const inner = bodyInnerRef.current;
//     if (!card || !inner || !isMobile) return;

//     const setY = gsap.quickSetter(card, "y", "px") as (v: number) => void;
//     const setX = gsap.quickSetter(inner, "x", "px") as (v: number) => void;
//     const setO = gsap.quickSetter(inner, "opacity") as (v: number) => void;

//     type Source = "grab" | "head" | "chips" | "body";
//     type Gesture = {
//       id: number;
//       src: Source;
//       x0: number;
//       y0: number;
//       /** where the sheet already was when the drag took over */
//       base: number;
//       mode: "pending" | "drag" | "swipe" | "scroll";
//       canDrag: boolean;
//       lastX: number;
//       lastY: number;
//       lastT: number;
//       vx: number;
//       vy: number;
//       dx: number;
//       dy: number;
//       blurred: boolean;
//     };
//     let g: Gesture | null = null;
//     let leaving = false;
//     let spring: gsap.core.Tween | null = null;

//     const sourceOf = (target: EventTarget | null): Source | null => {
//       const el = target instanceof Element ? target : null;
//       if (!el) return null;
//       if (el.closest(".gsp-grab")) return "grab";
//       if (el.closest(".gsp-head")) return "head";
//       if (el.closest(".gsp-chips")) return "chips";
//       if (el.closest(".gsp-body")) return "body";
//       return null;
//     };

//     const onStart = (e: TouchEvent) => {
//       if (g || leaving || closingRef.current || e.touches.length !== 1) return;
//       const src = sourceOf(e.target);
//       if (!src) return;
//       const t = e.touches[0];
//       // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
//       const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
//       g = {
//         id: t.identifier,
//         src,
//         x0: t.clientX,
//         y0: t.clientY,
//         base: 0,
//         mode: "pending",
//         canDrag: !scrolled,
//         lastX: t.clientX,
//         lastY: t.clientY,
//         lastT: e.timeStamp,
//         vx: 0,
//         vy: 0,
//         dx: 0,
//         dy: 0,
//         blurred: false,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!g) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
//       if (!t) return;
//       const dxRaw = t.clientX - g.x0;
//       const dyRaw = t.clientY - g.y0;

//       if (g.mode === "pending") {
//         const adx = Math.abs(dxRaw);
//         const ady = Math.abs(dyRaw);
//         if (adx < DRAG_SLOP_PX && ady < DRAG_SLOP_PX) return;
//         if (g.canDrag && dyRaw > 0 && dyRaw > adx * 1.2) {
//           // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
//           spring?.kill();
//           spring = null;
//           // the keyboard starts leaving with the sheet, so no strip of page shows above it
//           if (document.activeElement === inputRef.current) inputRef.current?.blur();
//           g.base = Number(gsap.getProperty(card, "y")) || 0;
//           g.mode = "drag";
//           g.y0 = t.clientY;
//           g.lastY = t.clientY;
//           g.lastT = e.timeStamp;
//           g.vy = 0;
//           if (scrimRef.current) gsap.killTweensOf(scrimRef.current);
//         } else if (
//           g.src === "body" &&
//           adx > ady * 1.6 &&
//           g.x0 > SWIPE_EDGE_PX &&
//           g.x0 < window.innerWidth - SWIPE_EDGE_PX
//         ) {
//           gsap.killTweensOf(inner);
//           g.mode = "swipe";
//           g.x0 = t.clientX;
//           g.lastX = t.clientX;
//           g.lastT = e.timeStamp;
//           g.vx = 0;
//         } else {
//           g.mode = "scroll";
//         }
//       }

//       if (g.mode === "scroll") {
//         // the list is moving under the finger: the keyboard has had its turn
//         if (
//           g.src === "body" &&
//           !g.blurred &&
//           Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
//           document.activeElement === inputRef.current
//         ) {
//           g.blurred = true;
//           inputRef.current?.blur();
//         }
//         return;
//       }

//       if (g.mode === "swipe") {
//         if (e.cancelable) e.preventDefault();
//         const dx = t.clientX - g.x0;
//         const dtm = e.timeStamp - g.lastT;
//         if (dtm > 0) g.vx = 0.6 * ((t.clientX - g.lastX) / dtm) + 0.4 * g.vx;
//         g.lastX = t.clientX;
//         g.lastT = e.timeStamp;
//         g.dx = dx;
//         // the way there is open if there is a scope on that side; at the ends it gives much less
//         const hasNext = !!SCOPES[SCOPES.indexOf(scopeRef.current) + (dx < 0 ? 1 : -1)];
//         setX(dx * (hasNext ? 0.3 : 0.1));
//         setO(1 - Math.min(0.35, Math.abs(dx) / 500));
//         return;
//       }

//       // drag
//       if (e.cancelable) e.preventDefault();
//       const raw = g.base + (t.clientY - g.y0);
//       // pulling up meets friction instead of a wall
//       const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
//       const dtm = e.timeStamp - g.lastT;
//       if (dtm > 0) g.vy = 0.6 * ((t.clientY - g.lastY) / dtm) + 0.4 * g.vy;
//       g.lastY = t.clientY;
//       g.lastT = e.timeStamp;
//       g.dy = dy;
//       setY(dy);
//       if (scrimRef.current) {
//         gsap.set(scrimRef.current, { opacity: Math.max(0, 1 - Math.max(0, dy) / card.offsetHeight) });
//       }
//     };

//     const settleDrag = (cur: Gesture, cancelled: boolean, now: number) => {
//       const scrim = scrimRef.current;
//       const reduced = reducedMotion();
//       // a finger that stopped before it lifted has no velocity worth carrying
//       const v = now - cur.lastT > 80 ? 0 : cur.vy;
//       const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
//       const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

//       if (dismiss) {
//         leaving = true;
//         if (reduced) {
//           onClose(false);
//           return;
//         }
//         // it leaves at the speed it was thrown
//         const remaining = card.offsetHeight - Math.max(0, cur.dy);
//         const seconds = clamp(remaining / Math.max(v, 1.2), 160, 280) / 1000;
//         gsap.to(card, {
//           y: card.offsetHeight + 40,
//           duration: seconds,
//           ease: "power3.out",
//           overwrite: "auto",
//           onComplete: () => onClose(false),
//         });
//         if (scrim) gsap.to(scrim, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true });
//         return;
//       }

//       if (reduced) {
//         gsap.set(card, { clearProps: "transform" });
//         if (scrim) gsap.set(scrim, { clearProps: "opacity" });
//         return;
//       }
//       spring = springTween({
//         from: cur.dy,
//         to: 0,
//         velocity: v * 1000,
//         duration: SNAP_SPRING.duration,
//         bounce: SNAP_SPRING.bounce,
//         onUpdate: setY,
//         onComplete: () => {
//           gsap.set(card, { clearProps: "transform" });
//         },
//       });
//       if (scrim) {
//         gsap.to(scrim, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true, clearProps: "opacity" });
//       }
//     };

//     const settleSwipe = (cur: Gesture, now: number) => {
//       const dir: 1 | -1 = cur.dx < 0 ? 1 : -1;
//       const next = SCOPES[SCOPES.indexOf(scopeRef.current) + dir];
//       const v = now - cur.lastT > 80 ? 0 : cur.vx;
//       const commit =
//         !!next &&
//         (Math.abs(cur.dx) > SWIPE_COMMIT_PX || (Math.abs(v) > SWIPE_FLICK_PX_PER_MS && Math.abs(cur.dx) > 24));
//       if (commit && next) {
//         changeScopeRef.current(next, dir);
//         return;
//       }
//       if (reducedMotion()) {
//         gsap.set(inner, { clearProps: "transform,opacity" });
//         return;
//       }
//       gsap.to(inner, {
//         x: 0,
//         opacity: 1,
//         duration: 0.45,
//         ease: "power3.out",
//         overwrite: true,
//         clearProps: "transform,opacity",
//       });
//     };

//     const onEnd = (e: TouchEvent) => {
//       if (!g) return;
//       const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
//       if (!mine) return;
//       const cur = g;
//       g = null;
//       if (cur.mode === "drag") settleDrag(cur, e.type === "touchcancel", e.timeStamp);
//       else if (cur.mode === "swipe") settleSwipe(e.type === "touchcancel" ? { ...cur, dx: 0 } : cur, e.timeStamp);
//     };

//     card.addEventListener("touchstart", onStart, { passive: true });
//     card.addEventListener("touchmove", onMove, { passive: false });
//     card.addEventListener("touchend", onEnd, { passive: true });
//     card.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       card.removeEventListener("touchstart", onStart);
//       card.removeEventListener("touchmove", onMove);
//       card.removeEventListener("touchend", onEnd);
//       card.removeEventListener("touchcancel", onEnd);
//       spring?.kill();
//       gsap.killTweensOf(inner);
//     };
//   }, [isMobile, onClose]);

//   const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
//     if (closing && e.target === e.currentTarget) onExited();
//   };

//   // --- Copy ---------------------------------------------------------------
//   const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
//   const placeholder =
//     scope === "all"
//       ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
//       : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
//   const failedWhat = failedNow.map(labelOf).join(", ");
//   const retry = () => {
//     setRetrying(true);
//     setRetryNonce((n) => n + 1);
//   };
//   const resultCountText = t("dashboard.search.resultCount", {
//     defaultValue: "{{count}} results",
//     count: rows.filter((r) => r.kind === "record").length,
//   });

//   // screen readers hear the scope and the count once the list has caught up with the typing
//   const srStatus = [
//     scope !== "all" ? scopeLabel(scope) : "",
//     mode === "results" && settled
//       ? showErrorState || showErrorNote
//         ? t("dashboard.search.failedSome", {
//             defaultValue: "Couldn't load {{what}}",
//             what: failedWhat,
//             interpolation: { escapeValue: false },
//           })
//         : resultCountText
//       : "",
//   ]
//     .filter(Boolean)
//     .join(": ");

//   const footStatus = queued
//     ? t("dashboard.search.opening", "Opening the top match...")
//     : pending
//       ? t("dashboard.search.searching", "Searching...")
//       : settled && failedNow.length === 0
//         ? resultCountText
//         : "";

//   // --- Render -------------------------------------------------------------
//   const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

//   return createPortal(
//     <div
//       ref={rootRef}
//       className="gsp-root"
//       data-closing={closing ? "true" : "false"}
//       data-motion={motion ? "gsap" : "css"}
//       data-mode={mode}
//     >
//       <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

//       <div
//         ref={cardRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label={t("dashboard.search.dialogLabel", "Search")}
//         onKeyDown={onCardKeyDown}
//         onKeyUp={onCardKeyUp}
//         onAnimationEnd={onCardAnimationEnd}
//         className="gsp-card border border-border bg-popover text-popover-foreground"
//       >
//         {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

//         {/* input */}
//         <div className="gsp-head border-b border-border">
//           <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
//           <input
//             ref={inputRef}
//             type="text"
//             role="combobox"
//             aria-expanded={hasRows}
//             aria-controls={listId}
//             aria-autocomplete="list"
//             aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
//             aria-label={t("dashboard.search.dialogLabel", "Search")}
//             autoComplete="off"
//             autoCapitalize="off"
//             autoCorrect="off"
//             spellCheck={false}
//             enterKeyHint="go"
//             value={query}
//             onChange={onInputChange}
//             onKeyDown={onInputKeyDown}
//             onFocus={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "true";
//             }}
//             onBlur={() => {
//               if (rootRef.current) rootRef.current.dataset.focus = "false";
//             }}
//             placeholder={placeholder}
//             className="gsp-input caret-primary placeholder:text-muted-foreground"
//           />
//           {query && (
//             <button
//               type="button"
//               onMouseDown={keepInputFocus}
//               onClick={() => {
//                 dequeue();
//                 setQuery("");
//                 setActiveIndex(0);
//                 inputRef.current?.focus({ preventScroll: true });
//               }}
//               aria-label={t("dashboard.search.clear", "Clear search")}
//               className="gsp-iconbtn text-muted-foreground"
//             >
//               <X className="h-4 w-4" aria-hidden="true" />
//             </button>
//           )}
//           <button
//             type="button"
//             onClick={() => onClose(true)}
//             aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
//             className="gsp-esc text-muted-foreground"
//           >
//             {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
//           </button>
//           <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
//         </div>

//         {/* scope */}
//         <div ref={chipsRef} className="gsp-chips">
//           <div
//             ref={chipsInnerRef}
//             className="gsp-chips__inner"
//             role="radiogroup"
//             aria-label={t("dashboard.search.scope", "Search in")}
//           >
//             {SCOPES.map((s) => {
//               const count = chipCounts?.[s];
//               return (
//                 <button
//                   key={s}
//                   ref={(el) => {
//                     chipRefs.current[s] = el;
//                   }}
//                   type="button"
//                   role="radio"
//                   aria-checked={scope === s}
//                   tabIndex={-1}
//                   data-empty={count && count.n === 0 ? "true" : undefined}
//                   onMouseDown={keepInputFocus}
//                   onClick={() => changeScope(s)}
//                   className="gsp-chip text-muted-foreground"
//                 >
//                   {scopeLabel(s)}
//                   {count && <span className="gsp-chip__n">{count.text}</span>}
//                 </button>
//               );
//             })}
//             {/* the highlight: the same chips in the active colours, clipped to a window over the chosen one */}
//             <div ref={litRef} className="gsp-chips__lit" aria-hidden="true">
//               {SCOPES.map((s) => {
//                 const count = chipCounts?.[s];
//                 return (
//                   <span key={s} className="gsp-chip gsp-chip--lit bg-popover text-primary">
//                     {scopeLabel(s)}
//                     {count && <span className="gsp-chip__n">{count.text}</span>}
//                   </span>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* body */}
//         <div ref={bodyRef} data-lenis-prevent className="gsp-body">
//           <div ref={bodyInnerRef} className="gsp-body__inner">
//             {hasRows && (
//               <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
//                 <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
//                   <div className="gsp-lantern__ember text-primary" />
//                   <div className="gsp-lantern__pebble" />
//                   <div className="gsp-lantern__bar text-primary" />
//                 </div>

//                 {sections.map((section) => (
//                   <div
//                     key={section.id}
//                     role="group"
//                     aria-labelledby={`${uid}-g-${section.id}`}
//                     className="gsp-group"
//                     data-kind={section.kind}
//                     data-stale={section.kind === "records" && stale ? "true" : undefined}
//                   >
//                     <div className="gsp-headline bg-popover text-muted-foreground">
//                       <span id={`${uid}-g-${section.id}`}>{section.label}</span>
//                       {section.count != null && (
//                         <span className="gsp-headline__count">
//                           {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
//                         </span>
//                       )}
//                       {section.kind === "recent" && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => {
//                             clearRecent();
//                             setRecent([]);
//                           }}
//                           className="gsp-more text-muted-foreground"
//                         >
//                           {t("dashboard.search.clearRecent", "Clear")}
//                         </button>
//                       )}
//                       {section.more && scope === "all" && section.category && (
//                         <button
//                           type="button"
//                           tabIndex={-1}
//                           onMouseDown={keepInputFocus}
//                           onClick={() => changeScope(section.category as CategoryKey)}
//                           className="gsp-more text-primary"
//                         >
//                           {t("dashboard.search.seeAll", "See all")}
//                           <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
//                         </button>
//                       )}
//                     </div>

//                     {section.rows.map((row) => {
//                       const index = indexByKey.get(row.key) ?? -1;
//                       const isActive = index === active;
//                       const tone = TONES[row.tone];
//                       const Icon = row.icon;
//                       // records are highlighted by the query they were fetched for, sections by what is typed
//                       const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
//                       return (
//                         <Link
//                           key={row.key}
//                           id={optionId(row.key)}
//                           to={row.route}
//                           role="option"
//                           aria-selected={isActive}
//                           tabIndex={-1}
//                           draggable={false}
//                           data-active={isActive}
//                           className="gsp-row"
//                           onMouseDown={keepInputFocus /* keep focus in the input */}
//                           onPointerMove={(e) => onRowPointerMove(e, index)}
//                           onPointerDown={pressRow}
//                           onPointerUp={releaseRow}
//                           onPointerCancel={releaseRow}
//                           onPointerLeave={releaseRow}
//                           onClick={(e) => onRowClick(e, row)}
//                         >
//                           {/* the row's own box is moved by the entrance; the press scales this one */}
//                           <span className="gsp-row__in">
//                             <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
//                               <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
//                             </span>
//                             <span className="gsp-row__text">
//                               <span className="gsp-row__title">
//                                 <HighlightedText text={row.title} query={highlight} />
//                               </span>
//                               {row.meta.length > 0 && (
//                                 <span className="gsp-row__meta text-muted-foreground">
//                                   {row.meta.map((part, i) => (
//                                     <span key={`${i}-${part}`}>{part}</span>
//                                   ))}
//                                 </span>
//                               )}
//                             </span>
//                             {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
//                             <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
//                           </span>
//                         </Link>
//                       );
//                     })}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {mode === "hint" && (
//               <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
//                 {t("dashboard.search.minChars", {
//                   defaultValue: "Keep typing ({{min}}+ characters)...",
//                   min: MIN_QUERY_LENGTH,
//                 })}
//               </p>
//             )}

//             {showSkeleton && (
//               <div aria-hidden="true">
//                 {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
//                   <div key={i} className="gsp-skel">
//                     <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
//                     <div className="flex-1 space-y-2">
//                       <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
//                       <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {showNoMatchNote && (
//               <p className="gsp-note text-muted-foreground">
//                 {t("dashboard.search.noRecords", {
//                   defaultValue: "No records match “{{q}}”",
//                   q,
//                   interpolation: { escapeValue: false },
//                 })}
//               </p>
//             )}

//             {showErrorNote && (
//               <div className="gsp-note text-muted-foreground">
//                 <span>
//                   {t("dashboard.search.failedSome", {
//                     defaultValue: "Couldn't load {{what}}",
//                     what: failedWhat,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </span>
//                 <button
//                   type="button"
//                   onMouseDown={keepInputFocus}
//                   onClick={retry}
//                   className="gsp-more text-primary"
//                 >
//                   <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {showEmpty && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
//                   <SearchX className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">
//                   {t("dashboard.search.noResults", {
//                     defaultValue: "No results for “{{q}}”",
//                     q,
//                     interpolation: { escapeValue: false },
//                   })}
//                 </p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {scope === "all"
//                     ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
//                     : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
//                 </p>
//                 {scope !== "all" && (
//                   <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
//                     {t("dashboard.search.searchEverywhere", "Search everywhere")}
//                   </button>
//                 )}
//               </div>
//             )}

//             {showErrorState && (
//               <div className="gsp-state">
//                 <span className="gsp-state__icon bg-destructive/10 text-destructive">
//                   <CloudOff className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
//                 <p className="gsp-state__hint text-muted-foreground">
//                   {t("dashboard.search.failedHint", "Check your connection, then try again.")}
//                 </p>
//                 <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
//                   <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
//                   {t("dashboard.search.retry", "Retry")}
//                 </button>
//               </div>
//             )}

//             {mode === "browse" && !hasRows && (
//               <p className="px-3 py-8 text-center text-sm text-muted-foreground">
//                 {t("dashboard.search.idle", "Search families, donors, events and donations.")}
//               </p>
//             )}

//             <div className="sr-only" role="status" aria-live="polite">
//               {srStatus}
//             </div>
//           </div>
//         </div>

//         {/* key hints (desktop): the keycaps light up as you press them */}
//         {!isMobile && (
//           <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
//             <span className="gsp-hint">
//               <span className="gsp-kbds">
//                 <Kbd k="up">↑</Kbd>
//                 <Kbd k="down">↓</Kbd>
//               </span>
//               {t("dashboard.search.hintNavigate", "Navigate")}
//             </span>
//             <span className="gsp-hint">
//               <Kbd k="enter">
//                 <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//               </Kbd>
//               {t("dashboard.search.hintOpen", "Open")}
//             </span>
//             {rows.some((r) => r.remember) && (
//               <span className="gsp-hint">
//                 <span className="gsp-kbds">
//                   <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//                   <Kbd k="enter">
//                     <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
//                   </Kbd>
//                 </span>
//                 {t("dashboard.search.hintNewTab", "New tab")}
//               </span>
//             )}
//             <span className="gsp-hint">
//               <Kbd k="tab">Tab</Kbd>
//               {t("dashboard.search.hintScope", "Scope")}
//             </span>
//             <span className="gsp-foot__status" aria-hidden="true">
//               {footStatus}
//             </span>
//           </div>
//         )}
//       </div>
//     </div>,
//     document.body,
//   );
// }

// // ---------------------------------------------------------------------------
// // Pull down to search (phones)
// //
// // At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// // search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// // direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// // is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// // its way. Past the arm point the pill gives less and less (friction, not a wall). Listeners are passive,
// // so the page scrolls exactly as before. The browser's own pull-to-refresh would race the same gesture,
// // so it is switched off (overscroll-behavior) while this is active. Opt a region out with
// // data-no-pull-search.
// //
// // What is drawn: with the liquid renderer (liquid-pull.ts) a drop forms at the top edge and the DOM pill
// // only carries the text and icon, which appear once the drop has become the field. Without it (reduced
// // motion, no WebGL, still loading, context lost) the pill itself comes down: a ring fills around the lens,
// // the lens lights where it arms, and "Pull to search" becomes "Release to search".
// // ---------------------------------------------------------------------------

// /** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
// function pullAllowed(target: EventTarget | null): boolean {
//   const el = target instanceof Element ? target : null;
//   if (!el) return false;
//   // fields, the mobile drawer (aside), dialogs, and anything that opted out
//   if (
//     el.closest(
//       'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
//     )
//   ) {
//     return false;
//   }
//   if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
//   const root = document.scrollingElement ?? document.documentElement;
//   if (root.scrollTop > 0 || window.scrollY > 0) return false;
//   const main = document.querySelector("main");
//   if (main && main.scrollTop > 0) return false;
//   for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
//     if (n.scrollTop > 0) return false;
//   }
//   return true;
// }

// /** the pill's resting box, from layout (it ignores the transform the pill is moved with) */
// function slotOf(pill: HTMLElement): Box {
//   const cs = getComputedStyle(pill);
//   return {
//     top: parseFloat(cs.top) || 0,
//     left: parseFloat(cs.left) || 0,
//     width: pill.offsetWidth,
//     height: pill.offsetHeight,
//   };
// }

// function usePullToSearch(
//   enabled: boolean,
//   pillRef: RefObject<HTMLDivElement | null>,
//   scrimRef: RefObject<HTMLDivElement | null>,
//   progressRef: RefObject<SVGCircleElement | null>,
//   liquidRef: RefObject<LiquidPull | null>,
//   onCommit: (from: Box, slot: Box) => void,
// ) {
//   const commitRef = useRef(onCommit);
//   commitRef.current = onCommit;

//   useEffect(() => {
//     const pill = pillRef.current;
//     const scrim = scrimRef.current;
//     const ring = progressRef.current;
//     if (!enabled || !pill || !scrim) return;

//     const html = document.documentElement;
//     const prevHtml = html.style.overscrollBehaviorY;
//     const prevBody = document.body.style.overscrollBehaviorY;
//     html.style.overscrollBehaviorY = "contain";
//     document.body.style.overscrollBehaviorY = "contain";

//     let track: {
//       id: number;
//       x0: number;
//       y0: number;
//       engaged: boolean;
//       armed: boolean;
//       travel: number;
//       /** last finger sample, for velocity (smoothed) */
//       y: number;
//       t: number;
//       v: number;
//       /** how far the pill has been pulled (after resistance) */
//       offset: number;
//       /** the drop, when WebGL is drawing it */
//       liquid: LiquidPull | null;
//     } | null = null;
//     let lastTravel = 0;
//     let settleTimer = 0;

//     // Fallback (no liquid): the pill slides in from above the screen and is in its slot once the pull has
//     // gone `travel`; beyond that it keeps going a little (`over`). Written straight onto the elements:
//     // no state, no re-render per touchmove.
//     const paint = (offset: number, travel: number) => {
//       const p = Math.min(1, offset / travel);
//       const over = Math.max(0, offset - travel);
//       pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
//       pill.style.opacity = String(Math.min(1, p * 1.8));
//       scrim.style.opacity = String(p);
//       if (ring) ring.style.strokeDashoffset = String(1 - p);
//     };

//     const hide = (instant: boolean) => {
//       window.clearTimeout(settleTimer);
//       const ms = instant || reducedMotion() ? 0 : 220;
//       const done = () => {
//         pill.style.visibility = "hidden";
//         scrim.style.visibility = "hidden";
//         pill.style.transition = "";
//         scrim.style.transition = "";
//         pill.dataset.armed = "false";
//         delete pill.dataset.liquid;
//         if (ring) ring.style.strokeDashoffset = "1";
//       };
//       pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
//       scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
//       pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
//       pill.style.opacity = "0";
//       scrim.style.opacity = "0";
//       if (ms) settleTimer = window.setTimeout(done, ms + 30);
//       else done();
//     };

//     const onStart = (e: TouchEvent) => {
//       if (track && e.touches.length > 1) {
//         // a second finger ends the pull
//         const wasEngaged = track.engaged;
//         track.liquid?.cancel();
//         track = null;
//         if (wasEngaged) hide(false);
//         return;
//       }
//       if (e.touches.length !== 1 || !pullAllowed(e.target)) return;
//       const t = e.touches[0];
//       lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
//       track = {
//         id: t.identifier,
//         x0: t.clientX,
//         y0: t.clientY,
//         engaged: false,
//         armed: false,
//         travel: lastTravel,
//         y: t.clientY,
//         t: e.timeStamp,
//         v: 0,
//         offset: 0,
//         liquid: null,
//       };
//     };

//     const onMove = (e: TouchEvent) => {
//       if (!track) return;
//       if (e.touches.length > 1) return;
//       const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
//       if (!t) return;
//       const dx = t.clientX - track.x0;
//       const dy = t.clientY - track.y0;

//       if (!track.engaged) {
//         // upward or sideways is a scroll or a swipe, not a pull: leave it alone
//         if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
//           track = null;
//           return;
//         }
//         if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
//         track.engaged = true;
//         track.y = t.clientY;
//         track.t = e.timeStamp;
//         window.clearTimeout(settleTimer);

//         const slot = slotOf(pill);
//         track.travel = slot.top + slot.height + 8;
//         lastTravel = track.travel;
//         const liquid = liquidRef.current;
//         track.liquid = liquid && !reducedMotion() && liquid.begin(slot, window.innerWidth) ? liquid : null;

//         pill.style.visibility = "visible";
//         scrim.style.visibility = "visible";
//         pill.style.transition = "none";
//         scrim.style.transition = "none";
//         if (track.liquid) {
//           // the drop is the surface; the pill only carries its text and icon
//           pill.dataset.liquid = "true";
//           pill.style.opacity = "1";
//           pill.style.transform = "translate3d(0, 0, 0)";
//         } else {
//           delete pill.dataset.liquid;
//         }
//       }

//       // finger velocity, smoothed: a quick flick should not need the whole distance
//       const dtv = e.timeStamp - track.t;
//       if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
//       track.y = t.clientY;
//       track.t = e.timeStamp;

//       // resistance: the pill gives less than the finger does, and less again past its slot
//       const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
//       const offset = Math.min(
//         raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
//         track.travel + PULL_OVERSHOOT_MAX_PX,
//       );
//       track.offset = offset;

//       // a little hysteresis, so hovering on the line does not flicker the hint
//       const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
//       if (armed !== track.armed) {
//         track.armed = armed;
//         pill.dataset.armed = armed ? "true" : "false";
//         if (armed) haptic("arm"); // a tick where the platform has one (Android)
//       }

//       if (track.liquid) {
//         scrim.style.opacity = String(Math.min(1, offset / track.travel));
//         track.liquid.pull(offset, track.travel, t.clientX, armed);
//       } else {
//         paint(offset, track.travel);
//       }
//     };

//     const onEnd = (e: TouchEvent) => {
//       const cur = track;
//       track = null;
//       if (!cur || !cur.engaged) return;
//       // a finger that paused before it lifted has no velocity worth acting on
//       const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
//       const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
//       if (e.type === "touchend" && (cur.armed || flick)) {
//         // the sheet grows out of the drop as it is right now (or out of the pill, in its slot)
//         const slot = slotOf(pill);
//         let from: Box;
//         if (cur.liquid) {
//           from = cur.liquid.box();
//           cur.liquid.commit();
//         } else {
//           pill.style.transition = "none";
//           pill.style.transform = "translate3d(0, 0, 0)";
//           from = slot;
//         }
//         hide(true);
//         haptic("commit");
//         commitRef.current(from, slot);
//         return;
//       }
//       cur.liquid?.cancel();
//       hide(false);
//     };

//     document.addEventListener("touchstart", onStart, { passive: true, capture: true });
//     document.addEventListener("touchmove", onMove, { passive: true });
//     document.addEventListener("touchend", onEnd, { passive: true });
//     document.addEventListener("touchcancel", onEnd, { passive: true });
//     return () => {
//       document.removeEventListener("touchstart", onStart, { capture: true });
//       document.removeEventListener("touchmove", onMove);
//       document.removeEventListener("touchend", onEnd);
//       document.removeEventListener("touchcancel", onEnd);
//       window.clearTimeout(settleTimer);
//       html.style.overscrollBehaviorY = prevHtml;
//       document.body.style.overscrollBehaviorY = prevBody;
//     };
//   }, [enabled, pillRef, scrimRef, progressRef, liquidRef]);
// }

// // ---------------------------------------------------------------------------
// // Header trigger
// // ---------------------------------------------------------------------------
// interface GlobalSearchBarProps {
//   className?: string;
// }

// interface Session {
//   /** a new id remounts the palette, so a reopen never inherits the last session's text */
//   id: number;
//   closing: boolean;
//   via: Via;
//   /** set when the sheet grows out of a pill: the box it started from */
//   from: Box | null;
//   /** after a pull: the pill's resting slot, which the sheet folds back into */
//   slot: Box | null;
// }

// let sessionCounter = 0;
// const newSession = (via: Via = "key", from: Box | null = null, slot: Box | null = null): Session => ({
//   id: ++sessionCounter,
//   closing: false,
//   via,
//   from,
//   slot,
// });

// const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
//   const { t } = useTranslation();
//   const [session, setSession] = useState<Session | null>(null);
//   const sessionRef = useRef<Session | null>(null);
//   sessionRef.current = session;
//   const triggerRef = useRef<HTMLButtonElement>(null);
//   const wasLive = useRef(false);
//   const isMobile = useMediaQuery(MOBILE_QUERY);
//   const pillRef = useRef<HTMLDivElement>(null);
//   const pullScrimRef = useRef<HTMLDivElement>(null);
//   const progressRef = useRef<SVGCircleElement>(null);
//   const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
//   const probeSurfaceRef = useRef<HTMLSpanElement>(null);
//   const probeAccentRef = useRef<HTMLSpanElement>(null);
//   const probeForegroundRef = useRef<HTMLSpanElement>(null);
//   const liquidRef = useRef<LiquidPull | null>(null);
//   /** on screen and answering. False while it fades out, so focus can go back at once */
//   const live = session !== null && !session.closing;

//   /** keyboard and "/": no box to grow out of */
//   const openPalette = useCallback(() => {
//     liquidRef.current?.stop();
//     setSession((s) => (s && !s.closing ? s : newSession()));
//   }, []);
//   /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
//   const openFromTrigger = useCallback(() => {
//     liquidRef.current?.stop();
//     const from = isMobile ? rectOf(triggerRef.current) : null;
//     setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
//   }, [isMobile]);
//   const closePalette = useCallback(
//     (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
//     [],
//   );
//   const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

//   /** where the sheet folds back to: the header pill as it is now, or the slot the pulled drop settled in */
//   const getOrigin = useCallback((): Box | null => {
//     const s = sessionRef.current;
//     if (!s) return null;
//     return s.via === "trigger" ? rectOf(triggerRef.current) : s.slot;
//   }, []);

//   // The liquid renderer: created once, on idle, on touch-sized screens that allow motion. It is Three.js,
//   // so it is a dynamic import (a separate chunk, never on the way to first paint). If anything about it
//   // fails, the pull simply uses the DOM pill. It lives for as long as this component does.
//   useEffect(() => {
//     if (!isMobile || reducedMotion()) return;
//     const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
//     if (nav.connection?.saveData) return;
//     const canvas = liquidCanvasRef.current;
//     if (!canvas) return;
//     let cancelled = false;
//     let created: LiquidPull | null = null;

//     const boot = () => {
//       import("./liquid_pull")
//         .then(({ createLiquidPull }) =>
//           createLiquidPull({
//             canvas,
//             probes: {
//               surface: probeSurfaceRef.current,
//               accent: probeAccentRef.current,
//               foreground: probeForegroundRef.current,
//             },
//             // the pill's text and icon ride with the drop
//             onPillOffset: (dy) => {
//               const pill = pillRef.current;
//               if (pill && pill.dataset.liquid === "true") pill.style.transform = `translate3d(0, ${dy}px, 0)`;
//             },
//             onLost: () => {
//               liquidRef.current = null;
//             },
//             onRestored: () => {
//               liquidRef.current = created;
//             },
//           }),
//         )
//         .then((lp) => {
//           if (cancelled) {
//             lp?.dispose();
//             return;
//           }
//           created = lp;
//           liquidRef.current = lp;
//         })
//         .catch(() => {
//           /* the DOM pill is the fallback */
//         });
//     };

//     let handle = 0;
//     const hasIdle = typeof window.requestIdleCallback === "function";
//     if (hasIdle) handle = window.requestIdleCallback(boot, { timeout: 2500 });
//     else handle = window.setTimeout(boot, 800);
//     return () => {
//       cancelled = true;
//       if (hasIdle) window.cancelIdleCallback(handle);
//       else window.clearTimeout(handle);
//       created?.dispose();
//       liquidRef.current = null;
//     };
//   }, [isMobile]);

//   useEffect(() => {
//     function handleShortcut(e: KeyboardEvent) {
//       // Cmd/Ctrl+K toggles the palette from anywhere
//       if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
//         return;
//       }
//       // "/" opens it, unless you are typing somewhere or another dialog is up
//       if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
//         if (isEditableTarget(e.target)) return;
//         if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
//         e.preventDefault();
//         openPalette();
//       }
//     }
//     document.addEventListener("keydown", handleShortcut);
//     return () => document.removeEventListener("keydown", handleShortcut);
//   }, [openPalette]);

//   // give focus back to the trigger the moment the palette starts to leave, not once it has left
//   useEffect(() => {
//     if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
//     wasLive.current = live;
//   }, [live]);

//   // Pull down at the very top of a page (phones): see usePullToSearch. flushSync because iOS only raises
//   // the keyboard for a focus() made inside the gesture's own event, and the palette focuses its field
//   // as it mounts.
//   const pullEnabled = isMobile && session === null;
//   const commitPull = useCallback(
//     (from: Box, slot: Box) => flushSync(() => setSession(newSession("pull", from, slot))),
//     [],
//   );
//   usePullToSearch(pullEnabled, pillRef, pullScrimRef, progressRef, liquidRef, commitPull);

//   return (
//     <>
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={openFromTrigger}
//         aria-haspopup="dialog"
//         aria-expanded={live}
//         aria-keyshortcuts="Control+K Meta+K /"
//         aria-label={t("dashboard.search.open", "Search")}
//         className={cn(
//           "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
//           className,
//         )}
//       >
//         <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
//         <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
//           <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
//           <span className="hidden md:inline">
//             {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
//           </span>
//         </span>
//         <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
//           <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
//           <Kbd>K</Kbd>
//         </span>
//       </button>

//       {session && (
//         <SearchPalette
//           key={session.id}
//           closing={session.closing}
//           via={session.via}
//           from={session.from}
//           getOrigin={getOrigin}
//           onClose={closePalette}
//           onExited={finishClose}
//         />
//       )}

//       {/* the pull layer stays mounted on phones (hidden): the renderer and its canvas live as long as the
//           bar does, instead of being rebuilt every time the palette closes. Order matters: the scrim, then
//           the drop, then the pill's text, all under the palette (z-index 100). */}
//       {isMobile &&
//         createPortal(
//           <>
//             <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
//             <canvas ref={liquidCanvasRef} className="gsp-pull-liquid" aria-hidden="true" />
//             <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
//               <span className="gsp-pull-pill__icon">
//                 <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
//                   <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
//                 </svg>
//                 <Search className="h-5 w-5" />
//                 <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
//               </span>
//               <span className="gsp-pull-pill__label">
//                 <span className="gsp-pull-pill__hint" data-for="pull">
//                   {t("dashboard.search.pullHint", "Pull to search")}
//                 </span>
//                 <span className="gsp-pull-pill__hint text-foreground" data-for="release">
//                   {t("dashboard.search.releaseHint", "Release to search")}
//                 </span>
//               </span>
//               <span className="gsp-pull-pill__ring text-primary" />
//             </div>
//             {/* the theme's own colours, read by the renderer when a pull starts */}
//             <span ref={probeSurfaceRef} className="gsp-probe bg-popover" aria-hidden="true" />
//             <span ref={probeAccentRef} className="gsp-probe text-primary" aria-hidden="true" />
//             <span ref={probeForegroundRef} className="gsp-probe text-foreground" aria-hidden="true" />
//           </>,
//           document.body,
//         )}
//     </>
//   );
// };

// export default GlobalSearchBar;

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  AnimationEvent as ReactAnimationEvent,
  ChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import {
  Calendar,
  ChevronRight,
  CloudOff,
  CornerDownLeft,
  FileText,
  Gift,
  HandHeart,
  LayoutDashboard,
  RefreshCw,
  Search,
  SearchX,
  Settings,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { familyApi, donorApi, eventApi, donationApi } from "@/services/api.service";
import type { Family, Donor, Event, Donation } from "@/types/api";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { CLIP_OPEN, clamp, clipFromBox, haptic, rectOf, reducedMotion, springTween, type Box } from "./search-motion";
import type { LiquidPull } from "./liquid_pull";
import "./global-search.css";

/* ════════════════════════════════════════════════════════════════════════════
   Global search = a trigger pill in the header + a command palette.

   · The pill looks and sizes exactly like before; it just opens the palette.
   · Ctrl/⌘+K toggles it from anywhere. "/" opens it when you are not typing in a field.
   · The selection is the rail's lantern: one pebble that glides between rows on the compositor
     (arrow keys < 90ms, snaps while a key is held). A new list never makes it travel.
   · Scope chips: All / Families / Donors / Events / Donations. Tab and Shift+Tab cycle them,
     Backspace on an empty field leaves a scope. A scoped search asks ONE endpoint for more rows
     instead of four endpoints for a few. The highlight is one clip-path window that glides between
     chips, so the colour change is exact at every frame.
   · Section names are matched locally: "don" offers Donors and Donations at once, with no network.
     Enter on a record while results are still in flight queues itself and opens the top match the
     moment it lands.
   · Rows are real links: Ctrl/⌘+Enter, Ctrl/⌘-click and middle-click open a new tab.
   · One surface, two shapes. ≥768px: a centred card that fades in and out in ~100ms. Below: a sheet.
   · Rendered in a portal: the header's intro animation puts a transform on its wrappers, which would
     otherwise pin a `fixed` overlay inside the header.

   Phones: the sheet is one object that lives in the search pill
   · Pull down at the very top of any page. A drop of the sheet's surface forms at the top edge and
     follows the finger on a loose spring, stretching on a thinning thread (liquid-pull.ts, Three.js,
     loaded on idle). At the arm point the thread snaps, the drop springs up into the slot and widens
     into the field: "Release to search". A quick flick opens it early.
   · Tapping the header pill (the frequent path) scales the sheet up from that pill and back: transform and
     opacity only, so it never leaves the compositor. Only the pull uses the clip-path morph, because that
     is the one-off moment and the one animation here that cannot stay off the main thread.
   · Closing runs it backwards: the sheet folds into the pill it came from.
   · The sheet drags from anywhere: grabber, input row, chips, or the results at the top. A flick throws
     it away at the speed of the finger; a short pull settles back on a spring that carries the finger's
     velocity. Swiping the results sideways changes the scope. Scrolling them, or dragging the sheet, puts
     the keyboard away. The sheet keeps one size while it is open: the keyboard only insets the scroller.
   · GSAP drives all of it on phones (core only, numeric properties only). Reduced motion, or no
     WebGL, falls back to plain fades and the DOM pill: nothing is ever missing, only still.
   ════════════════════════════════════════════════════════════════════════════ */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type CategoryKey = "families" | "donors" | "events" | "donations";
type Scope = "all" | CategoryKey;
type Tone = "primary" | "success" | "info" | "warning" | "neutral";
/** how the palette was opened: pulled down, tapped on the header pill, or from the keyboard */
type Via = "pull" | "trigger" | "key";

interface NormalizedResult {
  id: string;
  category: CategoryKey;
  title: string;
  /** "a · b": split into meta parts when drawn */
  subtitle: string;
  /** right-aligned figure (money) */
  trailing?: string;
  route: string;
}

type CategorizedResults = Record<CategoryKey, NormalizedResult[]>;

interface SearchState {
  /** lower-cased query these results belong to ("" = nothing yet) */
  q: string;
  scope: Scope;
  results: CategorizedResults;
  /** endpoints that rejected: shown as a notice, and never cached */
  failed: CategoryKey[];
}

/** One selectable line in the palette. */
interface PaletteRow {
  key: string;
  /** go = a section matched locally, recent = stored in this tab, record = from the API */
  kind: "go" | "recent" | "record";
  tone: Tone;
  icon: LucideIcon;
  title: string;
  meta: string[];
  trailing?: string;
  route: string;
  /** set on rows that represent a record, so opening them lands in "Recent" */
  remember?: NormalizedResult;
}

interface PaletteSection {
  id: string;
  kind: "recent" | "go" | "records";
  label: string;
  rows: PaletteRow[];
  category?: CategoryKey;
  count?: number;
  /** the endpoint returned a full page, so there is probably more behind "See all" */
  more?: boolean;
}

// ---------------------------------------------------------------------------
// Tunables: the knobs that control how much load this puts on the API
// ---------------------------------------------------------------------------
const DEBOUNCE_MS = 250;
const MIN_QUERY_LENGTH = 2;
const RESULTS_PER_CATEGORY = 5;
/** a scope hits one endpoint, so it can afford a longer page */
const SCOPED_LIMIT = 12;
const CACHE_TTL_MS = 60_000;
const CACHE_MAX_ENTRIES = 50;
const RECENT_MAX = 5;
/** sessionStorage, not localStorage: these are beneficiary/donor names, so they die with the tab. */
const RECENT_KEY = "amana-search-recent";

// ---------------------------------------------------------------------------
// Tunables: motion and layout
// ---------------------------------------------------------------------------
const MOBILE_QUERY = "(max-width: 767px)";
/** lantern glide: arrows stay near-imperceptible, the mouse gets a touch more */
const GLIDE_KEY_MIN_MS = 60;
const GLIDE_KEY_MAX_MS = 90;
const GLIDE_POINTER_MIN_MS = 100;
const GLIDE_POINTER_MAX_MS = 150;
/** the sheet growing out of its pill and folding back into it (expo.out: most of the move happens in the
 *  first quarter, so it is usable at once and the tail is just settling) */
const MORPH_OPEN_S = 0.55;
const MORPH_CLOSE_S = 0.4;
const SLIDE_OPEN_S = 0.55;
const SLIDE_CLOSE_S = 0.35;
/** the tap path: scale + opacity out of (and back into) the header pill. No clip-path, nothing but the compositor */
const POP_OPEN_S = 0.6;
const POP_CLOSE_S = 0.3;
/** the scope highlight, and the results sliding in the direction of the scope change */
const SCOPE_GLIDE_S = 0.55;
const SCOPE_GLIDE_DESKTOP_S = 0.3;
/** how many rows animate in on open / when the first results land: it never delays a tap */
const WAVE_MAX_ROWS = 7;
/** sheet drag: dismiss past a quarter of its height (capped), or on a real flick that has moved a little.
 *  0.11 px/ms is a toast's threshold; a sheet that holds a text field gets the drawer one, 0.4 (as in Vaul). */
const DRAG_DISMISS_MAX_PX = 140;
const DRAG_FLICK_PX_PER_MS = 0.4;
const DRAG_FLICK_MIN_PX = 24;
const DRAG_RUBBER_MAX_PX = 14;
/** finger travel before the sheet decides whether this is a drag, a swipe or a scroll */
const DRAG_SLOP_PX = 6;
/** a cancelled drag settles on a spring (Apple's duration/bounce) that starts with the finger's velocity */
const SNAP_SPRING = { duration: 0.4, bounce: 0.25 };
/** swiping the results sideways changes the scope: far enough, or a flick that has moved a little */
const SWIPE_COMMIT_PX = 64;
const SWIPE_FLICK_PX_PER_MS = 0.45;
/** a swipe that starts this close to a screen edge belongs to the browser's back gesture */
const SWIPE_EDGE_PX = 20;
/** a vertical swipe over the results this far takes the keyboard away */
const KEYBOARD_DISMISS_PX = 10;
/** longer than every exit, so a missing end event never strands the palette */
const EXIT_FALLBACK_MS = 320;
const EXIT_FALLBACK_GSAP_MS = 1100;
/** sticky group header height: what a row scrolled into view must clear */
const HEADER_CLEARANCE = 34;
/** pull down to search: finger travel before it counts as a pull, and how much of the rest the pill follows */
const PULL_SLOP_PX = 10;
const PULL_RESIST = 0.6;
/** past the arm point the pill gives a quarter as much, up to this far: friction, not a wall */
const PULL_OVERSHOOT = 0.25;
const PULL_OVERSHOOT_MAX_PX = 28;
/** a fast pull opens early, once this much of the way there (0.6 px/ms is a decisive downward flick) */
const PULL_FLICK_PX_PER_MS = 0.6;
const PULL_FLICK_MIN_FRAC = 0.4;
/** --sh2-ease-drawer, for the DOM pill's fallback transitions (inline styles cannot read the token) */
const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// Adjust to match your actual router paths
const ROUTE_BUILDERS: Record<CategoryKey, (id: string) => string> = {
  families: (id) => `/dashboard/families/${id}`,
  donors: (id) => `/dashboard/donors/${id}`,
  events: (id) => `/dashboard/events/${id}`,
  donations: (id) => `/dashboard/donations/${id}`,
};

const CATEGORY_ORDER: CategoryKey[] = ["families", "donors", "events", "donations"];
const SCOPES: Scope[] = ["all", ...CATEGORY_ORDER];

const EMPTY_RESULTS: CategorizedResults = {
  families: [],
  donors: [],
  events: [],
  donations: [],
};
const EMPTY_SEARCH: SearchState = { q: "", scope: "all", results: EMPTY_RESULTS, failed: [] };

const TONES: Record<Tone, { color: string; bg: string }> = {
  primary: { color: "text-primary", bg: "bg-primary/10" },
  success: { color: "text-success", bg: "bg-success/10" },
  info: { color: "text-info", bg: "bg-info/10" },
  warning: { color: "text-warning", bg: "bg-warning/10" },
  neutral: { color: "text-foreground/70", bg: "bg-foreground/[0.06]" },
};

/** Same icons as the rail, so a section looks the same in the palette as it does in the nav. */
const CATEGORY_META: Record<
  CategoryKey,
  {
    labelKey: string;
    fallbackLabel: string;
    placeholderKey: string;
    placeholderFallback: string;
    icon: LucideIcon;
    tone: Tone;
  }
> = {
  families: {
    labelKey: "dashboard.search.families",
    fallbackLabel: "Families",
    placeholderKey: "dashboard.search.placeholderFamilies",
    placeholderFallback: "Search families...",
    icon: UsersRound,
    tone: "primary",
  },
  donors: {
    labelKey: "dashboard.search.donors",
    fallbackLabel: "Donors",
    placeholderKey: "dashboard.search.placeholderDonors",
    placeholderFallback: "Search donors...",
    icon: HandHeart,
    tone: "success",
  },
  events: {
    labelKey: "dashboard.search.events",
    fallbackLabel: "Events",
    placeholderKey: "dashboard.search.placeholderEvents",
    placeholderFallback: "Search events...",
    icon: Calendar,
    tone: "info",
  },
  donations: {
    labelKey: "dashboard.search.donations",
    fallbackLabel: "Donations",
    placeholderKey: "dashboard.search.placeholderDonations",
    placeholderFallback: "Search donations...",
    icon: Gift,
    tone: "warning",
  },
};

interface Destination {
  id: string;
  labelKey: string;
  fallback: string;
  icon: LucideIcon;
  route: string;
  permission: string | null;
  tone: Tone;
  /** set when the section is also a searchable category (it follows the scope) */
  category?: CategoryKey;
}

/** Everywhere the rail goes, plus Settings: same routes, permissions and label keys as DashboardSidebar2. */
const DESTINATIONS: Destination[] = [
  { id: "dashboard", labelKey: "dashboard.sidebar.dashboard", fallback: "Dashboard", icon: LayoutDashboard, route: "/dashboard", permission: null, tone: "neutral" },
  { id: "families", labelKey: "dashboard.sidebar.families", fallback: "Families", icon: UsersRound, route: "/dashboard/families", permission: "families:read", tone: "primary", category: "families" },
  { id: "donors", labelKey: "dashboard.sidebar.donors", fallback: "Donors", icon: HandHeart, route: "/dashboard/donors", permission: "donors:read", tone: "success", category: "donors" },
  { id: "donations", labelKey: "dashboard.sidebar.donations", fallback: "Donations", icon: Gift, route: "/dashboard/donations", permission: "donations:read", tone: "warning", category: "donations" },
  { id: "events", labelKey: "dashboard.sidebar.events", fallback: "Events", icon: Calendar, route: "/dashboard/events", permission: "events:read", tone: "info", category: "events" },
  { id: "reports", labelKey: "dashboard.sidebar.reports", fallback: "Reports", icon: FileText, route: "/dashboard/reports", permission: "reports:view", tone: "neutral" },
  { id: "users", labelKey: "dashboard.sidebar.users", fallback: "Users", icon: Users, route: "/dashboard/users", permission: "users:manage", tone: "neutral" },
  { id: "settings", labelKey: "dashboard.sidebar.settings", fallback: "Settings", icon: Settings, route: "/dashboard/settings", permission: null, tone: "neutral" },
];

/** What each key lights up in the footer's keycaps. */
const KEYCAP: Record<string, string> = {
  ArrowUp: "up",
  ArrowDown: "down",
  Enter: "enter",
  Tab: "tab",
};

const IS_MAC = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);

// ---------------------------------------------------------------------------
// Module-level cache: survives remounts, doesn't trigger re-renders itself.
// TTL + size cap, oldest entry evicted first. Keys are `${scope}|${lower-cased query}`.
// ---------------------------------------------------------------------------
const searchCache = new Map<string, { data: CategorizedResults; timestamp: number }>();

function getCached(key: string): CategorizedResults | null {
  const hit = searchCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.timestamp > CACHE_TTL_MS) {
    searchCache.delete(key);
    return null;
  }
  return hit.data;
}

function setCached(key: string, data: CategorizedResults) {
  if (searchCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, { data, timestamp: Date.now() });
}

// ---------------------------------------------------------------------------
// Recent records (this tab only)
// ---------------------------------------------------------------------------

/** Validates what comes back from storage; the route check keeps tampered data from navigating off-app. */
const isStoredResult = (v: unknown): v is NormalizedResult => {
  const r = v as Partial<NormalizedResult> | null;
  return (
    !!r &&
    typeof r.id === "string" &&
    typeof r.title === "string" &&
    typeof r.subtitle === "string" &&
    (r.trailing === undefined || typeof r.trailing === "string") &&
    typeof r.route === "string" &&
    r.route.startsWith("/dashboard/") &&
    CATEGORY_ORDER.includes(r.category as CategoryKey)
  );
};

function readRecent(): NormalizedResult[] {
  try {
    const raw = sessionStorage.getItem(RECENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isStoredResult).slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function pushRecent(entry: NormalizedResult) {
  const next = [entry, ...readRecent().filter((r) => !(r.category === entry.category && r.id === entry.id))].slice(
    0,
    RECENT_MAX,
  );
  try {
    sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — recents just won't persist */
  }
}

function clearRecent() {
  try {
    sessionStorage.removeItem(RECENT_KEY);
  } catch {
    /* ignore */
  }
}

/** Call on sign-out so the next person on this tab doesn't inherit cached results or recents. */
export function clearSearchState() {
  searchCache.clear();
  clearRecent();
}

// ---------------------------------------------------------------------------
// Small hooks and helpers
// ---------------------------------------------------------------------------
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/** Correct on the very first render (the palette is a card or a sheet from its first frame). */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Enter that confirms an IME composition (Amharic, Japanese, ...) must not open a result. keyCode 229 is Safari's tell. */
const isImeEvent = (e: ReactKeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

const isEditableTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  if (el.isContentEditable) return true;
  const role = el.getAttribute("role");
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || role === "textbox" || role === "combobox";
};

// ---------------------------------------------------------------------------
// One typed place to handle "does this record use `id` or `_id`" instead of
// casting to `any` per call site. Family/Donor/Donation types only declare
// `id`, but Mongo's default is `_id` — this covers whichever actually shows
// up without losing type safety everywhere else on the object.
// ---------------------------------------------------------------------------
function extractId(record: { id?: string; _id?: string }): string {
  return record._id ?? record.id ?? "";
}

// ---------------------------------------------------------------------------
// Normalizes both response shapes your backend actually sends: a raw array
// (what /families, /donors, /donations currently return) or { data: [...] }
// (what the types claim). The nested-array case is unverified — I haven't
// seen a route return [{ data, pagination }] anywhere; keeping it since it
// may be covering something real, but worth confirming.
// ---------------------------------------------------------------------------
function unwrapList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    if (raw.length === 1 && raw[0] && typeof raw[0] === "object" && "data" in raw[0] && Array.isArray((raw[0] as any).data)) {
      return (raw[0] as any).data;
    }
    return raw as T[];
  }
  if (raw && typeof raw === "object" && Array.isArray((raw as any).data)) {
    return (raw as any).data;
  }
  return [];
}

function formatCurrency(amount: number | undefined, currency = "ETB"): string {
  if (amount == null) return "";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

// ---------------------------------------------------------------------------
// Per-category normalizers. Money moves to `trailing` so it lines up in a column.
// ---------------------------------------------------------------------------
function mapFamily(f: Family): NormalizedResult {
  const id = extractId(f);
  return {
    id,
    category: "families",
    title: f.familyName || "",
    subtitle: [f.familyCode, f.region].filter(Boolean).join(" · "),
    route: ROUTE_BUILDERS.families(id),
  };
}

function mapDonor(d: Donor): NormalizedResult {
  const id = extractId(d);
  return {
    id,
    category: "donors",
    title: d.isAnonymous ? "Anonymous donor" : d.name || "",
    subtitle: d.donorType ?? "",
    trailing: d.totalDonated ? formatCurrency(d.totalDonated) : undefined,
    route: ROUTE_BUILDERS.donors(id),
  };
}

function mapEvent(e: Event): NormalizedResult {
  const id = extractId(e);
  return {
    id,
    category: "events",
    title: e.title,
    subtitle: [e.eventType?.replace(/_/g, " "), e.status].filter(Boolean).join(" · "),
    route: ROUTE_BUILDERS.events(id),
  };
}

function mapDonation(don: Donation): NormalizedResult {
  // Backend stores/searches a flat `donorName` on the Donation document
  // itself; the TS interface only declares a nested `donor?: Donor`.
  const donorName = (don as any).donorName || don.donor?.name || "Unknown donor";
  const id = extractId(don);
  return {
    id,
    category: "donations",
    title: donorName,
    subtitle: [don.status, don.receivedAt ? new Date(don.receivedAt).toLocaleDateString() : null]
      .filter(Boolean)
      .join(" · "),
    trailing: formatCurrency(don.amount, don.currency) || undefined,
    route: ROUTE_BUILDERS.donations(id),
  };
}

type LoaderParams = { search: string; limit: number };

/** One loader per endpoint, so a scope can call just the one it needs. */
const LOADERS: Record<CategoryKey, (p: LoaderParams) => Promise<NormalizedResult[]>> = {
  families: async (p) => unwrapList<Family>((await familyApi.getAll(p as any)).data).map(mapFamily),
  donors: async (p) => unwrapList<Donor>((await donorApi.getAll(p as any)).data).map(mapDonor),
  events: async (p) => unwrapList<Event>((await eventApi.getAll(p as any)).data).map(mapEvent),
  donations: async (p) => unwrapList<Donation>((await donationApi.getAll(p as any)).data).map(mapDonation), // requires `search` added to DonationFilters
};

const subtitleParts = (subtitle: string) =>
  subtitle
    .split(" · ")
    .map((s) => s.trim())
    .filter(Boolean);

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!text) return null;
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(needle.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[3px] bg-primary/15 text-inherit">{text.slice(idx, idx + needle.length)}</mark>
      {text.slice(idx + needle.length)}
    </>
  );
}

const Kbd = ({ children, k }: { children: ReactNode; k?: string }) => (
  <kbd
    data-k={k}
    className="gsp-kbd inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-border bg-foreground/[0.04] px-1.5 text-[10px] font-medium leading-none text-muted-foreground"
  >
    {children}
  </kbd>
);

const formatCount = (n: number, cap: number) => (n >= cap ? `${n}+` : `${n}`);

/** the centre of a box, as a transform-origin inside the card */
const originOf = (card: DOMRect, f: Box) => `${f.left + f.width / 2 - card.left}px ${f.top + f.height / 2 - card.top}px`;

// ---------------------------------------------------------------------------
// The palette
// ---------------------------------------------------------------------------
type LenisLike = { stop?: () => void; start?: () => void };

interface PaletteProps {
  /** it is on its way out: it stays mounted until its exit animation ends */
  closing: boolean;
  /** how it was opened: decides whether it grows out of (and folds back into) a pill */
  via: Via;
  /** the box the sheet grows out of when it opened (pull: the drop; trigger: the header pill) */
  from: Box | null;
  /** where the sheet folds back to, measured at close time (the header pill may have moved) */
  getOrigin: () => Box | null;
  /** animated = play the exit first; otherwise unmount at once (a drag has already carried it away) */
  onClose: (animated: boolean) => void;
  onExited: () => void;
}

function SearchPalette({ closing, via, from, getOrigin, onClose, onExited }: PaletteProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = useCallback((key: string) => `${uid}-opt-${key}`, [uid]);

  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
  const [activeIndex, setActiveIndex] = useState(0);
  const [retryNonce, setRetryNonce] = useState(0);
  /** a retry is running: the old (partial) answer stays on screen, but it no longer counts as the answer */
  const [retrying, setRetrying] = useState(false);
  const [queued, setQueued] = useState(false);
  const [recent, setRecent] = useState<NormalizedResult[]>(readRecent);

  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const chipsInnerRef = useRef<HTMLDivElement>(null);
  const litRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const bodyInnerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lanternRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Partial<Record<Scope, HTMLButtonElement | null>>>({});
  /** the scope highlight's window, in px from the left and right of the chip row: tweened, then written as a clip-path */
  const litState = useRef({ l: 0, r: 0, h: 30 });
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const requestIdRef = useRef(0);
  const queuedRef = useRef(false);
  const closingRef = useRef(closing);
  closingRef.current = closing;
  const scopeRef = useRef<Scope>(scope);
  scopeRef.current = scope;
  /** who moved the selection last: decides the glide time and whether the list scrolls to follow it */
  const navSourceRef = useRef<"key" | "key-repeat" | "pointer">("pointer");
  const lastPointerRef = useRef({ x: -1, y: -1 });
  const placedRef = useRef({ placed: false, y: 0, signature: "" });
  const hadRecordsRef = useRef(false);
  /** how much of the bottom of the sheet the on-screen keyboard covers, px */
  const kbRef = useRef(0);

  const q = query.trim();
  const qLower = q.toLowerCase();
  const debouncedQuery = useDebouncedValue(q, DEBOUNCE_MS);
  const mode: "browse" | "hint" | "results" =
    q.length === 0 ? "browse" : q.length < MIN_QUERY_LENGTH ? "hint" : "results";
  /** these results are for the text on screen, whatever the scope */
  const sameQuery = search.q === qLower;
  /** ...and for the scope too, and the debounce has caught up (no one-frame "No results" flash) */
  const settled = mode === "results" && !retrying && debouncedQuery === q && sameQuery && search.scope === scope;
  const pending = mode === "results" && !settled;
  const recordsFresh = settled || sameQuery;

  /** phones: GSAP drives the sheet. Reduced motion gets the plain CSS fade instead (no morph, no stagger) */
  const motion = isMobile && !reducedMotion();
  /** the sheet grows out of a pill (and folds back into it) */
  const morph = motion && (via === "pull" || via === "trigger") && !!from;

  // focus in
  useLayoutEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    const root = rootRef.current;
    if (root) root.dataset.focus = document.activeElement === inputRef.current ? "true" : "false";
  }, []);

  // Lock the page behind us, give everything back on the way out. Desktop only: on a phone the scrim and
  // the sheet take every touch (touch-action: none, overscroll-behavior: contain on the scroller), and
  // toggling Lenis's class on <html> plus body overflow forces a style and layout pass over the whole page
  // at the start and again at the end of every open, right where the animation needs its frames.
  useEffect(() => {
    if (isMobile) return;
    const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
    const lenis = w.lenis || w.__lenis;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop?.();
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start?.();
    };
  }, [isMobile]);

  // Phones: the sheet keeps ONE size for as long as it is open, whatever the keyboard does. The keyboard
  // only insets the scroller (bottom padding), so the last rows can still be scrolled clear of it. A sheet
  // that resized with the keyboard changed height in the middle of its own opening and folding, and every
  // number those animations were built from (the clip-path window, the slide's yPercent) went stale.
  // `fullH` only ever grows (a keyboard that is already up when the sheet opens must not shrink it for
  // good). `top` follows the visual viewport, for iOS panning it. Written straight onto the elements (no
  // CSS variable: those inherit, and every descendant would restyle on each resize).
  useLayoutEffect(() => {
    const root = rootRef.current;
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!root || !vv || !isMobile) return;
    let fullH = 0;
    const sync = () => {
      fullH = Math.max(fullH, window.innerHeight, vv.height + vv.offsetTop);
      const kb = Math.max(0, Math.round(fullH - (vv.height + vv.offsetTop)));
      kbRef.current = kb;
      root.style.top = `${vv.offsetTop}px`;
      root.style.height = `${fullH}px`;
      root.style.bottom = "auto";
      const body = bodyRef.current;
      if (body) body.style.paddingBottom = `${8 + kb}px`;
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      root.style.top = "";
      root.style.height = "";
      root.style.bottom = "";
      kbRef.current = 0;
      const body = bodyRef.current;
      if (body) body.style.paddingBottom = "";
    };
  }, [isMobile]);

  // --- Opening (phones) ------------------------------------------------------------------------------
  // The sheet grows out of the box it came from (the drop that was pulled down, or the header pill that
  // was tapped): the card starts clipped to that box and the clip opens to the whole sheet. Then the
  // furniture settles in behind it. Declared after the viewport effect above, so the card is measured at
  // its final size. Without a pill to grow out of (keyboard, "/") it simply rises.
  useLayoutEffect(() => {
    const card = cardRef.current;
    const scrim = scrimRef.current;
    if (!motion || !card || !scrim) return;
    const ctx = gsap.context(() => {
      const r = card.getBoundingClientRect();
      const tl = gsap.timeline({
        // the blur comes on once everything has stopped moving (see the glass rules in the CSS)
        onComplete: () => {
          card.dataset.glass = "on";
        },
      });
      openTlRef.current = tl;

      tl.fromTo(
        scrim,
        { opacity: via === "pull" ? 1 : 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "opacity" },
        0,
      );

      let at = 0.05;
      if (morph && from && via === "pull") {
        // a small start (the drop, the header pill) would show a sliver of whatever sits under it, so the
        // furniture comes in once the window has some size; the full-width pill already shows what is there
        const small = from.width < r.width * 0.8;
        at = small ? 0.16 : 0.05;
        tl.fromTo(
          card,
          { clipPath: clipFromBox(r, from) },
          { clipPath: CLIP_OPEN, duration: MORPH_OPEN_S, ease: "expo.out", clearProps: "clipPath" },
          0,
        );
        if (small) {
          const furniture = card.querySelectorAll<HTMLElement>(".gsp-head, .gsp-chips, .gsp-body");
          tl.fromTo(
            furniture,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" },
            0.12,
          );
        }
      } else if (morph && from) {
        // a tap on the header pill: it grows out of the pill on transform and opacity alone
        tl.fromTo(
          card,
          { opacity: 0, scale: 0.9, transformOrigin: originOf(r, from) },
          {
            opacity: 1,
            scale: 1,
            duration: POP_OPEN_S,
            ease: "expo.out",
            clearProps: "opacity,transform,transformOrigin",
          },
          0,
        );
      } else {
        tl.fromTo(
          card,
          { yPercent: 100 },
          { yPercent: 0, duration: SLIDE_OPEN_S, ease: "expo.out", clearProps: "transform" },
          0,
        );
      }

      const grab = card.querySelector<HTMLElement>(".gsp-grab");
      const chips = card.querySelector<HTMLElement>(".gsp-chips__inner");
      const rows = Array.from(card.querySelectorAll<HTMLElement>(".gsp-row")).slice(0, WAVE_MAX_ROWS);
      if (grab) {
        tl.from(grab, { opacity: 0, scaleX: 0.4, duration: 0.6, ease: "expo.out", clearProps: "opacity,transform" }, at);
      }
      if (chips) {
        tl.from(chips, { opacity: 0, y: 8, duration: 0.7, ease: "expo.out", clearProps: "opacity,transform" }, at + 0.04);
      }
      if (rows.length > 0) {
        tl.from(
          rows,
          { opacity: 0, y: 14, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
          at + 0.1,
        );
      }
    });
    return () => {
      openTlRef.current = null;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Closing (phones) ------------------------------------------------------------------------------
  // Opening backwards: the sheet folds into the pill it came from, then fades in its last stretch so
  // nothing blinks out; if that pill is not on screen any more it slides down instead. Reduced motion
  // leaves this to the CSS fade (onAnimationEnd below).
  useLayoutEffect(() => {
    if (!closing || !motion) return;
    const card = cardRef.current;
    const scrim = scrimRef.current;
    if (!card || !scrim) return;
    const ctx = gsap.context(() => {
      card.dataset.glass = "off";
      openTlRef.current?.kill();
      const target = morph ? getOrigin() : null;
      const tl = gsap.timeline({ onComplete: onExited });
      tl.to(scrim, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
      if (target && via === "pull") {
        const r = card.getBoundingClientRect();
        const fadeAt = MORPH_CLOSE_S - 0.2;
        tl.fromTo(
          card,
          { clipPath: CLIP_OPEN },
          { clipPath: clipFromBox(r, target), duration: MORPH_CLOSE_S, ease: "expo.out" },
          0,
        )
          .to(card, { opacity: 0, duration: 0.16, ease: "power2.out" }, fadeAt);
      } else if (target) {
        const r = card.getBoundingClientRect();
        tl.to(
          card,
          { opacity: 0, scale: 0.94, transformOrigin: originOf(r, target), duration: POP_CLOSE_S, ease: "power3.out" },
          0,
        );
      } else {
        tl.to(card, { yPercent: 100, duration: SLIDE_CLOSE_S, ease: "expo.out" }, 0);
      }
    });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  // the sheet stays mounted for its exit animation; this makes sure it always leaves
  useEffect(() => {
    if (!closing) return;
    const id = window.setTimeout(onExited, motion ? EXIT_FALLBACK_GSAP_MS : EXIT_FALLBACK_MS);
    return () => window.clearTimeout(id);
  }, [closing, onExited, motion]);

  // --- Queued Enter -------------------------------------------------------
  const dequeue = useCallback(() => {
    if (!queuedRef.current) return;
    queuedRef.current = false;
    setQueued(false);
  }, []);

  // --- Fetch orchestration ---------------------------------------------
  useEffect(() => {
    if (debouncedQuery.length < MIN_QUERY_LENGTH) {
      setRetrying(false);
      setSearch(EMPTY_SEARCH);
      return;
    }

    const qKey = debouncedQuery.toLowerCase();
    const cacheKey = `${scope}|${qKey}`;
    const cached = getCached(cacheKey);
    if (cached) {
      setRetrying(false);
      setSearch({ q: qKey, scope, results: cached, failed: [] });
      setActiveIndex(0);
      return;
    }

    const thisRequestId = ++requestIdRef.current;
    const cats = scope === "all" ? CATEGORY_ORDER : [scope];
    const params = { search: debouncedQuery, limit: scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT };

    Promise.allSettled(cats.map((cat) => LOADERS[cat](params))).then((outcomes) => {
      if (thisRequestId !== requestIdRef.current) return; // stale response guard

      const next: CategorizedResults = { ...EMPTY_RESULTS };
      const failed: CategoryKey[] = [];
      outcomes.forEach((outcome, i) => {
        if (outcome.status === "fulfilled") next[cats[i]] = outcome.value;
        else failed.push(cats[i]);
      });

      // a failed endpoint is not "no results", so a partial answer is never cached
      if (failed.length === 0) setCached(cacheKey, next);
      setRetrying(false);
      setSearch({ q: qKey, scope, results: next, failed });
      setActiveIndex(0);
    });

    // a newer run (or unmounting) bumps the id, which discards this response
    return () => {
      requestIdRef.current++;
    };
  }, [debouncedQuery, scope, retryNonce]);

  // --- What's on screen ------------------------------------------------
  const labelOf = useCallback(
    (cat: CategoryKey) => t(CATEGORY_META[cat].labelKey, CATEGORY_META[cat].fallbackLabel),
    [t],
  );

  const destinations = useMemo(
    () =>
      DESTINATIONS.filter((d) => d.permission === null || hasPermission(d.permission)).map((d) => ({
        ...d,
        label: t(d.labelKey, d.fallback),
      })),
    [hasPermission, t],
  );

  const sections = useMemo<PaletteSection[]>(() => {
    const inScope = (cat?: CategoryKey) => scope === "all" || cat === scope;
    const jumpLabel = t("dashboard.search.jumpTo", "Jump to");

    const goRow = (d: (typeof destinations)[number]): PaletteRow => ({
      key: `go-${d.id}`,
      kind: "go",
      tone: d.tone,
      icon: d.icon,
      title: d.label,
      meta: [],
      route: d.route,
    });
    const recordRow = (r: NormalizedResult, kind: "recent" | "record", keyPrefix: string, i: number): PaletteRow => {
      const meta = CATEGORY_META[r.category];
      return {
        key: `${keyPrefix}-${r.category}-${r.id || i}`,
        kind,
        tone: meta.tone,
        icon: meta.icon,
        title: r.title,
        meta: subtitleParts(r.subtitle),
        trailing: r.trailing,
        route: r.route,
        remember: r,
      };
    };

    const out: PaletteSection[] = [];

    if (mode === "browse") {
      const rec = recent.filter((r) => inScope(r.category));
      if (rec.length > 0) {
        out.push({
          id: "recent",
          kind: "recent",
          label: t("dashboard.search.recent", "Recent"),
          rows: rec.map((r, i) => recordRow(r, "recent", "recent", i)),
        });
      }
      const go = destinations.filter((d) => scope === "all" || d.category === scope);
      if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
      return out;
    }

    // typing: sections that match the text come first, and they never wait for the network
    if (scope === "all") {
      const go = destinations.filter((d) => d.label.toLowerCase().startsWith(qLower));
      if (go.length > 0) out.push({ id: "go", kind: "go", label: jumpLabel, rows: go.map(goRow) });
    }

    if (mode === "results") {
      const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
      for (const cat of CATEGORY_ORDER) {
        if (!inScope(cat)) continue;
        const list = search.results[cat];
        if (list.length === 0) continue;
        out.push({
          id: cat,
          kind: "records",
          label: labelOf(cat),
          category: cat,
          count: list.length,
          more: list.length >= cap,
          rows: list.map((r, i) => recordRow(r, "record", "r", i)),
        });
      }
    }
    return out;
  }, [mode, scope, qLower, recent, destinations, search.results, labelOf, t]);

  const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
  const signature = useMemo(() => rows.map((r) => r.key).join("|"), [rows]);
  const indexByKey = useMemo(() => new Map(rows.map((r, i) => [r.key, i])), [rows]);
  const active = rows.length > 0 ? Math.min(activeIndex, rows.length - 1) : -1;
  const activeKey = active >= 0 ? rows[active].key : null;
  const hasRecordRows = sections.some((s) => s.kind === "records");

  const attempted = scope === "all" ? CATEGORY_ORDER.length : 1;
  const failedNow = settled ? search.failed : [];
  const showSkeleton = pending && !hasRecordRows;
  const showErrorState = settled && failedNow.length === attempted && rows.length === 0;
  const showErrorNote = settled && failedNow.length > 0 && !showErrorState;
  const showEmpty = settled && failedNow.length === 0 && rows.length === 0;
  const showNoMatchNote = settled && failedNow.length === 0 && !hasRecordRows && rows.length > 0;
  const stale = pending && !sameQuery && hasRecordRows;
  const hasRows = rows.length > 0;

  /** counts on the chips, once the answer is complete (All shows each section, a scope shows its own) */
  const chipCounts = useMemo(() => {
    if (!settled) return null;
    const cap = scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT;
    const out: Partial<Record<Scope, { n: number; text: string }>> = {};
    for (const cat of scope === "all" ? CATEGORY_ORDER : [scope]) {
      if (search.failed.includes(cat)) continue; // an endpoint that failed has no count: "0" would be a lie
      const n = search.results[cat].length;
      out[cat] = { n, text: formatCount(n, cap) };
    }
    return out;
  }, [settled, scope, search.results, search.failed]);

  // The first results to land (after the skeleton, or after the field was cleared) rise in one after
  // another. A later list replaces them in place: this never replays on a keystroke. Phones only.
  useLayoutEffect(() => {
    const had = hadRecordsRef.current;
    hadRecordsRef.current = hasRecordRows;
    if (!motion || !hasRecordRows || had) return;
    const list = listRef.current;
    if (!list) return;
    const els = Array.from(list.querySelectorAll<HTMLElement>('.gsp-group[data-kind="records"] .gsp-row')).slice(
      0,
      WAVE_MAX_ROWS,
    );
    if (els.length === 0) return;
    const tween = gsap.fromTo(
      els,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, clearProps: "opacity,transform" },
    );
    return () => {
      tween.kill();
      gsap.set(els, { clearProps: "opacity,transform" });
    };
  }, [hasRecordRows, motion]);

  // --- The lantern: glide to the active row ---------------------------------
  // A CSS transition on `transform` (.gsp-lantern): compositor-only, and it retargets from wherever
  // the pebble is, so held or rapid keys never restart it from zero. Rows are all one height, so only
  // `translate` ever changes. On phones the CSS only shows it while the field is focused and there is a
  // query: that is when Go opens the top match, so that is when "the selection" means something.
  const activeKeyRef = useRef<string | null>(null);
  activeKeyRef.current = activeKey;
  const signatureRef = useRef("");
  signatureRef.current = signature;

  const placeLantern = useCallback(
    (allowGlide: boolean) => {
      const lantern = lanternRef.current;
      const list = listRef.current;
      const key = activeKeyRef.current;
      const row = key ? document.getElementById(optionId(key)) : null;
      if (!lantern || !list || !row) {
        if (lantern) lantern.dataset.show = "false";
        placedRef.current.placed = false;
        return;
      }
      // offsetTop ignores transforms, so a sheet that is still opening measures correctly
      const y =
        row.offsetParent === list ? row.offsetTop : row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      const prev = placedRef.current;
      const source = navSourceRef.current;
      const glide =
        allowGlide &&
        prev.placed &&
        prev.signature === signatureRef.current &&
        source !== "key-repeat" &&
        !reducedMotion();
      const dist = Math.abs(y - prev.y);
      const ms =
        source === "pointer"
          ? Math.min(GLIDE_POINTER_MAX_MS, GLIDE_POINTER_MIN_MS + dist * 0.1)
          : Math.min(GLIDE_KEY_MAX_MS, GLIDE_KEY_MIN_MS + dist * 0.04);

      lantern.dataset.glide = glide ? "true" : "false";
      lantern.style.setProperty("--glide", `${Math.round(ms)}ms`);
      lantern.style.transform = `translate3d(0, ${y}px, 0)`;
      lantern.dataset.show = "true";
      placedRef.current = { placed: true, y, signature: signatureRef.current };
    },
    [optionId],
  );

  useLayoutEffect(() => {
    placeLantern(true);
  }, [activeKey, signature, placeLantern]);

  // the list changed height (skeleton -> rows, a note appearing): re-measure, never travel
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    let lastHeight = list.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (list.offsetHeight === lastHeight) return;
      lastHeight = list.offsetHeight;
      placeLantern(false);
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, [placeLantern, hasRows]);

  // keyboard moves keep the active row in view, clear of the sticky headers; the mouse never scrolls the list
  useEffect(() => {
    if (navSourceRef.current === "pointer" || !activeKey) return;
    const body = bodyRef.current;
    const list = listRef.current;
    const row = document.getElementById(optionId(activeKey));
    if (!body || !list || !row) return;
    const top = row.offsetTop + list.offsetTop;
    const bottom = top + row.offsetHeight;
    const visibleH = body.clientHeight - kbRef.current;
    if (top - HEADER_CLEARANCE < body.scrollTop) body.scrollTop = Math.max(0, top - HEADER_CLEARANCE);
    else if (bottom + 8 > body.scrollTop + visibleH) body.scrollTop = bottom + 8 - visibleH;
  }, [activeKey, optionId]);

  // --- Opening things -----------------------------------------------------
  const openRow = useCallback(
    (row: PaletteRow) => {
      if (row.remember) pushRecent(row.remember);
      navigate(row.route);
      onClose(true);
    },
    [navigate, onClose],
  );

  const openInNewTab = useCallback(
    (row: PaletteRow) => {
      // the anchor's href already carries the router's basename; the palette stays open for the next one
      const href = document.getElementById(optionId(row.key))?.getAttribute("href") ?? row.route;
      if (row.remember) pushRecent(row.remember);
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [optionId],
  );

  // Enter pressed while results were still in flight: open the top match as soon as it lands
  useEffect(() => {
    if (!queuedRef.current) return;
    if (mode !== "results") {
      dequeue();
      return;
    }
    if (!settled) return;
    dequeue();
    const first = rows[0];
    if (first) openRow(first);
  }, [mode, settled, rows, dequeue, openRow]);

  // --- Scope ----------------------------------------------------------------
  // `dir` is the way the scope moved along the chip row; the results slide in from that side
  const changeScope = useCallback(
    (next: Scope, dir?: 1 | -1) => {
      navSourceRef.current = "pointer";
      dequeue();
      const prev = scopeRef.current;
      if (next !== prev) {
        if (isMobile) haptic("select");
        const inner = bodyInnerRef.current;
        if (motion && inner) {
          const d = dir ?? (SCOPES.indexOf(next) > SCOPES.indexOf(prev) ? 1 : -1);
          gsap.fromTo(
            inner,
            { x: d * 22, opacity: 0.4 },
            { x: 0, opacity: 1, duration: SCOPE_GLIDE_S, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" },
          );
        }
      }
      setScope(next);
      setActiveIndex(0);
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
      // on a phone, a keyboard the person put away (by scrolling) does not come back just because a chip was tapped
      const input = inputRef.current;
      if (!isMobile || document.activeElement === input) input?.focus({ preventScroll: true });
    },
    [dequeue, isMobile, motion],
  );
  const changeScopeRef = useRef(changeScope);
  changeScopeRef.current = changeScope;

  const cycleScope = useCallback(
    (dir: 1 | -1) => changeScope(SCOPES[(SCOPES.indexOf(scope) + dir + SCOPES.length) % SCOPES.length]),
    [scope, changeScope],
  );

  // keep the chosen chip inside the (swipeable) chip row
  const firstScopeRun = useRef(true);
  useEffect(() => {
    if (firstScopeRun.current) {
      firstScopeRun.current = false;
      return;
    }
    const chip = chipRefs.current[scope];
    const bar = chipsRef.current;
    if (!chip || !bar) return;
    const left = chip.offsetLeft - 12;
    const right = chip.offsetLeft + chip.offsetWidth + 12;
    if (left < bar.scrollLeft) bar.scrollLeft = left;
    else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
  }, [scope]);

  // The scope highlight: a second copy of the chips in the active colours, clipped to a window over the
  // chosen chip. The window glides (GSAP tweens its edges, we write the clip-path), so the colour change
  // is exact at every frame and the label is never doubled. Counts appearing change the chips' widths,
  // so a resize re-places the window: in place, unless it is mid-glide (then it retargets).
  const placeLit = useCallback(
    (animate: boolean) => {
      const chip = chipRefs.current[scopeRef.current];
      const inner = chipsInnerRef.current;
      const lit = litRef.current;
      if (!chip || !inner || !lit) return;
      const st = litState.current;
      const l = chip.offsetLeft;
      const r = Math.max(0, inner.offsetWidth - l - chip.offsetWidth);
      st.h = chip.offsetHeight;
      const apply = () => {
        lit.style.clipPath = `inset(0px ${st.r}px 0px ${st.l}px round ${st.h / 2}px)`;
      };
      if (!animate || reducedMotion()) {
        gsap.killTweensOf(st);
        st.l = l;
        st.r = r;
        apply();
        return;
      }
      gsap.to(st, {
        l,
        r,
        duration: isMobile ? SCOPE_GLIDE_S : SCOPE_GLIDE_DESKTOP_S,
        ease: "expo.out",
        overwrite: true,
        onUpdate: apply,
      });
    },
    [isMobile],
  );
  const litFirstRun = useRef(true);
  useLayoutEffect(() => {
    placeLit(!litFirstRun.current);
    litFirstRun.current = false;
  }, [scope, placeLit]);
  useEffect(() => {
    const inner = chipsInnerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => placeLit(gsap.isTweening(litState.current)));
    ro.observe(inner);
    return () => {
      ro.disconnect();
      gsap.killTweensOf(litState.current);
    };
  }, [placeLit]);

  // --- Keyboard -----------------------------------------------------------
  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    navSourceRef.current = "pointer";
    dequeue();
    setQuery(e.target.value);
    setActiveIndex(0);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };

  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (isImeEvent(e)) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      dequeue();
      if (rows.length === 0) return;
      navSourceRef.current = e.repeat ? "key-repeat" : "key";
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => (Math.min(i, rows.length - 1) + step + rows.length) % rows.length);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      const newTab = e.metaKey || e.ctrlKey;
      const row = rows[active];
      // local rows are always current; records only once they belong to what is typed
      if (row && (row.kind !== "record" || recordsFresh)) {
        if (newTab) openInNewTab(row);
        else openRow(row);
        return;
      }
      if (mode === "results" && !newTab) {
        queuedRef.current = true;
        setQueued(true);
      }
      return;
    }

    // Backspace on an empty field leaves the scope, the way it removes a token
    if (e.key === "Backspace" && query === "" && scope !== "all") {
      e.preventDefault();
      changeScope("all");
    }
  };

  // Escape closes from anywhere in the card. Tab cycles the scope: the focus never leaves the field
  // (the clear/close buttons are duplicates of Esc and delete), so it is free to mean something here.
  const onCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const cap = KEYCAP[e.key] as string | undefined;
    if (cap && footRef.current) footRef.current.dataset.key = cap;
    if (isImeEvent(e)) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose(true);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      cycleScope(e.shiftKey ? -1 : 1);
    }
  };
  const onCardKeyUp = () => {
    if (footRef.current) delete footRef.current.dataset.key;
  };

  // --- Pointer on rows ----------------------------------------------------
  const onRowPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
    if (e.pointerType === "touch") return;
    // a list that scrolls under a still mouse fires fake moves: only a real move may take the selection
    const last = lastPointerRef.current;
    if (e.clientX === last.x && e.clientY === last.y) return;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    navSourceRef.current = "pointer";
    if (index !== active) setActiveIndex(index);
  };
  const pressRow = (e: ReactPointerEvent<HTMLElement>) => {
    e.currentTarget.dataset.pressed = "true";
  };
  const releaseRow = (e: ReactPointerEvent<HTMLElement>) => {
    delete e.currentTarget.dataset.pressed;
  };
  const onRowClick = (e: ReactMouseEvent<HTMLAnchorElement>, row: PaletteRow) => {
    if (row.remember) pushRecent(row.remember);
    // a modified click is the browser opening a tab: keep the palette for the next pick
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    onClose(true);
  };

  // --- The sheet answers the finger from anywhere (phones) ----------------------------------------------
  // One gesture handler on the card for all of it. The first few pixels decide what the gesture is:
  //   · down and mostly vertical, from the grabber, the input row, the chips, or the results when they are
  //     at the very top: a DRAG of the sheet
  //   · mostly sideways over the results: a SWIPE between scopes
  //   · anything else is left to the browser (a chip row scroll, a list scroll, a caret handle)
  // Everything is written straight onto transforms (GSAP quickSetters), never through React state.
  //  · a flick dismisses (velocity, not just distance), and the sheet leaves at the speed it was thrown
  //  · a short pull settles back on a spring that starts with the finger's velocity, from wherever the
  //    sheet is right now (grabbing it mid-spring does not jump)
  //  · pulling up meets friction instead of a wall; a second finger never takes the gesture over
  //  · scrolling the results (not dragging the sheet) puts the keyboard away, as Spotlight does
  useEffect(() => {
    const card = cardRef.current;
    const inner = bodyInnerRef.current;
    if (!card || !inner || !isMobile) return;

    const setY = gsap.quickSetter(card, "y", "px") as (v: number) => void;
    const setX = gsap.quickSetter(inner, "x", "px") as (v: number) => void;
    const setO = gsap.quickSetter(inner, "opacity") as (v: number) => void;
    const setScrim = scrimRef.current ? (gsap.quickSetter(scrimRef.current, "opacity") as (v: number) => void) : null;

    type Source = "grab" | "head" | "chips" | "body";
    type Gesture = {
      id: number;
      src: Source;
      x0: number;
      y0: number;
      /** where the sheet already was when the drag took over */
      base: number;
      mode: "pending" | "drag" | "swipe" | "scroll";
      canDrag: boolean;
      lastX: number;
      lastY: number;
      lastT: number;
      vx: number;
      vy: number;
      dx: number;
      dy: number;
      /** the sheet's height, read once when the drag starts (never inside touchmove) */
      h: number;
      blurred: boolean;
    };
    let g: Gesture | null = null;
    let leaving = false;
    let spring: gsap.core.Tween | null = null;

    const sourceOf = (target: EventTarget | null): Source | null => {
      const el = target instanceof Element ? target : null;
      if (!el) return null;
      if (el.closest(".gsp-grab")) return "grab";
      if (el.closest(".gsp-head")) return "head";
      if (el.closest(".gsp-chips")) return "chips";
      if (el.closest(".gsp-body")) return "body";
      return null;
    };

    const onStart = (e: TouchEvent) => {
      if (g || leaving || closingRef.current || e.touches.length !== 1) return;
      const src = sourceOf(e.target);
      if (!src) return;
      const t = e.touches[0];
      // a list that is scrolled belongs to the list; only at its very top does a pull belong to the sheet
      const scrolled = src === "body" && (bodyRef.current?.scrollTop ?? 0) > 0;
      g = {
        id: t.identifier,
        src,
        x0: t.clientX,
        y0: t.clientY,
        base: 0,
        mode: "pending",
        canDrag: !scrolled,
        lastX: t.clientX,
        lastY: t.clientY,
        lastT: e.timeStamp,
        vx: 0,
        vy: 0,
        dx: 0,
        dy: 0,
        h: 0,
        blurred: false,
      };
    };

    const onMove = (e: TouchEvent) => {
      if (!g) return;
      const t = Array.from(e.touches).find((x) => x.identifier === g?.id);
      if (!t) return;
      const dxRaw = t.clientX - g.x0;
      const dyRaw = t.clientY - g.y0;

      if (g.mode === "pending") {
        const adx = Math.abs(dxRaw);
        const ady = Math.abs(dyRaw);
        if (adx < DRAG_SLOP_PX && ady < DRAG_SLOP_PX) return;
        if (g.canDrag && dyRaw > 0 && dyRaw > adx * 1.2) {
          // it is a drag. Take over from wherever the sheet is, so a grab mid-spring does not jump
          spring?.kill();
          spring = null;
          // the keyboard starts leaving with the sheet, so no strip of page shows above it
          if (document.activeElement === inputRef.current) inputRef.current?.blur();
          g.base = Number(gsap.getProperty(card, "y")) || 0;
          g.h = card.offsetHeight || 1;
          card.dataset.glass = "off";
          g.mode = "drag";
          g.y0 = t.clientY;
          g.lastY = t.clientY;
          g.lastT = e.timeStamp;
          g.vy = 0;
          if (scrimRef.current) gsap.killTweensOf(scrimRef.current);
        } else if (
          g.src === "body" &&
          adx > ady * 1.6 &&
          g.x0 > SWIPE_EDGE_PX &&
          g.x0 < window.innerWidth - SWIPE_EDGE_PX
        ) {
          gsap.killTweensOf(inner);
          g.mode = "swipe";
          g.x0 = t.clientX;
          g.lastX = t.clientX;
          g.lastT = e.timeStamp;
          g.vx = 0;
        } else {
          g.mode = "scroll";
        }
      }

      if (g.mode === "scroll") {
        // the list is moving under the finger: the keyboard has had its turn
        if (
          g.src === "body" &&
          !g.blurred &&
          Math.abs(dyRaw) > KEYBOARD_DISMISS_PX &&
          document.activeElement === inputRef.current
        ) {
          g.blurred = true;
          inputRef.current?.blur();
        }
        return;
      }

      if (g.mode === "swipe") {
        if (e.cancelable) e.preventDefault();
        const dx = t.clientX - g.x0;
        const dtm = e.timeStamp - g.lastT;
        if (dtm > 0) g.vx = 0.6 * ((t.clientX - g.lastX) / dtm) + 0.4 * g.vx;
        g.lastX = t.clientX;
        g.lastT = e.timeStamp;
        g.dx = dx;
        // the way there is open if there is a scope on that side; at the ends it gives much less
        const hasNext = !!SCOPES[SCOPES.indexOf(scopeRef.current) + (dx < 0 ? 1 : -1)];
        setX(dx * (hasNext ? 0.3 : 0.1));
        setO(1 - Math.min(0.35, Math.abs(dx) / 500));
        return;
      }

      // drag
      if (e.cancelable) e.preventDefault();
      const raw = g.base + (t.clientY - g.y0);
      // pulling up meets friction instead of a wall
      const dy = raw >= 0 ? raw : -Math.min(DRAG_RUBBER_MAX_PX, 2.4 * Math.sqrt(-raw));
      const dtm = e.timeStamp - g.lastT;
      if (dtm > 0) g.vy = 0.6 * ((t.clientY - g.lastY) / dtm) + 0.4 * g.vy;
      g.lastY = t.clientY;
      g.lastT = e.timeStamp;
      g.dy = dy;
      setY(dy);
      setScrim?.(Math.max(0, 1 - Math.max(0, dy) / g.h));
    };

    const settleDrag = (cur: Gesture, cancelled: boolean, now: number) => {
      const scrim = scrimRef.current;
      const reduced = reducedMotion();
      // a finger that stopped before it lifted has no velocity worth carrying
      const v = now - cur.lastT > 80 ? 0 : cur.vy;
      const farEnough = cur.dy > Math.min(DRAG_DISMISS_MAX_PX, card.offsetHeight * 0.25);
      const dismiss = !cancelled && (farEnough || (v > DRAG_FLICK_PX_PER_MS && cur.dy > DRAG_FLICK_MIN_PX));

      if (dismiss) {
        leaving = true;
        if (reduced) {
          onClose(false);
          return;
        }
        // it leaves at the speed it was thrown
        const remaining = card.offsetHeight - Math.max(0, cur.dy);
        const seconds = clamp(remaining / Math.max(v, 1.2), 160, 280) / 1000;
        gsap.to(card, {
          y: card.offsetHeight + 40,
          duration: seconds,
          ease: "power3.out",
          overwrite: "auto",
          onComplete: () => onClose(false),
        });
        if (scrim) gsap.to(scrim, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true });
        return;
      }

      if (reduced) {
        gsap.set(card, { clearProps: "transform" });
        if (scrim) gsap.set(scrim, { clearProps: "opacity" });
        card.dataset.glass = "on";
        return;
      }
      spring = springTween({
        from: cur.dy,
        to: 0,
        velocity: v * 1000,
        duration: SNAP_SPRING.duration,
        bounce: SNAP_SPRING.bounce,
        onUpdate: setY,
        onComplete: () => {
          gsap.set(card, { clearProps: "transform" });
          if (!closingRef.current && !leaving) card.dataset.glass = "on";
        },
      });
      if (scrim) {
        gsap.to(scrim, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true, clearProps: "opacity" });
      }
    };

    const settleSwipe = (cur: Gesture, now: number) => {
      const dir: 1 | -1 = cur.dx < 0 ? 1 : -1;
      const next = SCOPES[SCOPES.indexOf(scopeRef.current) + dir];
      const v = now - cur.lastT > 80 ? 0 : cur.vx;
      const commit =
        !!next &&
        (Math.abs(cur.dx) > SWIPE_COMMIT_PX || (Math.abs(v) > SWIPE_FLICK_PX_PER_MS && Math.abs(cur.dx) > 24));
      if (commit && next) {
        changeScopeRef.current(next, dir);
        return;
      }
      if (reducedMotion()) {
        gsap.set(inner, { clearProps: "transform,opacity" });
        return;
      }
      gsap.to(inner, {
        x: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
        clearProps: "transform,opacity",
      });
    };

    const onEnd = (e: TouchEvent) => {
      if (!g) return;
      const mine = Array.from(e.changedTouches).some((x) => x.identifier === g?.id);
      if (!mine) return;
      const cur = g;
      g = null;
      if (cur.mode === "drag") settleDrag(cur, e.type === "touchcancel", e.timeStamp);
      else if (cur.mode === "swipe") settleSwipe(e.type === "touchcancel" ? { ...cur, dx: 0 } : cur, e.timeStamp);
    };

    card.addEventListener("touchstart", onStart, { passive: true });
    card.addEventListener("touchmove", onMove, { passive: false });
    card.addEventListener("touchend", onEnd, { passive: true });
    card.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      card.removeEventListener("touchstart", onStart);
      card.removeEventListener("touchmove", onMove);
      card.removeEventListener("touchend", onEnd);
      card.removeEventListener("touchcancel", onEnd);
      spring?.kill();
      gsap.killTweensOf(inner);
    };
  }, [isMobile, onClose]);

  const onCardAnimationEnd = (e: ReactAnimationEvent<HTMLDivElement>) => {
    if (closing && e.target === e.currentTarget) onExited();
  };

  // --- Copy ---------------------------------------------------------------
  const scopeLabel = (s: Scope) => (s === "all" ? t("dashboard.search.scopeAll", "All") : labelOf(s));
  const placeholder =
    scope === "all"
      ? t("dashboard.header.searchPlaceholder", "Search families, donors, events...")
      : t(CATEGORY_META[scope].placeholderKey, CATEGORY_META[scope].placeholderFallback);
  const failedWhat = failedNow.map(labelOf).join(", ");
  const retry = () => {
    setRetrying(true);
    setRetryNonce((n) => n + 1);
  };
  const resultCountText = t("dashboard.search.resultCount", {
    defaultValue: "{{count}} results",
    count: rows.filter((r) => r.kind === "record").length,
  });

  // screen readers hear the scope and the count once the list has caught up with the typing
  const srStatus = [
    scope !== "all" ? scopeLabel(scope) : "",
    mode === "results" && settled
      ? showErrorState || showErrorNote
        ? t("dashboard.search.failedSome", {
            defaultValue: "Couldn't load {{what}}",
            what: failedWhat,
            interpolation: { escapeValue: false },
          })
        : resultCountText
      : "",
  ]
    .filter(Boolean)
    .join(": ");

  const footStatus = queued
    ? t("dashboard.search.opening", "Opening the top match...")
    : pending
      ? t("dashboard.search.searching", "Searching...")
      : settled && failedNow.length === 0
        ? resultCountText
        : "";

  // --- Render -------------------------------------------------------------
  const keepInputFocus = (e: ReactMouseEvent) => e.preventDefault();

  return createPortal(
    <div
      ref={rootRef}
      className="gsp-root"
      data-closing={closing ? "true" : "false"}
      data-motion={motion ? "gsap" : "css"}
      data-mode={mode}
    >
      <div ref={scrimRef} className="gsp-scrim" aria-hidden="true" onClick={() => onClose(true)} />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("dashboard.search.dialogLabel", "Search")}
        onKeyDown={onCardKeyDown}
        onKeyUp={onCardKeyUp}
        onAnimationEnd={onCardAnimationEnd}
        data-glass={motion ? "off" : undefined}
        className="gsp-card border border-border bg-popover/[0.88] text-popover-foreground"
      >
        {isMobile && <div className="gsp-grab text-foreground" aria-hidden="true" />}

        {/* input */}
        <div className="gsp-head border-b border-border">
          <Search className="gsp-head__icon text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={hasRows}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeKey ? optionId(activeKey) : undefined}
            aria-label={t("dashboard.search.dialogLabel", "Search")}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            value={query}
            onChange={onInputChange}
            onKeyDown={onInputKeyDown}
            onFocus={() => {
              if (rootRef.current) rootRef.current.dataset.focus = "true";
            }}
            onBlur={() => {
              if (rootRef.current) rootRef.current.dataset.focus = "false";
            }}
            placeholder={placeholder}
            className="gsp-input caret-primary placeholder:text-muted-foreground"
          />
          {query && (
            <button
              type="button"
              onMouseDown={keepInputFocus}
              onClick={() => {
                dequeue();
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus({ preventScroll: true });
              }}
              aria-label={t("dashboard.search.clear", "Clear search")}
              className="gsp-iconbtn text-muted-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(true)}
            aria-label={isMobile ? undefined : t("dashboard.search.close", "Close search")}
            className="gsp-esc text-muted-foreground"
          >
            {isMobile ? <span className="gsp-cancel">{t("dashboard.search.cancel", "Cancel")}</span> : <Kbd>Esc</Kbd>}
          </button>
          <div className="gsp-ember text-primary" data-on={pending ? "true" : "false"} aria-hidden="true" />
        </div>

        {/* scope */}
        <div ref={chipsRef} className="gsp-chips">
          <div
            ref={chipsInnerRef}
            className="gsp-chips__inner"
            role="radiogroup"
            aria-label={t("dashboard.search.scope", "Search in")}
          >
            {SCOPES.map((s) => {
              const count = chipCounts?.[s];
              return (
                <button
                  key={s}
                  ref={(el) => {
                    chipRefs.current[s] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={scope === s}
                  tabIndex={-1}
                  data-empty={count && count.n === 0 ? "true" : undefined}
                  onMouseDown={keepInputFocus}
                  onClick={() => changeScope(s)}
                  className="gsp-chip text-muted-foreground"
                >
                  {scopeLabel(s)}
                  {count && <span className="gsp-chip__n">{count.text}</span>}
                </button>
              );
            })}
            {/* the highlight: the same chips in the active colours, clipped to a window over the chosen one */}
            <div ref={litRef} className="gsp-chips__lit" aria-hidden="true">
              {SCOPES.map((s) => {
                const count = chipCounts?.[s];
                return (
                  <span key={s} className="gsp-chip gsp-chip--lit bg-popover text-primary">
                    {scopeLabel(s)}
                    {count && <span className="gsp-chip__n">{count.text}</span>}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* body */}
        <div ref={bodyRef} data-lenis-prevent className="gsp-body">
          <div ref={bodyInnerRef} className="gsp-body__inner">
            {hasRows && (
              <div ref={listRef} id={listId} role="listbox" aria-busy={pending} aria-label={t("dashboard.search.dialogLabel", "Search")} className="gsp-list">
                <div ref={lanternRef} className="gsp-lantern" aria-hidden="true">
                  <div className="gsp-lantern__ember text-primary" />
                  <div className="gsp-lantern__pebble" />
                  <div className="gsp-lantern__bar text-primary" />
                </div>

                {sections.map((section) => (
                  <div
                    key={section.id}
                    role="group"
                    aria-labelledby={`${uid}-g-${section.id}`}
                    className="gsp-group"
                    data-kind={section.kind}
                    data-stale={section.kind === "records" && stale ? "true" : undefined}
                  >
                    <div className="gsp-headline bg-popover/90 text-muted-foreground">
                      <span id={`${uid}-g-${section.id}`}>{section.label}</span>
                      {section.count != null && (
                        <span className="gsp-headline__count">
                          {formatCount(section.count, scope === "all" ? RESULTS_PER_CATEGORY : SCOPED_LIMIT)}
                        </span>
                      )}
                      {section.kind === "recent" && (
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseDown={keepInputFocus}
                          onClick={() => {
                            clearRecent();
                            setRecent([]);
                          }}
                          className="gsp-more text-muted-foreground"
                        >
                          {t("dashboard.search.clearRecent", "Clear")}
                        </button>
                      )}
                      {section.more && scope === "all" && section.category && (
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseDown={keepInputFocus}
                          onClick={() => changeScope(section.category as CategoryKey)}
                          className="gsp-more text-primary"
                        >
                          {t("dashboard.search.seeAll", "See all")}
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {section.rows.map((row) => {
                      const index = indexByKey.get(row.key) ?? -1;
                      const isActive = index === active;
                      const tone = TONES[row.tone];
                      const Icon = row.icon;
                      // records are highlighted by the query they were fetched for, sections by what is typed
                      const highlight = row.kind === "record" ? search.q : row.kind === "go" ? (mode === "browse" ? "" : q) : "";
                      return (
                        <Link
                          key={row.key}
                          id={optionId(row.key)}
                          to={row.route}
                          role="option"
                          aria-selected={isActive}
                          tabIndex={-1}
                          draggable={false}
                          data-active={isActive}
                          className="gsp-row"
                          onMouseDown={keepInputFocus /* keep focus in the input */}
                          onPointerMove={(e) => onRowPointerMove(e, index)}
                          onPointerDown={pressRow}
                          onPointerUp={releaseRow}
                          onPointerCancel={releaseRow}
                          onPointerLeave={releaseRow}
                          onClick={(e) => onRowClick(e, row)}
                        >
                          {/* the row's own box is moved by the entrance; the press scales this one */}
                          <span className="gsp-row__in">
                            <span className={cn("gsp-row__icon", tone.bg, tone.color)}>
                              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                            </span>
                            <span className="gsp-row__text">
                              <span className="gsp-row__title">
                                <HighlightedText text={row.title} query={highlight} />
                              </span>
                              {row.meta.length > 0 && (
                                <span className="gsp-row__meta text-muted-foreground">
                                  {row.meta.map((part, i) => (
                                    <span key={`${i}-${part}`}>{part}</span>
                                  ))}
                                </span>
                              )}
                            </span>
                            {row.trailing && <span className="gsp-row__trail">{row.trailing}</span>}
                            <CornerDownLeft className="gsp-row__enter text-muted-foreground" aria-hidden="true" />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {mode === "hint" && (
              <p className={cn("text-center text-sm text-muted-foreground", hasRows ? "gsp-note justify-center" : "px-3 py-8")}>
                {t("dashboard.search.minChars", {
                  defaultValue: "Keep typing ({{min}}+ characters)...",
                  min: MIN_QUERY_LENGTH,
                })}
              </p>
            )}

            {showSkeleton && (
              <div aria-hidden="true">
                {Array.from({ length: hasRows ? 2 : 4 }, (_, i) => (
                  <div key={i} className="gsp-skel">
                    <div className="h-9 w-9 shrink-0 animate-pulse rounded-[10px] bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showNoMatchNote && (
              <p className="gsp-note text-muted-foreground">
                {t("dashboard.search.noRecords", {
                  defaultValue: "No records match “{{q}}”",
                  q,
                  interpolation: { escapeValue: false },
                })}
              </p>
            )}

            {showErrorNote && (
              <div className="gsp-note text-muted-foreground">
                <span>
                  {t("dashboard.search.failedSome", {
                    defaultValue: "Couldn't load {{what}}",
                    what: failedWhat,
                    interpolation: { escapeValue: false },
                  })}
                </span>
                <button
                  type="button"
                  onMouseDown={keepInputFocus}
                  onClick={retry}
                  className="gsp-more text-primary"
                >
                  <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  {t("dashboard.search.retry", "Retry")}
                </button>
              </div>
            )}

            {showEmpty && (
              <div className="gsp-state">
                <span className="gsp-state__icon bg-foreground/[0.06] text-muted-foreground">
                  <SearchX className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="gsp-state__title">
                  {t("dashboard.search.noResults", {
                    defaultValue: "No results for “{{q}}”",
                    q,
                    interpolation: { escapeValue: false },
                  })}
                </p>
                <p className="gsp-state__hint text-muted-foreground">
                  {scope === "all"
                    ? t("dashboard.search.noResultsHint", "Try a name, a family code or an event title.")
                    : t("dashboard.search.noResultsScoped", "Nothing in this section. Try searching everywhere.")}
                </p>
                {scope !== "all" && (
                  <button type="button" onMouseDown={keepInputFocus} onClick={() => changeScope("all")} className="gsp-action">
                    {t("dashboard.search.searchEverywhere", "Search everywhere")}
                  </button>
                )}
              </div>
            )}

            {showErrorState && (
              <div className="gsp-state">
                <span className="gsp-state__icon bg-destructive/10 text-destructive">
                  <CloudOff className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="gsp-state__title">{t("dashboard.search.failedAll", "The search didn't go through")}</p>
                <p className="gsp-state__hint text-muted-foreground">
                  {t("dashboard.search.failedHint", "Check your connection, then try again.")}
                </p>
                <button type="button" onMouseDown={keepInputFocus} onClick={retry} className="gsp-action">
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("dashboard.search.retry", "Retry")}
                </button>
              </div>
            )}

            {mode === "browse" && !hasRows && (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                {t("dashboard.search.idle", "Search families, donors, events and donations.")}
              </p>
            )}

            <div className="sr-only" role="status" aria-live="polite">
              {srStatus}
            </div>
          </div>
        </div>

        {/* key hints (desktop): the keycaps light up as you press them */}
        {!isMobile && (
          <div ref={footRef} className="gsp-foot border-t border-border text-muted-foreground">
            <span className="gsp-hint">
              <span className="gsp-kbds">
                <Kbd k="up">↑</Kbd>
                <Kbd k="down">↓</Kbd>
              </span>
              {t("dashboard.search.hintNavigate", "Navigate")}
            </span>
            <span className="gsp-hint">
              <Kbd k="enter">
                <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
              </Kbd>
              {t("dashboard.search.hintOpen", "Open")}
            </span>
            {rows.some((r) => r.remember) && (
              <span className="gsp-hint">
                <span className="gsp-kbds">
                  <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
                  <Kbd k="enter">
                    <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                  </Kbd>
                </span>
                {t("dashboard.search.hintNewTab", "New tab")}
              </span>
            )}
            <span className="gsp-hint">
              <Kbd k="tab">Tab</Kbd>
              {t("dashboard.search.hintScope", "Scope")}
            </span>
            <span className="gsp-foot__status" aria-hidden="true">
              {footStatus}
            </span>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Pull down to search (phones)
//
// At the very top of a page, a deliberate pull down brings the search up, the way iOS lists give up their
// search field. The pull has to START at the top (a flick that merely lands there does nothing), is
// direction-locked (a sideways swipe never counts), follows the finger with resistance, and opens when it
// is still past the arm point as the finger lifts, or when it is a decisive flick that is already well on
// its way. Past the arm point the pill gives less and less (friction, not a wall). Listeners are passive,
// so the page scrolls exactly as before. The browser's own pull-to-refresh would race the same gesture,
// so it is switched off (overscroll-behavior) while this is active. Opt a region out with
// data-no-pull-search.
//
// What is drawn: with the liquid renderer (liquid-pull.ts) a drop forms at the top edge and the DOM pill
// only carries the text and icon, which appear once the drop has become the field. Without it (reduced
// motion, no WebGL, still loading, context lost) the pill itself comes down: a ring fills around the lens,
// the lens lights where it arms, and "Pull to search" becomes "Release to search".
// ---------------------------------------------------------------------------

/** can a pull that starts on this element begin? Only when nothing on the page is scrolled and nothing else is up. */
function pullAllowed(target: EventTarget | null): boolean {
  const el = target instanceof Element ? target : null;
  if (!el) return false;
  // fields, the mobile drawer (aside), dialogs, and anything that opted out
  if (
    el.closest(
      'input, textarea, select, aside, [contenteditable=""], [contenteditable="true"], [role="dialog"], [aria-modal="true"], [data-no-pull-search]',
    )
  ) {
    return false;
  }
  if (document.body.style.overflow === "hidden" || document.body.classList.contains("modal-scroll-lock")) return false;
  const root = document.scrollingElement ?? document.documentElement;
  if (root.scrollTop > 0 || window.scrollY > 0) return false;
  const main = document.querySelector("main");
  if (main && main.scrollTop > 0) return false;
  for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
    if (n.scrollTop > 0) return false;
  }
  return true;
}

/** the pill's resting box, from layout (it ignores the transform the pill is moved with) */
function slotOf(pill: HTMLElement): Box {
  const cs = getComputedStyle(pill);
  return {
    top: parseFloat(cs.top) || 0,
    left: parseFloat(cs.left) || 0,
    width: pill.offsetWidth,
    height: pill.offsetHeight,
  };
}

function usePullToSearch(
  enabled: boolean,
  pillRef: RefObject<HTMLDivElement | null>,
  scrimRef: RefObject<HTMLDivElement | null>,
  progressRef: RefObject<SVGCircleElement | null>,
  liquidRef: RefObject<LiquidPull | null>,
  onCommit: (from: Box, slot: Box) => void,
  /** a palette is open: a touch must not start a pull, and one that was under way is let go */
  blocked: () => boolean,
) {
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;

  useEffect(() => {
    const pill = pillRef.current;
    const scrim = scrimRef.current;
    const ring = progressRef.current;
    if (!enabled || !pill || !scrim) return;

    const html = document.documentElement;
    const prevHtml = html.style.overscrollBehaviorY;
    const prevBody = document.body.style.overscrollBehaviorY;
    html.style.overscrollBehaviorY = "contain";
    document.body.style.overscrollBehaviorY = "contain";

    let track: {
      id: number;
      x0: number;
      y0: number;
      engaged: boolean;
      armed: boolean;
      travel: number;
      /** last finger sample, for velocity (smoothed) */
      y: number;
      t: number;
      v: number;
      /** how far the pill has been pulled (after resistance) */
      offset: number;
      /** the drop, when WebGL is drawing it */
      liquid: LiquidPull | null;
    } | null = null;
    let lastTravel = 0;
    let settleTimer = 0;

    // Fallback (no liquid): the pill slides in from above the screen and is in its slot once the pull has
    // gone `travel`; beyond that it keeps going a little (`over`). Written straight onto the elements:
    // no state, no re-render per touchmove.
    const paint = (offset: number, travel: number) => {
      const p = Math.min(1, offset / travel);
      const over = Math.max(0, offset - travel);
      pill.style.transform = `translate3d(0, ${-travel * (1 - p) + over}px, 0) scale(${0.94 + 0.06 * p})`;
      pill.style.opacity = String(Math.min(1, p * 1.8));
      scrim.style.opacity = String(p);
      if (ring) ring.style.strokeDashoffset = String(1 - p);
    };

    const hide = (instant: boolean) => {
      window.clearTimeout(settleTimer);
      const ms = instant || reducedMotion() ? 0 : 220;
      const done = () => {
        pill.style.visibility = "hidden";
        scrim.style.visibility = "hidden";
        pill.style.transition = "";
        scrim.style.transition = "";
        pill.dataset.armed = "false";
        delete pill.dataset.liquid;
        if (ring) ring.style.strokeDashoffset = "1";
      };
      pill.style.transition = ms ? `transform ${ms}ms ${DRAWER_EASE}, opacity 150ms ease` : "none";
      scrim.style.transition = ms ? `opacity ${ms}ms ease` : "none";
      pill.style.transform = `translate3d(0, ${-lastTravel}px, 0) scale(0.94)`;
      pill.style.opacity = "0";
      scrim.style.opacity = "0";
      if (ms) settleTimer = window.setTimeout(done, ms + 30);
      else done();
    };

    const onStart = (e: TouchEvent) => {
      if (track && e.touches.length > 1) {
        // a second finger ends the pull
        const wasEngaged = track.engaged;
        track.liquid?.cancel();
        track = null;
        if (wasEngaged) hide(false);
        return;
      }
      if (blockedRef.current() || e.touches.length !== 1 || !pullAllowed(e.target)) return;
      const t = e.touches[0];
      lastTravel = (parseFloat(getComputedStyle(pill).top) || 0) + pill.offsetHeight + 8;
      track = {
        id: t.identifier,
        x0: t.clientX,
        y0: t.clientY,
        engaged: false,
        armed: false,
        travel: lastTravel,
        y: t.clientY,
        t: e.timeStamp,
        v: 0,
        offset: 0,
        liquid: null,
      };
    };

    const onMove = (e: TouchEvent) => {
      if (!track) return;
      if (e.touches.length > 1) return;
      const t = Array.from(e.touches).find((x) => x.identifier === track?.id);
      if (!t) return;
      const dx = t.clientX - track.x0;
      const dy = t.clientY - track.y0;

      if (!track.engaged) {
        // upward or sideways is a scroll or a swipe, not a pull: leave it alone
        if (dy < -PULL_SLOP_PX || (Math.abs(dx) > PULL_SLOP_PX && Math.abs(dx) > Math.abs(dy))) {
          track = null;
          return;
        }
        if (dy <= PULL_SLOP_PX || dy < Math.abs(dx) * 1.2) return;
        track.engaged = true;
        track.y = t.clientY;
        track.t = e.timeStamp;
        window.clearTimeout(settleTimer);

        const slot = slotOf(pill);
        track.travel = slot.top + slot.height + 8;
        lastTravel = track.travel;
        const liquid = liquidRef.current;
        track.liquid = liquid && !reducedMotion() && liquid.begin(slot, window.innerWidth) ? liquid : null;

        pill.style.visibility = "visible";
        scrim.style.visibility = "visible";
        pill.style.transition = "none";
        scrim.style.transition = "none";
        if (track.liquid) {
          // the drop is the surface; the pill only carries its text and icon
          pill.dataset.liquid = "true";
          pill.style.opacity = "1";
          pill.style.transform = "translate3d(0, 0, 0)";
        } else {
          delete pill.dataset.liquid;
        }
      }

      // finger velocity, smoothed: a quick flick should not need the whole distance
      const dtv = e.timeStamp - track.t;
      if (dtv > 0) track.v = 0.7 * ((t.clientY - track.y) / dtv) + 0.3 * track.v;
      track.y = t.clientY;
      track.t = e.timeStamp;

      // resistance: the pill gives less than the finger does, and less again past its slot
      const raw = Math.max(0, (dy - PULL_SLOP_PX) * PULL_RESIST);
      const offset = Math.min(
        raw <= track.travel ? raw : track.travel + (raw - track.travel) * PULL_OVERSHOOT,
        track.travel + PULL_OVERSHOOT_MAX_PX,
      );
      track.offset = offset;

      // a little hysteresis, so hovering on the line does not flicker the hint
      const armed = track.armed ? offset >= track.travel * 0.9 : offset >= track.travel;
      if (armed !== track.armed) {
        track.armed = armed;
        pill.dataset.armed = armed ? "true" : "false";
        if (armed) haptic("arm"); // a tick where the platform has one (Android)
      }

      if (track.liquid) {
        scrim.style.opacity = String(Math.min(1, offset / track.travel));
        track.liquid.pull(offset, track.travel, t.clientX, armed);
      } else {
        paint(offset, track.travel);
      }
    };

    const onEnd = (e: TouchEvent) => {
      const cur = track;
      track = null;
      if (!cur || !cur.engaged) return;
      if (blockedRef.current()) {
        // a palette opened some other way while the finger was down
        cur.liquid?.cancel();
        hide(false);
        return;
      }
      // a finger that paused before it lifted has no velocity worth acting on
      const v = e.timeStamp - cur.t > 80 ? 0 : cur.v;
      const flick = v > PULL_FLICK_PX_PER_MS && cur.offset >= cur.travel * PULL_FLICK_MIN_FRAC;
      if (e.type === "touchend" && (cur.armed || flick)) {
        // the sheet grows out of the drop as it is right now (or out of the pill, in its slot)
        const slot = slotOf(pill);
        let from: Box;
        if (cur.liquid) {
          from = cur.liquid.box();
          cur.liquid.commit();
        } else {
          pill.style.transition = "none";
          pill.style.transform = "translate3d(0, 0, 0)";
          from = slot;
        }
        hide(true);
        haptic("commit");
        commitRef.current(from, slot);
        return;
      }
      cur.liquid?.cancel();
      hide(false);
    };

    document.addEventListener("touchstart", onStart, { passive: true, capture: true });
    document.addEventListener("touchmove", onMove, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart, { capture: true });
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
      window.clearTimeout(settleTimer);
      html.style.overscrollBehaviorY = prevHtml;
      document.body.style.overscrollBehaviorY = prevBody;
    };
  }, [enabled, pillRef, scrimRef, progressRef, liquidRef]);
}

// ---------------------------------------------------------------------------
// Header trigger
// ---------------------------------------------------------------------------
interface GlobalSearchBarProps {
  className?: string;
}

interface Session {
  /** a new id remounts the palette, so a reopen never inherits the last session's text */
  id: number;
  closing: boolean;
  via: Via;
  /** set when the sheet grows out of a pill: the box it started from */
  from: Box | null;
  /** after a pull: the pill's resting slot, which the sheet folds back into */
  slot: Box | null;
}

let sessionCounter = 0;
const newSession = (via: Via = "key", from: Box | null = null, slot: Box | null = null): Session => ({
  id: ++sessionCounter,
  closing: false,
  via,
  from,
  slot,
});

const GlobalSearchBar = ({ className = "" }: GlobalSearchBarProps) => {
  const { t } = useTranslation();
  const [session, setSession] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasLive = useRef(false);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const pillRef = useRef<HTMLDivElement>(null);
  const pullScrimRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<SVGCircleElement>(null);
  const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
  const probeSurfaceRef = useRef<HTMLSpanElement>(null);
  const probeAccentRef = useRef<HTMLSpanElement>(null);
  const probeForegroundRef = useRef<HTMLSpanElement>(null);
  const liquidRef = useRef<LiquidPull | null>(null);
  /** on screen and answering. False while it fades out, so focus can go back at once */
  const live = session !== null && !session.closing;

  /** keyboard and "/": no box to grow out of */
  const openPalette = useCallback(() => {
    liquidRef.current?.stop();
    setSession((s) => (s && !s.closing ? s : newSession()));
  }, []);
  /** a tap on the header pill: on phones the sheet grows out of it (and folds back into it) */
  const openFromTrigger = useCallback(() => {
    liquidRef.current?.stop();
    const from = isMobile ? rectOf(triggerRef.current) : null;
    setSession((s) => (s && !s.closing ? s : from ? newSession("trigger", from) : newSession()));
  }, [isMobile]);
  const closePalette = useCallback(
    (animated: boolean) => setSession((s) => (!s ? s : animated ? (s.closing ? s : { ...s, closing: true }) : null)),
    [],
  );
  const finishClose = useCallback(() => setSession((s) => (s && s.closing ? null : s)), []);

  /** where the sheet folds back to: the header pill as it is now, or the slot the pulled drop settled in */
  const getOrigin = useCallback((): Box | null => {
    const s = sessionRef.current;
    if (!s) return null;
    return s.via === "trigger" ? rectOf(triggerRef.current) : s.slot;
  }, []);

  // The liquid renderer: created once, on idle, on touch-sized screens that allow motion. It is Three.js,
  // so it is a dynamic import (a separate chunk, never on the way to first paint). If anything about it
  // fails, the pull simply uses the DOM pill. It lives for as long as this component does.
  useEffect(() => {
    if (!isMobile || reducedMotion()) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    const canvas = liquidCanvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let created: LiquidPull | null = null;

    const boot = () => {
      import("./liquid_pull")
        .then(({ createLiquidPull }) =>
          createLiquidPull({
            canvas,
            probes: {
              surface: probeSurfaceRef.current,
              accent: probeAccentRef.current,
              foreground: probeForegroundRef.current,
            },
            // the pill's text and icon ride with the drop
            onPillOffset: (dy) => {
              const pill = pillRef.current;
              if (pill && pill.dataset.liquid === "true") pill.style.transform = `translate3d(0, ${dy}px, 0)`;
            },
            onLost: () => {
              liquidRef.current = null;
            },
            onRestored: () => {
              liquidRef.current = created;
            },
          }),
        )
        .then((lp) => {
          if (cancelled) {
            lp?.dispose();
            return;
          }
          created = lp;
          liquidRef.current = lp;
        })
        .catch(() => {
          /* the DOM pill is the fallback */
        });
    };

    let handle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";
    if (hasIdle) handle = window.requestIdleCallback(boot, { timeout: 2500 });
    else handle = window.setTimeout(boot, 800);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      created?.dispose();
      liquidRef.current = null;
    };
  }, [isMobile]);

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      // Cmd/Ctrl+K toggles the palette from anywhere
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSession((s) => (s && !s.closing ? { ...s, closing: true } : newSession()));
        return;
      }
      // "/" opens it, unless you are typing somewhere or another dialog is up
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented) {
        if (isEditableTarget(e.target)) return;
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        e.preventDefault();
        openPalette();
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [openPalette]);

  // give focus back to the trigger the moment the palette starts to leave, not once it has left
  useEffect(() => {
    if (!live && wasLive.current) triggerRef.current?.focus({ preventScroll: true });
    wasLive.current = live;
  }, [live]);

  // Pull down at the very top of a page (phones): see usePullToSearch. It stays attached for as long as the
  // bar is mounted (it ignores touches while a palette is open) instead of being torn down and rebuilt,
  // and its overscroll-behavior writes on <html> and <body>, on every open and close. flushSync because iOS
  // only raises the keyboard for a focus() made inside the gesture's own event, and the palette focuses its
  // field as it mounts.
  const commitPull = useCallback(
    (from: Box, slot: Box) => flushSync(() => setSession(newSession("pull", from, slot))),
    [],
  );
  const paletteOpen = useCallback(() => sessionRef.current !== null, []);
  usePullToSearch(isMobile, pillRef, pullScrimRef, progressRef, liquidRef, commitPull, paletteOpen);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openFromTrigger}
        aria-haspopup="dialog"
        aria-expanded={live}
        aria-keyshortcuts="Control+K Meta+K /"
        aria-label={t("dashboard.search.open", "Search")}
        className={cn(
          "flex h-9 w-28 items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 text-left ring-1 ring-inset ring-foreground/[0.08] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-[background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full touch-manipulation select-none",
          className,
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          <span className="md:hidden">{t("dashboard.search.mobileTrigger", "Search")}</span>
          <span className="hidden md:inline">
            {t("dashboard.header.searchPlaceholder", "Search families, donors, events...")}
          </span>
        </span>
        <span className="hidden shrink-0 items-center gap-1 lg:inline-flex" aria-hidden="true">
          <Kbd>{IS_MAC ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      {session && (
        <SearchPalette
          key={session.id}
          closing={session.closing}
          via={session.via}
          from={session.from}
          getOrigin={getOrigin}
          onClose={closePalette}
          onExited={finishClose}
        />
      )}

      {/* the pull layer stays mounted on phones (hidden): the renderer and its canvas live as long as the
          bar does, instead of being rebuilt every time the palette closes. Order matters: the scrim, then
          the drop, then the pill's text, all under the palette (z-index 100). */}
      {isMobile &&
        createPortal(
          <>
            <div ref={pullScrimRef} className="gsp-pull-scrim" aria-hidden="true" />
            <canvas ref={liquidCanvasRef} className="gsp-pull-liquid" aria-hidden="true" />
            <div ref={pillRef} className="gsp-pull-pill bg-popover text-muted-foreground" aria-hidden="true">
              <span className="gsp-pull-pill__icon">
                <svg className="gsp-pull-pill__progress text-primary" viewBox="0 0 32 32" fill="none">
                  <circle ref={progressRef} cx="16" cy="16" r="14.5" pathLength={1} />
                </svg>
                <Search className="h-5 w-5" />
                <Search className="gsp-pull-pill__lit h-5 w-5 text-primary" />
              </span>
              <span className="gsp-pull-pill__label">
                <span className="gsp-pull-pill__hint" data-for="pull">
                  {t("dashboard.search.pullHint", "Pull to search")}
                </span>
                <span className="gsp-pull-pill__hint text-foreground" data-for="release">
                  {t("dashboard.search.releaseHint", "Release to search")}
                </span>
              </span>
              <span className="gsp-pull-pill__ring text-primary" />
            </div>
            {/* the theme's own colours, read by the renderer when a pull starts */}
            <span ref={probeSurfaceRef} className="gsp-probe bg-popover" aria-hidden="true" />
            <span ref={probeAccentRef} className="gsp-probe text-primary" aria-hidden="true" />
            <span ref={probeForegroundRef} className="gsp-probe text-foreground" aria-hidden="true" />
          </>,
          document.body,
        )}
    </>
  );
};

export default GlobalSearchBar;