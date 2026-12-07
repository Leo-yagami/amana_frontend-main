// import React, { useState, useRef, useLayoutEffect, useCallback, useMemo, useEffect } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Button } from "@/components/ui/button";
// import {
//   Plus, Search, Mail, Phone, Edit, Trash2, Users,
//   TrendingUp, Activity, ChevronLeft, ChevronRight,
//   Building2, Globe, UserCheck, Landmark, X, SlidersHorizontal, Loader2,
// } from "lucide-react";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuCheckboxItem,
//   DropdownMenuTrigger,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
// } from "@/components/ui/dropdown-menu";
// import { Skeleton } from "@/components/ui/skeleton";
// import { cn } from "@/lib/utils";
// import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
// import { donorApi, dashboardApi, donationApi } from "@/services/api.service";
// import { useToast } from "@/hooks/use-toast";
// import type { Donor } from "@/types/api";
// import gsap from "gsap";
// import { useHybridPaginationState, resolveInitialMode } from "@/hooks/useHybridPagination";
// import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
// import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
// // import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";
// import { StreamSentinel } from "@/components/dashboard/pagination/StreamSentinel1";
// // import {
// //   useStreamPagination,
// //   buildStreamList,
// //   findScrollParent,
// //   usePrefersReducedMotion,
// // } from "@/hooks/useStreamPagination";
// import {
//   useStreamPagination,
//   buildStreamList,
//   findScrollParent,
//   usePrefersReducedMotion,
//   useStableTotal,
// } from "@/hooks/useStreamPagination";
// import { useDebouncedValue } from "@/hooks/useDebouncedValue";
// import { hasActiveDonorFilters } from "@/utils/donorFilters";

// // ─── Constants ───────────────────────────────────────────────────────────────

// const DONOR_TYPES = ["Individual", "Corporate", "Foundation", "Organization", "Embassy"] as const;

// const TYPE_CFG: Record<string, { cls: string; Icon: typeof Users; label: string }> = {
//   Individual:   { cls: "text-sky-400 bg-sky-400/10 border-sky-400/20",       Icon: UserCheck,  label: "Individual" },
//   Corporate:    { cls: "text-violet-400 bg-violet-400/10 border-violet-400/20", Icon: Building2,  label: "Corporate" },
//   Foundation:   { cls: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", Icon: Landmark,  label: "Foundation" },
//   Organization: { cls: "text-amber-400 bg-amber-400/10 border-amber-400/20",  Icon: Globe,      label: "Organization" },
//   Embassy:      { cls: "text-rose-400 bg-rose-400/10 border-rose-400/20",    Icon: Landmark,   label: "Embassy" },
// };

// const AVATAR_PALETTE = [
//   "from-teal-500/30 to-teal-600/20 text-teal-300",
//   "from-violet-500/30 to-violet-600/20 text-violet-300",
//   "from-sky-500/30 to-sky-600/20 text-sky-300",
//   "from-amber-500/30 to-amber-600/20 text-amber-300",
//   "from-rose-500/30 to-rose-600/20 text-rose-300",
//   "from-emerald-500/30 to-emerald-600/20 text-emerald-300",
// ];

// const fmtDate = (d: string) =>
//   new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

// const fmtCurrency = (n: number) =>
//   new Intl.NumberFormat("en-US", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(n);

// const initials = (name: string) =>
//   name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

// const avatarGradient = (name: string) =>
//   AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];

// // ─── Skeleton card ────────────────────────────────────────────────────────────

// const DonorCardSkeleton = () => (
//   <div className="bg-background/20 border border-border/15 rounded-2xl p-5 space-y-4">
//     <div className="flex items-center gap-4">
//       <Skeleton className="h-12 w-12 rounded-2xl shrink-0" />
//       <div className="flex-1 space-y-2">
//         <Skeleton className="h-4 w-36 rounded-full" />
//         <Skeleton className="h-3 w-20 rounded-full" />
//       </div>
//       <Skeleton className="h-5 w-20 rounded-full" />
//     </div>
//     <div className="space-y-2">
//       <Skeleton className="h-3 w-48 rounded-full" />
//       <Skeleton className="h-3 w-36 rounded-full" />
//     </div>
//     <div className="flex items-center justify-between pt-3 border-t border-border/10">
//       <Skeleton className="h-3 w-24 rounded-full" />
//       <div className="flex gap-1.5">
//         <Skeleton className="h-7 w-7 rounded-lg" />
//         <Skeleton className="h-7 w-7 rounded-lg" />
//         <Skeleton className="h-7 w-7 rounded-lg" />
//       </div>
//     </div>
//   </div>
// );

// // ─── Stat chip ────────────────────────────────────────────────────────────────

// const StatChip = ({
//   label,
//   value,
//   icon: Icon,
//   accent,
// }: {
//   label: string;
//   value: string | number;
//   icon: typeof Users;
//   accent: string;
// }) => (
//   <div className="stat-chip flex items-center gap-3 bg-background/25 border border-border/20 rounded-2xl px-4 py-3">
//     <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", accent)}>
//       <Icon className="w-4 h-4" />
//     </div>
//     <div className="min-w-0">
//       <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 leading-none mb-1">{label}</p>
//       <p className="text-lg font-bold leading-none truncate">{value}</p>
//     </div>
//   </div>
// );

// // ─── Empty state ──────────────────────────────────────────────────────────────

// const EmptyState = ({ query, onClear }: { query: string; onClear: () => void }) => (
//   <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
//     <div className="w-16 h-16 rounded-2xl bg-background/25 border border-border/15 flex items-center justify-center">
//       <Users className="w-7 h-7 text-muted-foreground/30" />
//     </div>
//     <div className="text-center">
//       <p className="text-base font-semibold text-foreground/70">
//         {query ? `No donors matching "${query}"` : "No donors yet"}
//       </p>
//       <p className="text-sm text-muted-foreground/50 mt-1">
//         {query ? "Try adjusting your search or filters" : "Add your first donor to get started"}
//       </p>
//     </div>
//     {query && (
//       <Button variant="plain" size="sm" className="form-btn-cancel rounded-xl h-9 px-3.5 text-xs touch-manipulation" onClick={onClear}>
//         <X className="w-3.5 h-3.5 mr-1.5" /> Clear search
//       </Button>
//     )}
//   </div>
// );

// // ─── Donor card ───────────────────────────────────────────────────────────────

// const DonorCard = ({
//   donor,
//   onEdit,
//   onDelete,
//   onRecordDonation,
//   onClick,
// }: {
//   donor: Donor;
//   onEdit: (e: React.MouseEvent) => void;
//   onDelete: (e: React.MouseEvent) => void;
//   onRecordDonation: (e: React.MouseEvent) => void;
//   onClick: () => void;
// }) => {
//   const typeCfg = TYPE_CFG[donor.donorType] || TYPE_CFG.Individual;
//   const TypeIcon = typeCfg.Icon;

//   return (
//     <div
//       role="button"
//       tabIndex={0}
//       onKeyDown={(e) => {
//         if (e.key === "Enter" || e.key === " ") {
//           e.preventDefault();
//           onClick();
//         }
//       }}
//       className="donor-card donor-card-surface group relative bg-background/20 border border-border/15 rounded-2xl p-5 cursor-pointer
//         transition-colors duration-200 ease-out overflow-hidden touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
//       onClick={onClick}
//     >
//       {/* Hover glow (pointer devices only via .donor-card-glow) */}
//       <div className="donor-card-glow absolute inset-0 bg-gradient-to-br from-[#0D9488]/4 via-transparent to-[#8B5CF6]/4 pointer-events-none rounded-2xl" />

//       {/* Top row: avatar + name + badge */}
//       <div className="relative flex items-start gap-3.5 mb-4">
//         <div className="relative shrink-0">
//           <Avatar className="h-12 w-12 rounded-2xl ring-1 ring-border/20">
//             <AvatarImage src={(donor as any).avatar || undefined} className="rounded-2xl object-cover" />
//             <AvatarFallback
//               className={cn(
//                 "rounded-2xl bg-gradient-to-br text-sm font-bold",
//                 avatarGradient(donor.name),
//               )}
//             >
//               {initials(donor.name)}
//             </AvatarFallback>
//           </Avatar>
//           {/* Activity dot */}
//           {(donor as any).activityStatus === "active" && (
//             <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background" />
//           )}
//         </div>

//         <div className="flex-1 min-w-0 pt-0.5">
//           <h3 className="font-semibold text-sm leading-tight truncate pr-2">{donor.name}</h3>
//           <p className="text-[11px] text-muted-foreground/60 font-mono mt-0.5">{donor.donorCode}</p>
//         </div>

//         <span
//           className={cn(
//             "shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide mt-0.5",
//             typeCfg.cls,
//           )}
//         >
//           <TypeIcon className="w-2.5 h-2.5" aria-hidden />
//           {typeCfg.label}
//         </span>
//       </div>

//       {/* Contact info */}
//       <div className="relative space-y-1.5 mb-4">
//         {donor.email && (
//           <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
//             <Mail className="w-3.5 h-3.5 shrink-0 text-muted-foreground/40" aria-hidden />
//             <span className="truncate">{donor.email}</span>
//           </div>
//         )}
//         {donor.phone && (
//           <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
//             <Phone className="w-3.5 h-3.5 shrink-0 text-muted-foreground/40" aria-hidden />
//             <span className="truncate">{donor.phone}</span>
//           </div>
//         )}
//         {!donor.email && !donor.phone && (
//           <p className="text-xs text-muted-foreground/30 italic">No contact info</p>
//         )}
//       </div>

//       {/* Footer: date + actions */}
//       <div className="relative flex items-center justify-between pt-3.5 border-t border-border/10">
//         <div>
//           <p className="text-[10px] text-muted-foreground/40 uppercase tracking-wide font-semibold mb-0.5">Registered</p>
//           <p className="text-xs font-medium text-muted-foreground/70">{fmtDate((donor as any).registeredAt)}</p>
//         </div>

//         {/* Action buttons — stop propagation so card click doesn't fire; comfortable touch targets on mobile */}
//         <div className="flex items-center gap-1.5 md:gap-1 actions-area" onClick={(e) => e.stopPropagation()}>
//           <button
//             type="button"
//             data-intent="donate"
//             onClick={onRecordDonation}
//             title="Record donation"
//             className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
//             aria-label="Record donation"
//           >
//             <Plus className="w-4 h-4 md:w-3.5 md:h-3.5" />
//           </button>
//           <button
//             type="button"
//             data-intent="edit"
//             onClick={onEdit}
//             title="Edit donor"
//             className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
//             aria-label="Edit donor"
//           >
//             <Edit className="w-4 h-4 md:w-3.5 md:h-3.5" />
//           </button>
//           <button
//             type="button"
//             data-intent="delete"
//             onClick={onDelete}
//             title="Delete donor"
//             className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
//             aria-label="Delete donor"
//           >
//             <Trash2 className="w-4 h-4 md:w-3.5 md:h-3.5" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Main ─────────────────────────────────────────────────────────────────────

// const Donors1 = () => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const [searchParams, setSearchParams] = useSearchParams();
//   const { toast } = useToast();
//   const queryClient = useQueryClient();

//   // Read initial filter & pagination state from URL params
//   const initialTypes = useMemo(() => {
//     const raw = searchParams.get("types") || searchParams.get("donorType");
//     if (!raw) return [];
//     return raw.split(",").map((s) => s.trim()).filter(Boolean);
//   }, []);

//   // const initialPage = useMemo(() => {
//   //   if (searchParams.get("mode") === "paged") {
//   //     const p = parseInt(searchParams.get("page") || "1", 10);
//   //     return isNaN(p) || p < 1 ? 1 : p;
//   //   }
//   //   return 1;
//   // }, [searchParams]);

//   const initialSearch = useMemo(() => {
//     return searchParams.get("search") || "";
//   }, []);

//   const [searchQuery, setSearchQuery] = useState(initialSearch);
//   const [activeSearch, setActiveSearch] = useState(initialSearch);
//   const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

//   // Clean up debounce timer on unmount
//   useEffect(() => {
//     return () => {
//       if (debounceTimerRef.current) {
//         clearTimeout(debounceTimerRef.current);
//       }
//     };
//   }, []);

//   // const [page, setPage] = useState(initialPage);
//   // The pagination hook owns ?page= and ?mode=; every fresh load starts at page 1
//   const [page, setPage] = useState(1);
//   const [limit] = useState(6);
//   const [activeTypes, setActiveTypes] = useState<string[]>(initialTypes);
//   const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
//   const [donorToDelete, setDonorToDelete] = useState<Donor | null>(null);
//   const [isDeleting, setIsDeleting] = useState(false);

//   const gridRef = useRef<HTMLDivElement>(null);
//   const statsRef = useRef<HTMLDivElement>(null);
//   const headerRef = useRef<HTMLDivElement>(null);
//   const searchInputRef = useRef<HTMLInputElement>(null);

//   // Track our own URL writes so echoing searchParams never overwrites ongoing typing
//   const lastSyncedUrlRef = useRef({
//     search: initialSearch.trim(),
//     types: [...initialTypes].sort().join(","),
//   });

//   // Keep state in sync if browser back/forward buttons are used
//   useEffect(() => {
//     const raw = searchParams.get("types") || searchParams.get("donorType");
//     const parsedTypes = raw ? raw.split(",").map((s) => s.trim()).filter(Boolean) : [];
//     const parsedTypesStr = [...parsedTypes].sort().join(",");
//     const parsedSearch = (searchParams.get("search") || "").trim();

//     if (parsedTypesStr !== lastSyncedUrlRef.current.types) {
//       lastSyncedUrlRef.current.types = parsedTypesStr;
//       setActiveTypes(parsedTypes);
//     }
//     if (parsedSearch !== lastSyncedUrlRef.current.search) {
//       lastSyncedUrlRef.current.search = parsedSearch;
//       setSearchQuery(parsedSearch);
//       setActiveSearch(parsedSearch);
//     }
//   }, [searchParams]);

//   // ── Queries ────────────────────────────────────────────────────────────────

//   const fetchDonorsPage = useCallback(async (p: number) => {
//     const params: any = { search: activeSearch, page: p, limit };
//     if (activeTypes.length > 0) {
//       params.donorType = activeTypes.join(",");
//     }
//     const response = await donorApi.getAll(params);
//     return Array.isArray(response?.data) ? response.data[0] : response?.data;
//   }, [activeSearch, limit, activeTypes]);

//   // const { data: donorsData, isLoading, isFetching } = useQuery({
//   const { data: donorsData, isLoading, isFetching, isPlaceholderData, isError: isPageError, refetch: refetchPage } = useQuery({
//     queryKey: ["donors", { search: activeSearch, page, limit, donorTypes: [...activeTypes].sort().join(",") }],
//     queryFn: () => fetchDonorsPage(page),
//     placeholderData: resolveInitialMode(searchParams.get("mode")) === "paged" ? keepPreviousData : undefined,
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//     refetchOnWindowFocus: false,
//   });

//   const { data: overview } = useQuery({
//     queryKey: ["dashboard", "overview"],
//     queryFn: async () => {
//       const response = await dashboardApi.getOverview();
//       return response.data;
//     },
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//     refetchOnWindowFocus: false,
//   });

//   const { data: pledgedDonations } = useQuery({
//     queryKey: ["donations", "pledged", "stats"],
//     queryFn: async () => {
//       const response = await donationApi.getAll({ page: 1, limit: 10000, status: "pledged" });
//       return response?.data[0]?.data || [];
//     },
//     staleTime: 30 * 1000,
//   });

//   const promisedAmount = pledgedDonations
//     ?.filter((d: any) => d.donationType === "monetary")
//     ?.reduce((sum: number, d: any) => sum + Number(d.amount || 0), 0) || 0;

//   const totalDonated = (overview?.donations?.totalAmount || 0) - promisedAmount;

//   const pagination = donorsData?.pagination;
//   // const totalCount = pagination?.total || 0;
//   const scopeKey = useMemo(
//     () => JSON.stringify({ search: activeSearch, types: [...activeTypes].sort() }),
//     [activeSearch, activeTypes]
//   );
//   // Keep the last known total while a page is in flight (the live value reads 0 between pages)
//   const totalCount = useStableTotal(pagination?.total, scopeKey);

//   const reducedMotion = usePrefersReducedMotion();

//   /* ── Hybrid Pagination Engine (Stream ⇄ Paged) ────────────────────────── */
//   const {
//     mode: paginationMode,
//     setMode: setPaginationMode,
//     activePage,
//     setActivePage,
//     totalPages,
//     jumpToPage,
//   } = useHybridPaginationState({
//     totalCount,
//     limit,
//     syncUrl: true,
//     // onPageChange: (newPage) => {
//     //   setPage(newPage);
//     //   syncUrl(activeTypes, newPage, searchQuery);
//     // },
//     onPageChange: (newPage) => setPage(newPage),
//   });

//   // const [streamPages, setStreamPages] = useState<Record<number, Donor[]>>({});
//   // const [isLoadingMore, setIsLoadingMore] = useState(false);

//   // const handleLoadMore = useCallback(() => {
//   //   if (isLoadingMore || isFetching || activePage >= totalPages) return;
//   //   setIsLoadingMore(true);
//   //   jumpToPage(activePage + 1);
//   // }, [isLoadingMore, isFetching, activePage, totalPages, jumpToPage]);

//   // useEffect(() => {
//   //   if (donorsData?.data && paginationMode === "stream") {
//   //     setStreamPages((prev) => ({
//   //       ...prev,
//   //       [page]: donorsData.data,
//   //     }));
//   //     setIsLoadingMore(false);
//   //   }
//   // }, [donorsData?.data, page, paginationMode]);

//   // // Reset stream accumulated pages when query filters change
//   // const filterKey = `${searchQuery}-${activeTypes.join(",")}`;
//   // useEffect(() => {
//   //   setStreamPages({});
//   //   setIsLoadingMore(false);
//   // }, [filterKey]);

//   // const donors = useMemo(() => {
//   //   if (paginationMode === "paged") {
//   //     return donorsData?.data || [];
//   //   }
//   //   const pageKeys = Object.keys(streamPages)
//   //     .map(Number)
//   //     .sort((a, b) => a - b);
//   //   if (pageKeys.length === 0) {
//   //     return donorsData?.data || [];
//   //   }
//   //   return pageKeys.flatMap((p) => streamPages[p] || []);
//   // }, [paginationMode, donorsData?.data, streamPages]);

//   // const scopeKey = useMemo(
//   //   () => JSON.stringify({ search: activeSearch, types: [...activeTypes].sort() }),
//   //   [activeSearch, activeTypes]
//   // );

//   const stream = useStreamPagination<Donor>({
//     mode: paginationMode,
//     activePage,
//     setActivePage,
//     totalPages,
//     jumpToPage,
//     fetchPage: page,
//     pageRows: donorsData?.data,
//     isFetching,
//     isPlaceholderData,
//     scopeKey,
//     scrollOnScopeChange: false,
//     setFetchPage: setPage,
//     loadPage: async (p) => {
//       const res: any = await queryClient.fetchQuery({
//         queryKey: ["donors", { search: activeSearch, page: p, limit, donorTypes: [...activeTypes].sort().join(",") }],
//         queryFn: () => fetchDonorsPage(p),
//         staleTime: 5 * 60 * 1000,
//       });
//       return res?.data || [];
//     },
//     getScroller: () => findScrollParent(gridRef.current), // null = the window scrolls
//     reducedMotion,
//     isError: isPageError,
//     retry: () => refetchPage(),
//     onLoadError: () =>
//       toast({ title: "Error", description: "Could not load that page", variant: "destructive" }),
//   });

//   // Scroll position drives the dial in stream mode
//   useEffect(() => {
//     const target: HTMLElement | Window = findScrollParent(gridRef.current) ?? window;
//     target.addEventListener("scroll", stream.trackScroll, { passive: true });
//     return () => target.removeEventListener("scroll", stream.trackScroll);
//   }, [stream.trackScroll]);

//   const { items: donors, pageStartAt } = useMemo(
//     () => buildStreamList(stream.batches),
//     [stream.batches]
//   );

//   // ── GSAP animations ────────────────────────────────────────────────────────

//   // Header + stats fade on mount
//   useLayoutEffect(() => {
//     if (!headerRef.current || !statsRef.current) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       gsap.fromTo(
//         headerRef.current,
//         { opacity: 0, y: -6 },
//         { opacity: 1, y: 0, duration: 0.22, ease: "power3.out", clearProps: "opacity,transform" },
//       );
//       gsap.fromTo(
//         statsRef.current!.querySelectorAll(".stat-chip"),
//         { opacity: 0, y: 8, scale: 0.985 },
//         {
//           opacity: 1,
//           y: 0,
//           scale: 1,
//           duration: 0.24,
//           stagger: 0.04,
//           ease: "power3.out",
//           delay: 0.05,
//           clearProps: "opacity,transform",
//         },
//       );
//     });
//     return () => mm.revert();
//   }, []);

//   // Grid card stagger whenever data changes
//     // Grid card stagger: only cards that haven't revealed yet. Stream mode ignores the page.
//   const revealScope = [paginationMode === "paged" ? page : "stream", scopeKey].join("|");

//   useLayoutEffect(() => {
//   //   if (!gridRef.current || isLoading) return;
//   //   const dataKey = JSON.stringify(donorsData?.data?.map((d: any) => d._id));
//   //   if (dataKey === prevDataKey.current) return;
//   //   prevDataKey.current = dataKey;

//   //   const mm = gsap.matchMedia();
//   //   mm.add("(prefers-reduced-motion: no-preference)", () => {
//   //     const cards = Array.from(gridRef.current!.querySelectorAll(".donor-card"));
//   //     let targetCards = cards;
//   //     if (paginationMode === "stream" && activePage > 1) {
//   //       targetCards = cards.slice((activePage - 1) * limit);
//   //     }
//   //     if (targetCards.length === 0) return;

//   //     gsap.fromTo(
//   //       targetCards,
//   //       { opacity: 0, scale: 0.92, y: 16 },
//   //       {
//   //         opacity: 1,
//   //         scale: 1,
//   //         y: 0,
//   //         duration: 0.4,
//   //         stagger: { each: 0.06, from: "start", grid: "auto" },
//   //         ease: "back.out(1.4)",
//   //         overwrite: "auto",
//   //       },
//   //     );
//   //   });
//   //   return () => mm.revert();
//   // }, [donorsData, isLoading, paginationMode, activePage, limit]);

//       if (!gridRef.current || isLoading || donors.length === 0) return;
//     if (isPlaceholderData) return; // skip reveal on stale placeholder data
//     const cards = Array.from(gridRef.current.querySelectorAll<HTMLElement>(".donor-card"));
//     const { fresh, delay } = stream.claimFresh(cards, donors, revealScope);
//     if (fresh.length === 0) return;

//     if (reducedMotion) {
//       gsap.fromTo(
//         fresh,
//         { opacity: 0 },
//         {
//           opacity: 1,
//           duration: 0.16,
//           ease: "power2.out",
//           delay,
//           overwrite: "auto",
//           clearProps: "opacity",
//         },
//       );
//       return;
//     }

//     const perCardStagger = Math.min(0.035, 0.21 / Math.max(fresh.length - 1, 1));

//     gsap.fromTo(
//       fresh,
//       { opacity: 0, y: 8, scale: 0.985 },
//       {
//         opacity: 1,
//         y: 0,
//         scale: 1,
//         duration: 0.24,
//         stagger: { each: perCardStagger, from: "start", grid: "auto" },
//         ease: "power3.out",
//         force3D: true,
//         overwrite: "auto",
//         delay,
//         clearProps: "opacity,transform",
//       },
//     );
//   }, [donors, isLoading, isPlaceholderData, reducedMotion, revealScope]);
//   // ── Handlers ───────────────────────────────────────────────────────────────

//   const handleDeleteClick = useCallback((donor: Donor) => {
//     setDonorToDelete(donor);
//     setDeleteDialogOpen(true);
//   }, []);

//   const handleDeleteConfirm = async () => {
//     if (!donorToDelete) return;
//     setIsDeleting(true);
//     try {
//       await donorApi.delete((donorToDelete as any)._id || donorToDelete.id);
//       toast({ title: t("dashboard.donorsPage.toastSuccessTitle"), description: t("dashboard.donorsPage.toastDeleted") });
//       queryClient.invalidateQueries({ queryKey: ["donors"] });
//       queryClient.invalidateQueries({ queryKey: ["dashboard"] });
//     } catch (err: any) {
//       toast({
//         title: t("dashboard.donorsPage.toastErrorTitle"),
//         description: err.response?.data?.message || t("dashboard.donorsPage.toastDeleteErr"),
//         variant: "destructive",
//       });
//     } finally {
//       setIsDeleting(false);
//       setDeleteDialogOpen(false);
//       setDonorToDelete(null);
//     }
//   };

//   const toggleType = useCallback((type: string) => {
//     const next = activeTypes.includes(type)
//       ? activeTypes.filter((t) => t !== type)
//       : [...activeTypes, type];
//     lastSyncedUrlRef.current.types = [...next].sort().join(",");
//     setActiveTypes(next);
//     setPage(1);
//     setSearchParams((searchPrev) => {
//       const nextParams = new URLSearchParams(searchPrev);
//       if (next.length > 0) nextParams.set("types", next.join(","));
//       else nextParams.delete("types");
//       return nextParams;
//     }, { replace: true });
//   }, [activeTypes, setSearchParams]);

//   const clearFilters = useCallback(() => {
//     if (debounceTimerRef.current) {
//       clearTimeout(debounceTimerRef.current);
//       debounceTimerRef.current = null;
//     }
//     lastSyncedUrlRef.current = { search: "", types: "" };
//     setActiveTypes([]);
//     setSearchQuery("");
//     setActiveSearch("");
//     setPage(1);
//     setSearchParams((prev) => {
//       const next = new URLSearchParams(prev);
//       next.delete("types");
//       next.delete("donorType");
//       next.delete("search");
//       return next;
//     }, { replace: true });
//     searchInputRef.current?.focus({ preventScroll: true });
//   }, [setSearchParams]);

//   const handleClearSearch = useCallback(() => {
//     if (debounceTimerRef.current) {
//       clearTimeout(debounceTimerRef.current);
//       debounceTimerRef.current = null;
//     }
//     lastSyncedUrlRef.current.search = "";
//     setSearchQuery("");
//     setActiveSearch("");
//     setPage(1);
//     setSearchParams((prev) => {
//       if (!prev.has("search")) return prev;
//       const next = new URLSearchParams(prev);
//       next.delete("search");
//       return next;
//     }, { replace: true });
//     searchInputRef.current?.focus({ preventScroll: true });
//   }, [setSearchParams]);

//   const handleSearchChange = (value: string) => {
//     setSearchQuery(value);

//     if (debounceTimerRef.current) {
//       clearTimeout(debounceTimerRef.current);
//       debounceTimerRef.current = null;
//     }

//     const trimmed = value.trim();
//     if (!trimmed) {
//       if (activeSearch !== "" || lastSyncedUrlRef.current.search !== "") {
//         lastSyncedUrlRef.current.search = "";
//         setPage(1);
//         setActiveSearch("");
//         setSearchParams((prev) => {
//           if (!prev.has("search")) return prev;
//           const next = new URLSearchParams(prev);
//           next.delete("search");
//           return next;
//         }, { replace: true });
//       }
//       return;
//     }

//     debounceTimerRef.current = setTimeout(() => {
//       if (trimmed === activeSearch && lastSyncedUrlRef.current.search === trimmed) return;
//       lastSyncedUrlRef.current.search = trimmed;
//       setPage(1);
//       setActiveSearch(trimmed);
//       setSearchParams((prev) => {
//         if (prev.get("search") === trimmed) return prev;
//         const next = new URLSearchParams(prev);
//         next.set("search", trimmed);
//         return next;
//       }, { replace: true });
//     }, 250);
//   };

//   const hasFilters = hasActiveDonorFilters(searchQuery, activeTypes);

//   // ── Render ─────────────────────────────────────────────────────────────────

//   return (
//     <div className="relative flex flex-col w-full min-w-0 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 pb-16 gap-6 min-h-full">

//       {/* Background atmosphere */}
//       <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
//         <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] bg-[#0D9488]/8 blur-[160px] rounded-full mix-blend-screen" />
//         <div className="absolute bottom-[-10%] left-[-5%] w-[45%] h-[45%] bg-[#8B5CF6]/7 blur-[150px] rounded-full mix-blend-screen" />
//         <div className="absolute top-[50%] left-[30%] w-[25%] h-[25%] bg-[#38BDF8]/5 blur-[120px] rounded-full mix-blend-screen" />
//       </div>

//       {/* ── Header ─────────────────────────────────────────────────────────── */}
//       <div ref={headerRef} className="relative z-10 flex items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
//             {t("dashboard.donorsPage.title")}
//           </h1>
//           <p className="text-sm text-muted-foreground/60 mt-0.5">
//             {t("dashboard.donorsPage.subtitle")}
//           </p>
//         </div>
//         <Button
//           variant="plain"
//           onClick={() => navigate("/dashboard/donors/new")}
//           size="sm"
//           className="form-btn-primary rounded-xl h-9 px-3.5 text-xs font-semibold shrink-0 gap-1.5 touch-manipulation"
//         >
//           <Plus className="w-3.5 h-3.5" aria-hidden />
//           <span className="hidden sm:inline">{t("dashboard.donorsPage.addDonor")}</span>
//           <span className="sm:hidden">{t("dashboard.donorsPage.addShort")}</span>
//         </Button>
//       </div>

//       {/* ── Stats ──────────────────────────────────────────────────────────── */}
//       <div ref={statsRef} className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
//         <StatChip
//           label={t("dashboard.donorsPage.statsTotalDonors")}
//           value={overview?.donors?.total ?? "—"}
//           icon={Users}
//           accent="bg-[#0D9488]/15 text-[#0D9488]"
//         />
//         <StatChip
//           label={t("dashboard.donorsPage.statsActiveDonors")}
//           value={overview?.donors?.active?.toLocaleString() ?? "—"}
//           icon={Activity}
//           accent="bg-emerald-500/15 text-emerald-400"
//         />
//         <StatChip
//           label={t("dashboard.donorsPage.statsTotalDonated")}
//           value={overview ? fmtCurrency(totalDonated) : "—"}
//           icon={TrendingUp}
//           accent="bg-[#8B5CF6]/15 text-[#8B5CF6]"
//         />
//       </div>

//       {/* ── Search + Filter bar ─────────────────────────────────────────────── */}
//       <div className="relative z-10 flex flex-col sm:flex-row gap-2.5">
//         {/* Search */}
//         <div className="flex items-center gap-2.5 flex-1 bg-background/25 border border-border/20 focus-within:border-border/40 focus-within:bg-background/35 transition-colors duration-150 ease-out rounded-xl px-3.5 py-2.5 min-w-0">
//           <Search className="w-4 h-4 text-muted-foreground/40 shrink-0" aria-hidden />
//           <input
//             ref={searchInputRef}
//             type="text"
//             placeholder={t("dashboard.donorsPage.searchPh")}
//             value={searchQuery}
//             onChange={(e) => handleSearchChange(e.target.value)}
//             className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground/40"
//             aria-label="Search donors"
//           />
//           {isFetching && Boolean(activeSearch) && (
//             <Loader2
//               className="w-3.5 h-3.5 text-muted-foreground/50 animate-spin shrink-0"
//               aria-hidden
//             />
//           )}
//           <button
//             type="button"
//             onMouseDown={(e) => e.preventDefault()}
//             onClick={handleClearSearch}
//             className={cn(
//               "text-muted-foreground/40 hover:text-muted-foreground transition-[opacity,transform,color,background-color] duration-150 ease-out p-0.5 rounded-md hover:bg-background/40 active:scale-95 flex items-center justify-center shrink-0",
//               searchQuery
//                 ? "opacity-100 scale-100 pointer-events-auto"
//                 : "opacity-0 scale-90 pointer-events-none w-0 overflow-hidden"
//             )}
//             tabIndex={searchQuery ? 0 : -1}
//             aria-label="Clear search"
//           >
//             <X className="w-3.5 h-3.5" />
//           </button>
//         </div>

//         {/* Type filter pills (desktop inline) */}
//         <div className="hidden md:flex items-center gap-1.5 flex-wrap">
//           {DONOR_TYPES.map((type) => {
//             const cfg = TYPE_CFG[type];
//             return (
//               <button
//                 key={type}
//                 type="button"
//                 onClick={() => toggleType(type)}
//                 className={cn(
//                   "donor-filter-pill px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide border touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
//                   activeTypes.includes(type)
//                     ? cfg.cls
//                     : "bg-background/20 border-border/15 text-muted-foreground/50",
//                 )}
//                 aria-pressed={activeTypes.includes(type)}
//               >
//                 {cfg.label}
//               </button>
//             );
//           })}
//         </div>

//         {/* Mobile Filter dropdown + Clear paired horizontally so collapsing Clear leaves zero vertical gap */}
//         <div className="flex items-center gap-2.5 md:contents">
//           {/* Filter dropdown (mobile) */}
//           <div className="md:hidden flex-1 min-w-0">
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button
//                   variant="plain"
//                   size="sm"
//                   aria-label={activeTypes.length > 0 ? `Filter, ${activeTypes.length} active` : "Filter"}
//                   className={cn(
//                     "rounded-xl h-10 text-xs font-medium gap-1.5 w-full touch-manipulation",
//                     activeTypes.length > 0 ? "form-btn-secondary" : "form-btn-cancel",
//                   )}
//                 >
//                   <SlidersHorizontal className="w-3.5 h-3.5 text-current opacity-80" />
//                   <span>Filter</span>
//                   {activeTypes.length > 0 && (
//                     <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold tabular-nums text-primary-foreground">
//                       {activeTypes.length}
//                     </span>
//                   )}
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent
//                 align="end"
//                 data-lenis-prevent
//                 className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[200px] rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl shadow-xl p-1.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
//               >
//                 <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] text-muted-foreground/60 uppercase tracking-wider">Donor Type</DropdownMenuLabel>
//                 <DropdownMenuSeparator className="bg-border/15 my-1" />
//                 {DONOR_TYPES.map((type) => (
//                   <DropdownMenuCheckboxItem
//                     key={type}
//                     checked={activeTypes.includes(type)}
//                     onCheckedChange={() => toggleType(type)}
//                     className="py-2.5 rounded-lg text-sm cursor-pointer transition-colors duration-100 touch-manipulation"
//                   >
//                     {TYPE_CFG[type].label}
//                   </DropdownMenuCheckboxItem>
//                 ))}
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>

//           {/* Clear all filters — CSS grid-track + GPU transform/opacity slide */}
//           <div
//             data-open={hasFilters}
//             aria-hidden={!hasFilters}
//             className="donor-clear-slot shrink-0"
//           >
//             <div className="donor-clear-slot__inner">
//               <Button
//                 variant="plain"
//                 size="sm"
//                 tabIndex={hasFilters ? 0 : -1}
//                 onClick={clearFilters}
//                 className="form-btn-ghost rounded-xl h-10 px-3 text-xs gap-1.5 shrink-0 whitespace-nowrap touch-manipulation"
//               >
//                 <X className="w-3 h-3" />
//                 Clear
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Active type pills (mobile) — smooth collapse so clearing doesn't snap the list up */}
//       <div
//         className={cn(
//           "md:hidden grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] relative z-10",
//           activeTypes.length > 0 ? "grid-rows-[1fr] opacity-100 -mt-3" : "grid-rows-[0fr] opacity-0 -mt-6 pointer-events-none"
//         )}
//         aria-hidden={activeTypes.length === 0}
//       >
//         <div className="overflow-hidden min-h-0 flex items-center gap-1.5 flex-wrap">
//           {activeTypes.map((type) => (
//             <button
//               key={type}
//               type="button"
//               tabIndex={activeTypes.length > 0 ? 0 : -1}
//               onClick={() => toggleType(type)}
//               aria-label={`Remove ${TYPE_CFG[type].label} filter`}
//               className={cn(
//                 "donor-filter-pill inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1.5 rounded-full text-[11px] font-bold border uppercase tracking-wide touch-manipulation",
//                 TYPE_CFG[type].cls,
//               )}
//             >
//               {TYPE_CFG[type].label}
//               <X className="w-3 h-3" aria-hidden />
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* ── Cards grid ─────────────────────────────────────────────────────── */}
//       <div
//         ref={gridRef}
//         className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
//       >
//         {isLoading && donors.length === 0 ? (
//           [...Array(6)].map((_, i) => <DonorCardSkeleton key={i} />)
//         ) : donors.length > 0 ? (
//           donors.map((donor: Donor, idx: number) => (
//             <React.Fragment key={(donor as any)._id}>
//               {/* {paginationMode === "stream" && idx > 0 && idx % limit === 0 && ( */}
//               {paginationMode === "stream" && pageStartAt.has(idx) && (
//                 <div className="col-span-full">
//                   <StreamPageWaymarker
//                     className="my-2 rounded-[16px] border border-white/[0.08]"
//                     page={pageStartAt.get(idx)!}
//                     limit={limit}
//                     total={totalCount}
//                     resourceName="Donors"
//                   />
//                 </div>
//               )}
//               <DonorCard
//                 donor={donor}
//                 onClick={() => navigate(`/dashboard/donors/${(donor as any)._id}`)}
//                 onEdit={(e) => { e.stopPropagation(); navigate(`/dashboard/donors/edit/${(donor as any)._id}`); }}
//                 onDelete={(e) => { e.stopPropagation(); handleDeleteClick(donor); }}
//                 onRecordDonation={(e) => { e.stopPropagation(); navigate(`/dashboard/donations/new?donor=${(donor as any)._id}`); }}
//               />
//             </React.Fragment>
//           ))
//         ) : (
//           <EmptyState query={searchQuery} onClear={clearFilters} />
//         )}
//       </div>

//       {/* Hold-to-Load Circular Sentinel for Stream Pagination
//       {paginationMode === "stream" && totalPages > 1 && (
//         <HoldToLoadSentinel
//           activePage={activePage}
//           totalPages={totalPages}
//           totalCount={totalCount}
//           resourceName="donors"
//           isLoadingMore={isLoadingMore || (isFetching && donors.length > 0)}
//           onLoadMore={handleLoadMore}
//         />
//       )} */}
//             <StreamSentinel
//         binding={stream.sentinel}
//         mode={paginationMode}
//         totalPages={totalPages}
//         totalCount={totalCount}
//         resourceName="donors"
//       />

//       {/* ── Kinetic Dial Bead Pagination Controller ───────────────────────── */}
//       {totalPages > 1 && (
//         <KineticDialBead
//           activePage={activePage}
//           totalPages={totalPages}
//           mode={paginationMode}
//           // onPageJump={jumpToPage}
//           onPageJump={stream.handleDialPageJump}
//           onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
//           onScrollToTop={stream.handleScrollToTop}
//         />
//       )}

//       {/* ── Delete dialog ───────────────────────────────────────────────────── */}
//       <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
//         <AlertDialogContent className="rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl">
//           <AlertDialogHeader>
//             <AlertDialogTitle>{t("dashboard.donorsPage.deleteConfirmTitle")}</AlertDialogTitle>
//             <AlertDialogDescription>
//               {t("dashboard.donorsPage.deleteConfirmDesc", { name: donorToDelete?.name ?? "" })}
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter className="gap-2">
//             <AlertDialogCancel
//               disabled={isDeleting}
//               onClick={() => setDonorToDelete(null)}
//               className="rounded-xl"
//             >
//               {t("common.cancel")}
//             </AlertDialogCancel>
//             <AlertDialogAction
//               onClick={handleDeleteConfirm}
//               disabled={isDeleting}
//               className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
//             >
//               {isDeleting ? "Deleting…" : t("common.delete")}
//             </AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// };

// export default Donors1;


import React, { useState, useRef, useLayoutEffect, useCallback, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Plus, Search, Mail, Phone, Edit, Trash2, Users,
  TrendingUp, Activity, ChevronLeft, ChevronRight,
  Building2, Globe, UserCheck, Landmark, X, SlidersHorizontal, Loader2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { donorApi, dashboardApi, donationApi } from "@/services/api.service";
import { useToast } from "@/hooks/use-toast";
import type { Donor } from "@/types/api";
import gsap from "gsap";
import { useHybridPaginationState, resolveInitialMode } from "@/hooks/useHybridPagination";
import { StreamPageWaymarker } from "@/components/dashboard/pagination/StreamPageWaymarker";
import { KineticDialBead } from "@/components/dashboard/pagination/KineticDialBead";
// import { HoldToLoadSentinel } from "@/components/dashboard/pagination/HoldToLoadSentinel";
import { StreamSentinel } from "@/components/dashboard/pagination/StreamSentinel1";
// import {
//   useStreamPagination,
//   buildStreamList,
//   findScrollParent,
//   usePrefersReducedMotion,
// } from "@/hooks/useStreamPagination";
import {
  useStreamPagination,
  buildStreamList,
  findScrollParent,
  usePrefersReducedMotion,
  useStableTotal,
} from "@/hooks/useStreamPagination";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { hasActiveDonorFilters } from "@/utils/donorFilters";

// ─── Constants ───────────────────────────────────────────────────────────────

const DONOR_TYPES = ["Individual", "Corporate", "Foundation", "Organization", "Embassy"] as const;

const TYPE_CFG: Record<string, { cls: string; Icon: typeof Users; label: string }> = {
  Individual:   { cls: "text-sky-400 bg-sky-400/10 border-sky-400/20",       Icon: UserCheck,  label: "Individual" },
  Corporate:    { cls: "text-violet-400 bg-violet-400/10 border-violet-400/20", Icon: Building2,  label: "Corporate" },
  Foundation:   { cls: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", Icon: Landmark,  label: "Foundation" },
  Organization: { cls: "text-amber-400 bg-amber-400/10 border-amber-400/20",  Icon: Globe,      label: "Organization" },
  Embassy:      { cls: "text-rose-400 bg-rose-400/10 border-rose-400/20",    Icon: Landmark,   label: "Embassy" },
};

const AVATAR_PALETTE = [
  "from-teal-500/30 to-teal-600/20 text-teal-300",
  "from-violet-500/30 to-violet-600/20 text-violet-300",
  "from-sky-500/30 to-sky-600/20 text-sky-300",
  "from-amber-500/30 to-amber-600/20 text-amber-300",
  "from-rose-500/30 to-rose-600/20 text-rose-300",
  "from-emerald-500/30 to-emerald-600/20 text-emerald-300",
];

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(n);

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

const avatarGradient = (name: string) =>
  AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];

// ─── Skeleton card ────────────────────────────────────────────────────────────

const DonorCardSkeleton = () => (
  <div className="bg-background/20 border border-border/15 rounded-2xl p-5 space-y-4">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12 rounded-2xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-3 w-20 rounded-full" />
      </div>
      <Skeleton className="h-5 w-20 rounded-full" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-3 w-48 rounded-full" />
      <Skeleton className="h-3 w-36 rounded-full" />
    </div>
    <div className="flex items-center justify-between pt-3 border-t border-border/10">
      <Skeleton className="h-3 w-24 rounded-full" />
      <div className="flex gap-1.5">
        <Skeleton className="h-7 w-7 rounded-lg" />
        <Skeleton className="h-7 w-7 rounded-lg" />
        <Skeleton className="h-7 w-7 rounded-lg" />
      </div>
    </div>
  </div>
);

// ─── Stat chip ────────────────────────────────────────────────────────────────

const StatChip = ({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  icon: typeof Users;
  accent: string;
}) => (
  <div className="stat-chip flex items-center gap-3 bg-background/25 border border-border/20 rounded-2xl px-4 py-3">
    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", accent)}>
      <Icon className="w-4 h-4" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50 leading-none mb-1">{label}</p>
      <p className="text-lg font-bold leading-none truncate">{value}</p>
    </div>
  </div>
);

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ query, onClear }: { query: string; onClear: () => void }) => (
  <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
    <div className="w-16 h-16 rounded-2xl bg-background/25 border border-border/15 flex items-center justify-center">
      <Users className="w-7 h-7 text-muted-foreground/30" />
    </div>
    <div className="text-center">
      <p className="text-base font-semibold text-foreground/70">
        {query ? `No donors matching "${query}"` : "No donors yet"}
      </p>
      <p className="text-sm text-muted-foreground/50 mt-1">
        {query ? "Try adjusting your search or filters" : "Add your first donor to get started"}
      </p>
    </div>
    {query && (
      <Button variant="plain" size="sm" className="form-btn-cancel rounded-xl h-9 px-3.5 text-xs touch-manipulation" onClick={onClear}>
        <X className="w-3.5 h-3.5 mr-1.5" /> Clear search
      </Button>
    )}
  </div>
);

// ─── Donor card ───────────────────────────────────────────────────────────────

const DonorCard = ({
  donor,
  onEdit,
  onDelete,
  onRecordDonation,
  onClick,
}: {
  donor: Donor;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onRecordDonation: (e: React.MouseEvent) => void;
  onClick: () => void;
}) => {
  const typeCfg = TYPE_CFG[donor.donorType] || TYPE_CFG.Individual;
  const TypeIcon = typeCfg.Icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="donor-card donor-card-surface group relative bg-background/20 border border-border/15 rounded-2xl p-5 cursor-pointer
        transition-colors duration-200 ease-out overflow-hidden touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      onClick={onClick}
    >
      {/* Hover glow (pointer devices only via .donor-card-glow) */}
      <div className="donor-card-glow absolute inset-0 bg-gradient-to-br from-[#0D9488]/4 via-transparent to-[#8B5CF6]/4 pointer-events-none rounded-2xl" />

      {/* Top row: avatar + name + badge */}
      <div className="relative flex items-start gap-3.5 mb-4">
        <div className="relative shrink-0">
          <Avatar className="h-12 w-12 rounded-2xl ring-1 ring-border/20">
            <AvatarImage src={(donor as any).avatar || undefined} className="rounded-2xl object-cover" />
            <AvatarFallback
              className={cn(
                "rounded-2xl bg-gradient-to-br text-sm font-bold",
                avatarGradient(donor.name),
              )}
            >
              {initials(donor.name)}
            </AvatarFallback>
          </Avatar>
          {/* Activity dot */}
          {(donor as any).activityStatus === "active" && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background" />
          )}
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <h3 className="font-semibold text-sm leading-tight truncate pr-2">{donor.name}</h3>
          <p className="text-[11px] text-muted-foreground/60 font-mono mt-0.5">{donor.donorCode}</p>
        </div>

        <span
          className={cn(
            "shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide mt-0.5",
            typeCfg.cls,
          )}
        >
          <TypeIcon className="w-2.5 h-2.5" aria-hidden />
          {typeCfg.label}
        </span>
      </div>

      {/* Contact info */}
      <div className="relative space-y-1.5 mb-4">
        {donor.email && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
            <Mail className="w-3.5 h-3.5 shrink-0 text-muted-foreground/40" aria-hidden />
            <span className="truncate">{donor.email}</span>
          </div>
        )}
        {donor.phone && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
            <Phone className="w-3.5 h-3.5 shrink-0 text-muted-foreground/40" aria-hidden />
            <span className="truncate">{donor.phone}</span>
          </div>
        )}
        {!donor.email && !donor.phone && (
          <p className="text-xs text-muted-foreground/30 italic">No contact info</p>
        )}
      </div>

      {/* Footer: date + actions */}
      <div className="relative flex items-center justify-between pt-3.5 border-t border-border/10">
        <div>
          <p className="text-[10px] text-muted-foreground/40 uppercase tracking-wide font-semibold mb-0.5">Registered</p>
          <p className="text-xs font-medium text-muted-foreground/70">{fmtDate((donor as any).registeredAt)}</p>
        </div>

        {/* Action buttons — stop propagation so card click doesn't fire; comfortable touch targets on mobile */}
        <div className="flex items-center gap-1.5 md:gap-1 actions-area" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            data-intent="donate"
            onClick={onRecordDonation}
            title="Record donation"
            className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            aria-label="Record donation"
          >
            <Plus className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </button>
          <button
            type="button"
            data-intent="edit"
            onClick={onEdit}
            title="Edit donor"
            className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            aria-label="Edit donor"
          >
            <Edit className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </button>
          <button
            type="button"
            data-intent="delete"
            onClick={onDelete}
            title="Delete donor"
            className="donor-action-btn h-9 w-9 md:h-8 md:w-8 rounded-lg flex items-center justify-center text-muted-foreground/55 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            aria-label="Delete donor"
          >
            <Trash2 className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────

const Donors1 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Read initial filter & pagination state from URL params
  const initialTypes = useMemo(() => {
    const raw = searchParams.get("types") || searchParams.get("donorType");
    if (!raw) return [];
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }, []);

  // const initialPage = useMemo(() => {
  //   if (searchParams.get("mode") === "paged") {
  //     const p = parseInt(searchParams.get("page") || "1", 10);
  //     return isNaN(p) || p < 1 ? 1 : p;
  //   }
  //   return 1;
  // }, [searchParams]);

  const initialSearch = useMemo(() => {
    return searchParams.get("search") || "";
  }, []);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [activeSearch, setActiveSearch] = useState(initialSearch);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // const [page, setPage] = useState(initialPage);
  // The pagination hook owns ?page= and ?mode=; every fresh load starts at page 1
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [activeTypes, setActiveTypes] = useState<string[]>(initialTypes);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [donorToDelete, setDonorToDelete] = useState<Donor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  // Mobile filter menu is controlled so it can open on click instead of Radix's default pointerdown
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Track our own URL writes so echoing searchParams never overwrites ongoing typing
  const lastSyncedUrlRef = useRef({
    search: initialSearch.trim(),
    types: [...initialTypes].sort().join(","),
  });

  // Keep state in sync if browser back/forward buttons are used
  useEffect(() => {
    const raw = searchParams.get("types") || searchParams.get("donorType");
    const parsedTypes = raw ? raw.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const parsedTypesStr = [...parsedTypes].sort().join(",");
    const parsedSearch = (searchParams.get("search") || "").trim();

    if (parsedTypesStr !== lastSyncedUrlRef.current.types) {
      lastSyncedUrlRef.current.types = parsedTypesStr;
      setActiveTypes(parsedTypes);
    }
    if (parsedSearch !== lastSyncedUrlRef.current.search) {
      lastSyncedUrlRef.current.search = parsedSearch;
      setSearchQuery(parsedSearch);
      setActiveSearch(parsedSearch);
    }
  }, [searchParams]);

  // ── Queries ────────────────────────────────────────────────────────────────

  const fetchDonorsPage = useCallback(async (p: number) => {
    const params: any = { search: activeSearch, page: p, limit };
    if (activeTypes.length > 0) {
      params.donorType = activeTypes.join(",");
    }
    const response = await donorApi.getAll(params);
    return Array.isArray(response?.data) ? response.data[0] : response?.data;
  }, [activeSearch, limit, activeTypes]);

  // const { data: donorsData, isLoading, isFetching } = useQuery({
  const { data: donorsData, isLoading, isFetching, isPlaceholderData, isError: isPageError, refetch: refetchPage } = useQuery({
    queryKey: ["donors", { search: activeSearch, page, limit, donorTypes: [...activeTypes].sort().join(",") }],
    queryFn: () => fetchDonorsPage(page),
    placeholderData: resolveInitialMode(searchParams.get("mode")) === "paged" ? keepPreviousData : undefined,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: overview } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const response = await dashboardApi.getOverview();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: pledgedDonations } = useQuery({
    queryKey: ["donations", "pledged", "stats"],
    queryFn: async () => {
      const response = await donationApi.getAll({ page: 1, limit: 10000, status: "pledged" });
      return response?.data[0]?.data || [];
    },
    staleTime: 30 * 1000,
  });

  const promisedAmount = pledgedDonations
    ?.filter((d: any) => d.donationType === "monetary")
    ?.reduce((sum: number, d: any) => sum + Number(d.amount || 0), 0) || 0;

  const totalDonated = (overview?.donations?.totalAmount || 0) - promisedAmount;

  const pagination = donorsData?.pagination;
  // const totalCount = pagination?.total || 0;
  const scopeKey = useMemo(
    () => JSON.stringify({ search: activeSearch, types: [...activeTypes].sort() }),
    [activeSearch, activeTypes]
  );
  // Keep the last known total while a page is in flight (the live value reads 0 between pages)
  const totalCount = useStableTotal(pagination?.total, scopeKey);

  const reducedMotion = usePrefersReducedMotion();

  /* ── Hybrid Pagination Engine (Stream ⇄ Paged) ────────────────────────── */
  const {
    mode: paginationMode,
    setMode: setPaginationMode,
    activePage,
    setActivePage,
    totalPages,
    jumpToPage,
  } = useHybridPaginationState({
    totalCount,
    limit,
    syncUrl: true,
    // onPageChange: (newPage) => {
    //   setPage(newPage);
    //   syncUrl(activeTypes, newPage, searchQuery);
    // },
    onPageChange: (newPage) => setPage(newPage),
  });

  // const [streamPages, setStreamPages] = useState<Record<number, Donor[]>>({});
  // const [isLoadingMore, setIsLoadingMore] = useState(false);

  // const handleLoadMore = useCallback(() => {
  //   if (isLoadingMore || isFetching || activePage >= totalPages) return;
  //   setIsLoadingMore(true);
  //   jumpToPage(activePage + 1);
  // }, [isLoadingMore, isFetching, activePage, totalPages, jumpToPage]);

  // useEffect(() => {
  //   if (donorsData?.data && paginationMode === "stream") {
  //     setStreamPages((prev) => ({
  //       ...prev,
  //       [page]: donorsData.data,
  //     }));
  //     setIsLoadingMore(false);
  //   }
  // }, [donorsData?.data, page, paginationMode]);

  // // Reset stream accumulated pages when query filters change
  // const filterKey = `${searchQuery}-${activeTypes.join(",")}`;
  // useEffect(() => {
  //   setStreamPages({});
  //   setIsLoadingMore(false);
  // }, [filterKey]);

  // const donors = useMemo(() => {
  //   if (paginationMode === "paged") {
  //     return donorsData?.data || [];
  //   }
  //   const pageKeys = Object.keys(streamPages)
  //     .map(Number)
  //     .sort((a, b) => a - b);
  //   if (pageKeys.length === 0) {
  //     return donorsData?.data || [];
  //   }
  //   return pageKeys.flatMap((p) => streamPages[p] || []);
  // }, [paginationMode, donorsData?.data, streamPages]);

  // const scopeKey = useMemo(
  //   () => JSON.stringify({ search: activeSearch, types: [...activeTypes].sort() }),
  //   [activeSearch, activeTypes]
  // );

  const stream = useStreamPagination<Donor>({
    mode: paginationMode,
    activePage,
    setActivePage,
    totalPages,
    jumpToPage,
    fetchPage: page,
    pageRows: donorsData?.data,
    isFetching,
    isPlaceholderData,
    scopeKey,
    scrollOnScopeChange: false,
    setFetchPage: setPage,
    loadPage: async (p) => {
      const res: any = await queryClient.fetchQuery({
        queryKey: ["donors", { search: activeSearch, page: p, limit, donorTypes: [...activeTypes].sort().join(",") }],
        queryFn: () => fetchDonorsPage(p),
        staleTime: 5 * 60 * 1000,
      });
      return res?.data || [];
    },
    getScroller: () => findScrollParent(gridRef.current), // null = the window scrolls
    reducedMotion,
    isError: isPageError,
    retry: () => refetchPage(),
    onLoadError: () =>
      toast({ title: "Error", description: "Could not load that page", variant: "destructive" }),
  });

  // Scroll position drives the dial in stream mode
  useEffect(() => {
    const target: HTMLElement | Window = findScrollParent(gridRef.current) ?? window;
    target.addEventListener("scroll", stream.trackScroll, { passive: true });
    return () => target.removeEventListener("scroll", stream.trackScroll);
  }, [stream.trackScroll]);

  const { items: donors, pageStartAt } = useMemo(
    () => buildStreamList(stream.batches),
    [stream.batches]
  );

  // ── GSAP animations ────────────────────────────────────────────────────────

  // Header + stats fade on mount
  useLayoutEffect(() => {
    if (!headerRef.current || !statsRef.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.22, ease: "power3.out", clearProps: "opacity,transform" },
      );
      gsap.fromTo(
        statsRef.current!.querySelectorAll(".stat-chip"),
        { opacity: 0, y: 8, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.24,
          stagger: 0.04,
          ease: "power3.out",
          delay: 0.05,
          clearProps: "opacity,transform",
        },
      );
    });
    return () => mm.revert();
  }, []);

  // Grid card stagger whenever data changes
    // Grid card stagger: only cards that haven't revealed yet. Stream mode ignores the page.
  const revealScope = [paginationMode === "paged" ? page : "stream", scopeKey].join("|");

  useLayoutEffect(() => {
  //   if (!gridRef.current || isLoading) return;
  //   const dataKey = JSON.stringify(donorsData?.data?.map((d: any) => d._id));
  //   if (dataKey === prevDataKey.current) return;
  //   prevDataKey.current = dataKey;

  //   const mm = gsap.matchMedia();
  //   mm.add("(prefers-reduced-motion: no-preference)", () => {
  //     const cards = Array.from(gridRef.current!.querySelectorAll(".donor-card"));
  //     let targetCards = cards;
  //     if (paginationMode === "stream" && activePage > 1) {
  //       targetCards = cards.slice((activePage - 1) * limit);
  //     }
  //     if (targetCards.length === 0) return;

  //     gsap.fromTo(
  //       targetCards,
  //       { opacity: 0, scale: 0.92, y: 16 },
  //       {
  //         opacity: 1,
  //         scale: 1,
  //         y: 0,
  //         duration: 0.4,
  //         stagger: { each: 0.06, from: "start", grid: "auto" },
  //         ease: "back.out(1.4)",
  //         overwrite: "auto",
  //       },
  //     );
  //   });
  //   return () => mm.revert();
  // }, [donorsData, isLoading, paginationMode, activePage, limit]);

      if (!gridRef.current || isLoading || donors.length === 0) return;
    if (isPlaceholderData) return; // skip reveal on stale placeholder data
    const cards = Array.from(gridRef.current.querySelectorAll<HTMLElement>(".donor-card"));
    const { fresh, delay } = stream.claimFresh(cards, donors, revealScope);
    if (fresh.length === 0) return;

    if (reducedMotion) {
      gsap.fromTo(
        fresh,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.16,
          ease: "power2.out",
          delay,
          overwrite: "auto",
          clearProps: "opacity",
        },
      );
      return;
    }

    const perCardStagger = Math.min(0.035, 0.21 / Math.max(fresh.length - 1, 1));

    gsap.fromTo(
      fresh,
      { opacity: 0, y: 8, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.24,
        stagger: { each: perCardStagger, from: "start", grid: "auto" },
        ease: "power3.out",
        force3D: true,
        overwrite: "auto",
        delay,
        clearProps: "opacity,transform",
      },
    );
  }, [donors, isLoading, isPlaceholderData, reducedMotion, revealScope]);
  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleDeleteClick = useCallback((donor: Donor) => {
    setDonorToDelete(donor);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = async () => {
    if (!donorToDelete) return;
    setIsDeleting(true);
    try {
      await donorApi.delete((donorToDelete as any)._id || donorToDelete.id);
      toast({ title: t("dashboard.donorsPage.toastSuccessTitle"), description: t("dashboard.donorsPage.toastDeleted") });
      queryClient.invalidateQueries({ queryKey: ["donors"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (err: any) {
      toast({
        title: t("dashboard.donorsPage.toastErrorTitle"),
        description: err.response?.data?.message || t("dashboard.donorsPage.toastDeleteErr"),
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setDonorToDelete(null);
    }
  };

  const toggleType = useCallback((type: string) => {
    const next = activeTypes.includes(type)
      ? activeTypes.filter((t) => t !== type)
      : [...activeTypes, type];
    lastSyncedUrlRef.current.types = [...next].sort().join(",");
    setActiveTypes(next);
    setPage(1);
    setSearchParams((searchPrev) => {
      const nextParams = new URLSearchParams(searchPrev);
      if (next.length > 0) nextParams.set("types", next.join(","));
      else nextParams.delete("types");
      return nextParams;
    }, { replace: true });
  }, [activeTypes, setSearchParams]);

  const clearFilters = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    lastSyncedUrlRef.current = { search: "", types: "" };
    setActiveTypes([]);
    setSearchQuery("");
    setActiveSearch("");
    setPage(1);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("types");
      next.delete("donorType");
      next.delete("search");
      return next;
    }, { replace: true });
    // searchInputRef.current?.focus({ preventScroll: true });
  }, [setSearchParams]);

  const handleClearSearch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    lastSyncedUrlRef.current.search = "";
    setSearchQuery("");
    setActiveSearch("");
    setPage(1);
    setSearchParams((prev) => {
      if (!prev.has("search")) return prev;
      const next = new URLSearchParams(prev);
      next.delete("search");
      return next;
    }, { replace: true });
    // searchInputRef.current?.focus({ preventScroll: true });
  }, [setSearchParams]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      if (activeSearch !== "" || lastSyncedUrlRef.current.search !== "") {
        lastSyncedUrlRef.current.search = "";
        setPage(1);
        setActiveSearch("");
        setSearchParams((prev) => {
          if (!prev.has("search")) return prev;
          const next = new URLSearchParams(prev);
          next.delete("search");
          return next;
        }, { replace: true });
      }
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      if (trimmed === activeSearch && lastSyncedUrlRef.current.search === trimmed) return;
      lastSyncedUrlRef.current.search = trimmed;
      setPage(1);
      setActiveSearch(trimmed);
      setSearchParams((prev) => {
        if (prev.get("search") === trimmed) return prev;
        const next = new URLSearchParams(prev);
        next.set("search", trimmed);
        return next;
      }, { replace: true });
    }, 250);
  };

  const hasFilters = hasActiveDonorFilters(searchQuery, activeTypes);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex flex-col w-full min-w-0 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 pb-16 gap-6 min-h-full">

      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] bg-[#0D9488]/8 blur-[160px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[45%] h-[45%] bg-[#8B5CF6]/7 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute top-[50%] left-[30%] w-[25%] h-[25%] bg-[#38BDF8]/5 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div ref={headerRef} className="relative z-10 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
            {t("dashboard.donorsPage.title")}
          </h1>
          <p className="text-sm text-muted-foreground/60 mt-0.5">
            {t("dashboard.donorsPage.subtitle")}
          </p>
        </div>
        <Button
          variant="plain"
          onClick={() => navigate("/dashboard/donors/new")}
          size="sm"
          className="form-btn-primary rounded-xl h-9 px-3.5 text-xs font-semibold shrink-0 gap-1.5 touch-manipulation"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden />
          <span className="hidden sm:inline">{t("dashboard.donorsPage.addDonor")}</span>
          <span className="sm:hidden">{t("dashboard.donorsPage.addShort")}</span>
        </Button>
      </div>

      {/* ── Stats ──────────────────────────────────────────────────────────── */}
      <div ref={statsRef} className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatChip
          label={t("dashboard.donorsPage.statsTotalDonors")}
          value={overview?.donors?.total ?? "—"}
          icon={Users}
          accent="bg-[#0D9488]/15 text-[#0D9488]"
        />
        <StatChip
          label={t("dashboard.donorsPage.statsActiveDonors")}
          value={overview?.donors?.active?.toLocaleString() ?? "—"}
          icon={Activity}
          accent="bg-emerald-500/15 text-emerald-400"
        />
        <StatChip
          label={t("dashboard.donorsPage.statsTotalDonated")}
          value={overview ? fmtCurrency(totalDonated) : "—"}
          icon={TrendingUp}
          accent="bg-[#8B5CF6]/15 text-[#8B5CF6]"
        />
      </div>

      {/* ── Search + Filter bar ─────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col sm:flex-row gap-2.5">
        {/* Search */}
        <div className="flex items-center gap-2.5 flex-1 bg-background/25 border border-border/20 focus-within:border-border/40 focus-within:bg-background/35 transition-colors duration-150 ease-out rounded-xl px-3.5 py-2.5 min-w-0">
          <Search className="w-4 h-4 text-muted-foreground/40 shrink-0" aria-hidden />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={t("dashboard.donorsPage.searchPh")}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground/40"
            aria-label="Search donors"
          />
          {isFetching && Boolean(activeSearch) && (
            <Loader2
              className="w-3.5 h-3.5 text-muted-foreground/50 animate-spin shrink-0"
              aria-hidden
            />
          )}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClearSearch}
            className={cn(
              "text-muted-foreground/40 hover:text-muted-foreground transition-[opacity,transform,color,background-color] duration-150 ease-out p-0.5 rounded-md hover:bg-background/40 active:scale-95 flex items-center justify-center shrink-0",
              searchQuery
                ? "opacity-100 scale-100 pointer-events-auto"
                : "opacity-0 scale-90 pointer-events-none w-0 overflow-hidden"
            )}
            tabIndex={searchQuery ? 0 : -1}
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Type filter pills (desktop inline) */}
        <div className="hidden md:flex items-center gap-1.5 flex-wrap">
          {DONOR_TYPES.map((type) => {
            const cfg = TYPE_CFG[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={cn(
                  "donor-filter-pill px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide border touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  activeTypes.includes(type)
                    ? cfg.cls
                    : "bg-background/20 border-border/15 text-muted-foreground/50",
                )}
                aria-pressed={activeTypes.includes(type)}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        {/* Mobile Filter dropdown + Clear paired horizontally so collapsing Clear leaves zero vertical gap */}
        <div className="flex items-center gap-2.5 md:contents">
          {/* Filter dropdown (mobile) */}
          <div className="md:hidden flex-1 min-w-0">
            {/*
              Radix opens a DropdownMenu on pointerdown, so a finger that lands on this button
              while scrolling (or is held on it) opens the menu. Cancel that and open on click
              instead: a click only fires on a completed tap, never after a scroll or a long hold.
              Keyboard (Enter / Space / ArrowDown) is still handled by Radix.
            */}
            <DropdownMenu open={filterMenuOpen} onOpenChange={setFilterMenuOpen}>
              <DropdownMenuTrigger asChild onPointerDown={(e) => e.preventDefault()}>
                <Button
                  variant="plain"
                  size="sm"
                  onClick={() => setFilterMenuOpen(true)}
                  aria-label={activeTypes.length > 0 ? `Filter, ${activeTypes.length} active` : "Filter"}
                  className={cn(
                    "rounded-xl h-10 text-xs font-medium gap-1.5 w-full touch-manipulation",
                    activeTypes.length > 0 ? "form-btn-secondary" : "form-btn-cancel",
                  )}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Filter</span>
                  {activeTypes.length > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold tabular-nums text-primary-foreground">
                      {activeTypes.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                data-lenis-prevent
                className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[200px] rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl shadow-xl p-1.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
              >
                <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] text-muted-foreground/60 uppercase tracking-wider">Donor Type</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/15 my-1" />
                {DONOR_TYPES.map((type) => (
                  <DropdownMenuCheckboxItem
                    key={type}
                    checked={activeTypes.includes(type)}
                    onCheckedChange={() => toggleType(type)}
                    className="py-2.5 rounded-lg text-sm cursor-pointer transition-colors duration-100 touch-manipulation"
                  >
                    {TYPE_CFG[type].label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Clear all filters — CSS grid-track + GPU transform/opacity slide */}
          <div
            data-open={hasFilters}
            aria-hidden={!hasFilters}
            className="donor-clear-slot shrink-0"
          >
            <div className="donor-clear-slot__inner">
              <Button
                variant="plain"
                size="sm"
                tabIndex={hasFilters ? 0 : -1}
                onClick={clearFilters}
                className="form-btn-ghost rounded-xl h-10 px-3 text-xs gap-1.5 shrink-0 whitespace-nowrap touch-manipulation"
              >
                <X className="w-3 h-3" />
                Clear
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Active type pills (mobile) — smooth collapse so clearing doesn't snap the list up */}
      <div
        className={cn(
          "md:hidden grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] relative z-10",
          activeTypes.length > 0 ? "grid-rows-[1fr] opacity-100 -mt-3" : "grid-rows-[0fr] opacity-0 -mt-6 pointer-events-none"
        )}
        aria-hidden={activeTypes.length === 0}
      >
        <div className="overflow-hidden min-h-0 flex items-center gap-1.5 flex-wrap">
          {activeTypes.map((type) => (
            <button
              key={type}
              type="button"
              tabIndex={activeTypes.length > 0 ? 0 : -1}
              onClick={() => toggleType(type)}
              aria-label={`Remove ${TYPE_CFG[type].label} filter`}
              className={cn(
                "donor-filter-pill inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1.5 rounded-full text-[11px] font-bold border uppercase tracking-wide touch-manipulation",
                TYPE_CFG[type].cls,
              )}
            >
              {TYPE_CFG[type].label}
              <X className="w-3 h-3" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      {/* ── Cards grid ─────────────────────────────────────────────────────── */}
      <div
        ref={gridRef}
        className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
      >
        {isLoading && donors.length === 0 ? (
          [...Array(6)].map((_, i) => <DonorCardSkeleton key={i} />)
        ) : donors.length > 0 ? (
          donors.map((donor: Donor, idx: number) => (
            <React.Fragment key={(donor as any)._id}>
              {/* {paginationMode === "stream" && idx > 0 && idx % limit === 0 && ( */}
              {paginationMode === "stream" && pageStartAt.has(idx) && (
                <div className="col-span-full">
                  <StreamPageWaymarker
                    className="my-2 rounded-[16px] border border-white/[0.08]"
                    page={pageStartAt.get(idx)!}
                    limit={limit}
                    total={totalCount}
                    resourceName="Donors"
                  />
                </div>
              )}
              <DonorCard
                donor={donor}
                onClick={() => navigate(`/dashboard/donors/${(donor as any)._id}`)}
                onEdit={(e) => { e.stopPropagation(); navigate(`/dashboard/donors/edit/${(donor as any)._id}`); }}
                onDelete={(e) => { e.stopPropagation(); handleDeleteClick(donor); }}
                onRecordDonation={(e) => { e.stopPropagation(); navigate(`/dashboard/donations/new?donor=${(donor as any)._id}`); }}
              />
            </React.Fragment>
          ))
        ) : (
          <EmptyState query={searchQuery} onClear={clearFilters} />
        )}
      </div>

      {/* Hold-to-Load Circular Sentinel for Stream Pagination
      {paginationMode === "stream" && totalPages > 1 && (
        <HoldToLoadSentinel
          activePage={activePage}
          totalPages={totalPages}
          totalCount={totalCount}
          resourceName="donors"
          isLoadingMore={isLoadingMore || (isFetching && donors.length > 0)}
          onLoadMore={handleLoadMore}
        />
      )} */}
            <StreamSentinel
        binding={stream.sentinel}
        mode={paginationMode}
        totalPages={totalPages}
        totalCount={totalCount}
        resourceName="donors"
      />

      {/* ── Kinetic Dial Bead Pagination Controller ───────────────────────── */}
      {totalPages > 1 && (
        <KineticDialBead
          activePage={activePage}
          totalPages={totalPages}
          mode={paginationMode}
          // onPageJump={jumpToPage}
          onPageJump={stream.handleDialPageJump}
          onModeToggle={() => setPaginationMode(paginationMode === "stream" ? "paged" : "stream")}
          onScrollToTop={stream.handleScrollToTop}
        />
      )}

      {/* ── Delete dialog ───────────────────────────────────────────────────── */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dashboard.donorsPage.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("dashboard.donorsPage.deleteConfirmDesc", { name: donorToDelete?.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={isDeleting}
              onClick={() => setDonorToDelete(null)}
              className="rounded-xl"
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting…" : t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Donors1;