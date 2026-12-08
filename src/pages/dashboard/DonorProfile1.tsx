import { useMemo, useState, useSyncExternalStore, useLayoutEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportDonorDonationsPdf } from "@/lib/exportDonationPdf";
import { DonationExportStudio } from "@/components/dashboard/export/DonationExportStudio";
import type { DocumentType } from "@/types/export";
import { donorApi } from "@/services/api.service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { endOfDay, isSameDay, startOfDay, startOfYear, subMonths } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  Mail, Phone, MapPin, CalendarIcon, ChevronDown, ChevronUp,
  DollarSign, Gift, Repeat, Edit, AlertCircle, ArrowLeft,
  Building2, User, Trash2, Plus, MoreHorizontal, Download,
  X, Clock, ExternalLink, Landmark, Globe, ShieldCheck,
  CalendarDays, Package, Droplet, GraduationCap, Zap, Baby, Activity, Loader2,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import gsap from "gsap";
import { usePermission } from "@/components/PermissionGate";

const NS = "dashboard.donorProfile";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (cb) => { const m = window.matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia(query).matches,
    () => false,
  );

const fmt = (amount: number, currency = "ETB") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

const fmtDate = (d?: string | null) => {
  if (!d) return "N/A";
  const date = new Date(d);
  return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const DONOR_TYPE_CFG: Record<string, { cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
  Individual:   { cls: "text-sky-500 bg-sky-500/10 border-sky-500/20",     Icon: User },
  Corporate:    { cls: "text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/20", Icon: Building2 },
  Foundation:   { cls: "text-[#0D9488] bg-[#0D9488]/10 border-[#0D9488]/20", Icon: Building2 },
  Organization: { cls: "text-amber-500 bg-amber-500/10 border-amber-500/20",  Icon: Globe },
  Embassy:      { cls: "text-rose-500 bg-rose-500/10 border-rose-500/20",   Icon: Landmark },
};

const PRIMARY_AID_MAP: Record<string, { label: string; Icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  emergency_relief:  { label: "Emergency Relief",  Icon: Zap,           color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
  child_welfare:     { label: "Child Welfare",     Icon: Baby,          color: "text-blue-500",  bg: "bg-blue-500/10 border-blue-500/20" },
  medical_aid:       { label: "Medical Aid",       Icon: Activity,      color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
  food_distribution: { label: "Food Distribution", Icon: Package,       color: "text-rose-500",  bg: "bg-rose-500/10 border-rose-500/20" },
  education_fund:    { label: "Education Fund",    Icon: GraduationCap, color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/20" },
  wash_programs:     { label: "WASH Programs",     Icon: Droplet,       color: "text-cyan-500",  bg: "bg-cyan-500/10 border-cyan-500/20" },
  other:             { label: "General Support",   Icon: Globe,         color: "text-slate-400", bg: "bg-slate-400/10 border-slate-400/20" },
};

// ─── Shared sub-components ────────────────────────────────────────────────────

/** Same section-label divider as FamilyProfile1 */
const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-5 mt-8 first:mt-0 anim-in">
    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">
      {children}
    </span>
    <div className="flex-1 h-px bg-border/25" />
  </div>
);

const StatChip = ({
  icon: Icon, label, value, color,
}: { icon: typeof DollarSign; label: string; value: string | number; color: string }) => (
  <div className="anim-in flex items-center gap-3 bg-background/25 border border-border/20 rounded-2xl px-4 py-3 shrink-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/40 transition-colors duration-150">
    <Icon className={cn("w-4 h-4 shrink-0", color)} />
    <div>
      <div className="text-lg font-bold leading-none tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5 whitespace-nowrap">{label}</div>
    </div>
  </div>
);

/** Pill filter button */
const FilterPill = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    data-active={active ? "true" : "false"}
    className={cn(
      "event-tab-pill inline-flex h-8 items-center rounded-full border px-3.5 text-[12px] font-medium touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
      active
        ? "border-transparent bg-foreground text-background shadow-sm"
        : "border-border/30 bg-background/25 text-muted-foreground",
    )}
  >
    {label}
  </button>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const ProfileSkeleton = () => (
  <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] overflow-hidden">
    <div className="hidden lg:flex flex-col w-[300px] xl:w-[330px] shrink-0 border-r border-border/20 p-6 gap-5">
      <Skeleton className="h-16 w-16 rounded-2xl" />
      <div className="space-y-3">
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="space-y-2 mt-4">{[1,2,3].map(i => <Skeleton key={i} className="h-4 w-full" />)}</div>
      <div className="space-y-2 mt-auto"><Skeleton className="h-10 w-full rounded-xl" /><Skeleton className="h-10 w-full rounded-xl" /></div>
    </div>
    <div className="flex-1 p-6 space-y-6">
      <div className="flex gap-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-28 rounded-2xl" />)}</div>
      <Skeleton className="h-px w-full" />
      <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>
    </div>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const DonorProfile1 = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { canEditRecord } = usePermission();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [historyStatus, setHistoryStatus] = useState("all");
  const [historyType, setHistoryType] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [exportStudioOpen, setExportStudioOpen] = useState(false);
  const [exportStudioMode, setExportStudioMode] = useState<DocumentType>("annual-statement");
  const [selectedExportDonations, setSelectedExportDonations] = useState<any[]>([]);

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const sidebarRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const animatedIdRef = useRef<string | null>(null);

  // ── Data ──────────────────────────────────────────────────────────────────

  const { data: donor, isLoading, error } = useQuery({
    queryKey: ["donor", id],
    queryFn: async () => { if (!id) throw new Error("No donor ID"); const r = await donorApi.getById(id); return r.data; },
    enabled: !!id,
    staleTime: 0,
    refetchOnMount: true,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const presets = useMemo(() => {
    const today = new Date();
    return [
      { key: "all", label: t(`${NS}.allTime`),       from: undefined,           to: undefined },
      { key: "year",label: t(`${NS}.thisYear`),       from: startOfYear(today),  to: today },
      { key: "3m",  label: t(`${NS}.last3Months`),    from: subMonths(today, 3), to: today },
      { key: "12m", label: t(`${NS}.last12Months`),   from: subMonths(today, 12),to: today },
    ];
  }, [t]);

  const filteredDonations = useMemo(() => {
    if (!donor?.donations) return [];
    return donor.donations
      .filter((d: any) => {
        if (historyStatus !== "all" && d.status !== historyStatus) return false;
        if (historyType !== "all" && d.donationType !== historyType) return false;
        const received = d.receivedAt ? new Date(d.receivedAt) : null;
        if (dateRange?.from && received && received < startOfDay(dateRange.from)) return false;
        if (dateRange?.to && received && received > endOfDay(dateRange.to)) return false;
        return true;
      })
      .sort((a: any, b: any) => {
        const da = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
        const db = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
        return db - da;
      });
  }, [donor?.donations, historyStatus, historyType, dateRange]);

  const activeFilterCount =
    (historyStatus !== "all" ? 1 : 0) +
    (historyType   !== "all" ? 1 : 0) +
    (dateRange ? 1 : 0);

  const formatRangeLabel = (range: DateRange | undefined) => {
    if (!range?.from) return t(`${NS}.allTime`);
    const withYear = !!range.to && range.from.getFullYear() !== range.to.getFullYear();
    const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}) };
    const start = range.from.toLocaleDateString("en-US", opts);
    if (!range.to) return start;
    return `${start} – ${range.to.toLocaleDateString("en-US", opts)}`;
  };

  const isPresetActive = (from?: Date, to?: Date) =>
    from && to
      ? !!dateRange?.from && !!dateRange?.to && isSameDay(from, dateRange.from) && isSameDay(to, dateRange.to)
      : !dateRange;

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleDeleteDonor = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await donorApi.delete(id);
      toast({ title: t(`${NS}.toastDeleteTitle`), description: t(`${NS}.toastDeleteDesc`) });
      queryClient.invalidateQueries({ queryKey: ["donors"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/dashboard/donors");
    } catch (err: any) {
      toast({ title: t(`${NS}.toastDeleteErrTitle`), description: err.response?.data?.message || t(`${NS}.toastDeleteErrDesc`), variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleOpenExportStudio = (targetDonations?: any[], mode: DocumentType = "annual-statement") => {
    const list = targetDonations || filteredDonations;
    setSelectedExportDonations(list);
    setExportStudioMode(mode);
    setExportStudioOpen(true);
  };

  // ── Animations (once per donor ID; <= 300ms ease-out with reduced-motion fallback)

  useLayoutEffect(() => {
    if (isLoading || !donor) return;
    const donorKey = (donor as any)._id || donor.id || id || "__donor__";
    if (animatedIdRef.current === donorKey) return;
    animatedIdRef.current = donorKey;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      [sidebarRef.current, contentRef.current].forEach((el) => {
        if (!el) return;
        const els = el.querySelectorAll(".anim-in");
        if (!els.length) return;
        gsap.fromTo(
          els,
          { opacity: 0, y: 8, scale: 0.99 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.24,
            stagger: 0.035,
            ease: "power3.out",
            force3D: true,
            overwrite: "auto",
            clearProps: "opacity,transform",
          },
        );
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      [sidebarRef.current, contentRef.current].forEach((el) => {
        if (!el) return;
        const els = el.querySelectorAll(".anim-in");
        if (!els.length) return;
        gsap.fromTo(
          els,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.15,
            ease: "power2.out",
            overwrite: "auto",
            clearProps: "opacity",
          },
        );
      });
    });

    return () => mm.revert();
  }, [isLoading, donor, id]);

  // ── Loading / error ───────────────────────────────────────────────────────

  if (isLoading) return <ProfileSkeleton />;

  if (error || !donor) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-4">
        <AlertCircle className="w-10 h-10 text-destructive opacity-60" />
        <p className="text-muted-foreground text-center">{(error as any)?.response?.data?.message || t(`${NS}.loadErr`)}</p>
        <Button
          type="button"
          variant="plain"
          className="form-btn-cancel rounded-xl h-10 px-4 text-sm font-medium touch-manipulation"
          onClick={() => navigate("/dashboard/donors")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Donors
        </Button>
      </div>
    );
  }

  const typeCfg = DONOR_TYPE_CFG[donor.donorType] || DONOR_TYPE_CFG.Individual;
  const initials = donor.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const donatedThisMonth = (donor.lastDonationAt && new Date(donor.lastDonationAt) >= startOfMonth) ||
    donor.donations?.some((d: any) => d.receivedAt && new Date(d.receivedAt) >= startOfMonth);
  const isActive = donatedThisMonth || donor.isActive;
  const activeRecurring = donor.recurringDonations?.filter((rd: any) => rd.isActive).length || 0;

  const isEmbassy = donor.donorType === "Embassy";
  const isOrganization = donor.donorType === "Organization";
  const isInstitutional = isEmbassy || isOrganization;
  const primaryAidCfg = donor.primaryAid && PRIMARY_AID_MAP[donor.primaryAid]
    ? PRIMARY_AID_MAP[donor.primaryAid]
    : { label: donor.primaryAid ? String(donor.primaryAid).replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "General Relief", Icon: isEmbassy ? Landmark : Globe, color: isEmbassy ? "text-rose-400" : "text-amber-400", bg: isEmbassy ? "bg-rose-500/10 border-rose-500/20" : "bg-amber-500/10 border-amber-500/20" };
  const PrimaryAidIcon = primaryAidCfg.Icon;

  const estYears = (() => {
    if (!donor.establishmentDate) return null;
    const est = new Date(donor.establishmentDate);
    if (isNaN(est.getTime())) return null;
    return Math.max(0, new Date().getFullYear() - est.getFullYear());
  })();

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] overflow-hidden">

      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-8%] w-[45%] h-[45%] bg-[#0D9488]/10 blur-[140px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-8%] w-[50%] h-[50%] bg-[#8B5CF6]/12 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] left-[8%] w-[28%] h-[28%] bg-[#38BDF8]/8 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[30%] left-[-12%] w-[120%] h-px bg-gradient-to-r from-transparent via-[#0D9488]/15 to-transparent rotate-[-8deg]" />
        <div className="absolute top-[72%] right-[-15%] w-[100%] h-px bg-gradient-to-l from-transparent via-[#8B5CF6]/15 to-transparent rotate-[6deg]" />
      </div>

      {/* Mobile top bar */}
      <div className="lg:hidden relative z-20 flex items-center justify-between px-4 py-3 border-b border-border/15 bg-background/40 backdrop-blur-md shrink-0">
        <Button
          type="button"
          variant="plain"
          size="sm"
          onClick={() => navigate("/dashboard/donors")}
          className="form-btn-ghost rounded-full px-3 -ml-2 h-9 touch-manipulation"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-sm">Donors</span>
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="plain"
              size="icon"
              aria-label="More donor actions"
              className="form-btn-ghost rounded-full h-9 w-9 touch-manipulation select-none focus:ring-0 focus-visible:ring-0"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            data-lenis-prevent
            className="w-48 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
          >
            {canEditRecord(donor.createdBy) ? (
              <>
                <DropdownMenuItem onClick={() => navigate(`/dashboard/donors/edit/${id}`)} className="py-2.5 gap-2 cursor-pointer touch-manipulation">
                  <Edit className="w-4 h-4" /> {t(`${NS}.edit`)}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="py-2.5 gap-2 cursor-pointer text-destructive focus:text-destructive touch-manipulation">
                  <Trash2 className="w-4 h-4" /> {t(`${NS}.delete`)}
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem disabled className="py-2.5 gap-2">
                 No Edit Access
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="relative z-10 flex flex-1 overflow-hidden">

        {/* ═══ DESKTOP SIDEBAR ═══ */}
        <aside
          ref={sidebarRef}
          className="hidden lg:flex flex-col w-[300px] xl:w-[330px] shrink-0 h-full overflow-y-auto border-r border-border/15 bg-background/15 backdrop-blur-sm px-6 py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          data-lenis-prevent
        >
          {/* Back */}
          <button
            type="button"
            onClick={() => navigate("/dashboard/donors")}
            className="anim-in flex items-center gap-1.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 touch-manipulation select-none mb-8 -ml-1 group w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded-lg px-1.5 py-1"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
            Back to Donors
          </button>

          {/* Avatar + name */}
          <div className="anim-in flex items-start gap-4 mb-5">
            <Avatar className="h-14 w-14 rounded-2xl shrink-0">
              <AvatarImage src={donor.avatar || undefined} className="rounded-2xl" />
              <AvatarFallback className="rounded-2xl bg-[#0D9488]/15 text-[#0D9488] font-bold text-lg">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="text-xl xl:text-2xl font-bold tracking-tight leading-tight">{donor.name}</h1>
              <span className="text-xs font-mono text-muted-foreground/60 bg-muted/20 px-2 py-0.5 rounded-full border border-border/20 mt-1 inline-block">
                {donor.donorCode}
              </span>
            </div>
          </div>

          {/* Type badge */}
          <div className="anim-in mb-4">
            <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border uppercase tracking-wide", typeCfg.cls)}>
              <typeCfg.Icon className="w-3 h-3" />
              {donor.donorType}
            </span>
          </div>

          {/* Institutional Badge for Embassy / Organization */}
          {isInstitutional && (
            <div className={cn(
              "anim-in mb-6 p-3.5 rounded-2xl border text-xs space-y-2 backdrop-blur-sm",
              isEmbassy
                ? "bg-rose-500/10 border-rose-500/20"
                : "bg-amber-500/10 border-amber-500/20"
            )}>
              <div className="flex items-center gap-2">
                {isEmbassy ? <Landmark className="w-4 h-4 text-rose-400 shrink-0" /> : <Globe className="w-4 h-4 text-amber-400 shrink-0" />}
                <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">
                  {isEmbassy ? "Diplomatic Mission" : "Institutional Partner"}
                </span>
                <span className={cn(
                  "ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-md border uppercase",
                  isEmbassy ? "text-rose-400 border-rose-400/30 bg-rose-400/10" : "text-amber-400 border-amber-400/30 bg-amber-400/10"
                )}>
                  Accredited
                </span>
              </div>
              <div className="space-y-1.5 pt-1.5 border-t border-border/15">
                {donor.establishmentDate && (
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-[10px] uppercase tracking-wider">Est.</span>
                    <span className="font-semibold text-foreground">{fmtDate(donor.establishmentDate)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[10px] uppercase tracking-wider">Aid Focus</span>
                  <span className="font-semibold text-foreground truncate max-w-[130px] text-right">{primaryAidCfg.label}</span>
                </div>
              </div>
            </div>
          )}

          {/* Activity status */}
          <div className="anim-in flex items-center gap-2 mb-6">
            <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" : "bg-muted-foreground/30")} />
            <span className="text-xs text-muted-foreground">{isActive ? "Active donor" : "Inactive"}</span>
            {donor.registeredAt && (
              <span className="text-[10px] text-muted-foreground/40 ml-auto flex items-center gap-1">
                <Clock className="w-3 h-3" /> {fmtDate(donor.registeredAt)}
              </span>
            )}
          </div>

          {/* Contact */}
          {(donor.email || donor.phone || donor.city || donor.country) && (
            <>
              <div className="anim-in flex items-center gap-3 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/40">Contact</span>
                <div className="flex-1 h-px bg-border/20" />
              </div>
              <div className="anim-in space-y-2.5 mb-8">
                {donor.email && (
                  <a href={`mailto:${donor.email}`} className="flex items-center gap-2.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-colors duration-150 group touch-manipulation">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{donor.email}</span>
                  </a>
                )}
                {donor.phone && (
                  <a href={`tel:${donor.phone}`} className="flex items-center gap-2.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-colors duration-150 group touch-manipulation">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{donor.phone}</span>
                  </a>
                )}
                {(donor.city || donor.country) && (
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{[donor.city, donor.country].filter(Boolean).join(", ")}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Address / Notes */}
          {(donor.address || donor.notes) && (
            <>
              <div className="anim-in flex items-center gap-3 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/40">Details</span>
                <div className="flex-1 h-px bg-border/20" />
              </div>
              <div className="anim-in space-y-3 mb-8">
                {donor.address && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{donor.address}</p>
                )}
                {donor.notes && (
                  <div>
                    <p className={cn("text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap", !notesExpanded && "line-clamp-4")}>
                      {donor.notes}
                    </p>
                    {donor.notes.length > 180 && (
                      <button
                        type="button"
                        onClick={() => setNotesExpanded(v => !v)}
                        className="form-btn-ghost text-[11px] mt-1.5 px-2 py-1 -ml-2 rounded-lg flex items-center gap-1 touch-manipulation"
                      >
                        {notesExpanded ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> More</>}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Desktop actions */}
          <div className="anim-in mt-auto pt-4 border-t border-border/15 space-y-2">
            <Button
              type="button"
              variant="plain"
              className="form-btn-primary w-full rounded-xl h-10 font-semibold text-sm touch-manipulation"
              onClick={() => navigate(`/dashboard/donations/new?donor=${id}`)}
            >
              <Plus className="w-4 h-4 mr-2" /> {t(`${NS}.recordDonation`)}
            </Button>
            {canEditRecord(donor.createdBy) && (
              <>
                <Button
                  type="button"
                  variant="plain"
                  className="form-btn-cancel w-full rounded-xl h-10 text-sm font-medium touch-manipulation"
                  onClick={() => navigate(`/dashboard/donors/edit/${id}`)}
                >
                  <Edit className="w-4 h-4 mr-2" /> {t(`${NS}.edit`)}
                </Button>
                <Button
                  type="button"
                  variant="plain"
                  className="form-btn-destructive-outline w-full rounded-xl h-10 text-sm font-medium touch-manipulation"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> {t(`${NS}.delete`)}
                </Button>
              </>
            )}
          </div>
        </aside>

        {/* ═══ MAIN CONTENT ═══ */}
        <main
          ref={contentRef}
          className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          data-lenis-prevent
        >
          {/* Mobile identity */}
          <div className="lg:hidden mb-6 anim-in">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-14 w-14 rounded-2xl shrink-0">
                <AvatarImage src={donor.avatar || undefined} className="rounded-2xl" />
                <AvatarFallback className="rounded-2xl bg-[#0D9488]/15 text-[#0D9488] font-bold text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight leading-tight truncate">{donor.name}</h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs font-mono text-muted-foreground/60 bg-muted/20 px-2 py-0.5 rounded-full border border-border/20">{donor.donorCode}</span>
                  <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide", typeCfg.cls)}>
                    <typeCfg.Icon className="w-2.5 h-2.5" /> {donor.donorType}
                  </span>
                  {isInstitutional && (
                    <span className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide",
                      isEmbassy ? "text-rose-400 border-rose-400/30 bg-rose-400/10" : "text-amber-400 border-amber-400/30 bg-amber-400/10"
                    )}>
                      <ShieldCheck className="w-2.5 h-2.5" /> Accredited
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stats chips */}
          <div className="flex flex-wrap gap-2.5 mb-2">
            <StatChip icon={DollarSign} label="Total Donated" value={fmt(Number(donor.totalDonated || 0))} color="text-[#0D9488]" />
            <StatChip icon={Gift}       label="Donations"     value={donor.donations?.length || 0}          color="text-[#8B5CF6]" />
            {activeRecurring > 0 && (
              <StatChip icon={Repeat}   label="Recurring"     value={activeRecurring}                        color="text-[#38BDF8]" />
            )}
            {donor.lastDonationAt && (
              <StatChip icon={Clock}    label="Last Gift"     value={fmtDate(donor.lastDonationAt)}          color="text-emerald-500" />
            )}
          </div>

          {/* ═══ Institutional Overview Banner (Embassy & Organization) ═══ */}
          {isInstitutional && (
            <div className={cn(
              "anim-in relative overflow-hidden rounded-3xl border mt-5 p-5 sm:p-6 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200",
              isEmbassy
                ? "bg-gradient-to-br from-rose-500/[0.09] via-rose-500/[0.03] to-background/40 border-rose-500/25 shadow-[0_8px_30px_rgb(244_63_94/0.06)]"
                : "bg-gradient-to-br from-amber-500/[0.09] via-amber-500/[0.03] to-background/40 border-amber-500/25 shadow-[0_8px_30px_rgb(245_158_11/0.06)]"
            )}>
              {/* Ambient watermark/glow in top-right */}
              <div
                className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-20"
                style={{ background: isEmbassy ? "#f43f5e" : "#f59e0b" }}
              />

              {/* Card Header */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/15">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0",
                    isEmbassy
                      ? "bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.25)]"
                      : "bg-amber-500/15 border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                  )}>
                    {isEmbassy ? <Landmark className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-[0.16em]",
                        isEmbassy ? "text-rose-400" : "text-amber-400"
                      )}>
                        {isEmbassy ? "Diplomatic Mission & Bilateral Cooperation" : "Institutional Partner & Humanitarian Mandate"}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                      {isEmbassy ? "Official Foreign Mission Aid Profile" : "Accredited NGO / Organization Profile"}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border",
                    isEmbassy
                      ? "text-rose-300 border-rose-500/30 bg-rose-500/10"
                      : "text-amber-300 border-amber-500/30 bg-amber-500/10"
                  )}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {isEmbassy ? "Accredited Diplomatic Channel" : "Verified Institutional Partner"}
                  </span>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                {/* Primary Aid Focus */}
                <div className="flex flex-col bg-background/30 rounded-2xl border border-border/15 p-3.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 transition-colors duration-150">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center border", primaryAidCfg.bg)}>
                      <PrimaryAidIcon className={cn("w-3.5 h-3.5", primaryAidCfg.color)} />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">Strategic Aid Focus</span>
                  </div>
                  <div className="text-sm font-bold text-foreground">
                    {primaryAidCfg.label}
                  </div>
                  <span className="text-[11px] text-muted-foreground/60 mt-1 leading-snug">
                    Primary sector designated for direct grants & relief programs
                  </span>
                </div>

                {/* Establishment & History */}
                <div className="flex flex-col bg-background/30 rounded-2xl border border-border/15 p-3.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 transition-colors duration-150">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center border bg-muted/20 border-border/15 text-muted-foreground">
                      <CalendarDays className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">Establishment</span>
                  </div>
                  <div className="text-sm font-bold text-foreground">
                    {donor.establishmentDate ? fmtDate(donor.establishmentDate) : "Official Registry"}
                  </div>
                  <span className="text-[11px] text-muted-foreground/60 mt-1 leading-snug">
                    {estYears !== null ? `${estYears} year${estYears === 1 ? "" : "s"} of operations` : "Registered institutional partner"}
                  </span>
                </div>

                {/* Diplomatic Jurisdiction / Operations */}
                <div className="flex flex-col bg-background/30 rounded-2xl border border-border/15 p-3.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 transition-colors duration-150">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center border bg-muted/20 border-border/15 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      {isEmbassy ? "Jurisdiction / Mission" : "Headquarters"}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-foreground truncate">
                    {[donor.city, donor.country].filter(Boolean).join(", ") || "International / Bilateral"}
                  </div>
                  <span className="text-[11px] text-muted-foreground/60 mt-1 leading-snug truncate">
                    {donor.address || "Official diplomatic or NGO mission registry"}
                  </span>
                </div>
              </div>

              {/* Institutional Notes / Mandate excerpt if present */}
              {donor.notes && (
                <div className="relative z-10 mt-4 pt-3.5 border-t border-border/15 flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                    <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground/60" />
                    <span>Mandate & Cooperation Notes</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed bg-background/20 rounded-xl p-3 border border-border/10">
                    {donor.notes}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Mobile contact */}
          {(donor.email || donor.phone) && (
            <div className="lg:hidden anim-in mt-5">
              <SectionLabel>Contact</SectionLabel>
              <div className="flex flex-wrap gap-2">
                {donor.email && (
                  <a href={`mailto:${donor.email}`} className="event-interactive-row flex items-center gap-2 bg-background/25 border border-border/20 rounded-xl px-3.5 py-2 text-sm [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 touch-manipulation select-none">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground" />{donor.email}
                  </a>
                )}
                {donor.phone && (
                  <a href={`tel:${donor.phone}`} className="event-interactive-row flex items-center gap-2 bg-background/25 border border-border/20 rounded-xl px-3.5 py-2 text-sm [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 touch-manipulation select-none">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" />{donor.phone}
                  </a>
                )}
                {(donor.city || donor.country) && (
                  <div className="flex items-center gap-2 bg-background/25 border border-border/20 rounded-xl px-3.5 py-2 text-sm">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />{[donor.city, donor.country].filter(Boolean).join(", ")}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Donation history ───────────────────────────────────────── */}
          <SectionLabel>
            Donation History · {filteredDonations.length} {filteredDonations.length === 1 ? "record" : "records"}
            {activeFilterCount > 0 && ` (filtered)`}
          </SectionLabel>

          {/* Filter bar */}
          <div className="anim-in bg-background/20 border border-border/15 rounded-2xl p-4 mb-4">
            <div className="flex flex-wrap items-start gap-x-6 gap-y-4">

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {[{ v: "all", l: t(`${NS}.allStatus`) }, { v: "received", l: t(`${NS}.received`) }, { v: "pledged", l: t(`${NS}.pledged`) }].map(o => (
                    <FilterPill key={o.v} label={o.l} active={historyStatus === o.v} onClick={() => setHistoryStatus(o.v)} />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {[{ v: "all", l: t(`${NS}.allTypes`) }, { v: "monetary", l: t(`${NS}.monetary`) }, { v: "in_kind", l: t(`${NS}.inKind`) }].map(o => (
                    <FilterPill key={o.v} label={o.l} active={historyType === o.v} onClick={() => setHistoryType(o.v)} />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">Date Range</p>
                <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      data-active={dateRange ? "true" : "false"}
                      className={cn(
                        "event-tab-pill inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        dateRange
                          ? "border-[#0D9488]/30 bg-[#0D9488]/10 text-[#0D9488] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#0D9488]/15"
                          : "border-border/30 bg-background/25 text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="h-3.5 w-3.5" />
                      <span className="tabular-nums">{formatRangeLabel(dateRange)}</span>
                      <ChevronDown className={cn("h-3 w-3 opacity-50 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none", rangeOpen && "rotate-180")} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-3 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl" align="start" sideOffset={8} data-lenis-prevent>
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {presets.map(p => (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => { setDateRange(p.from && p.to ? { from: p.from, to: p.to } : undefined); setRangeOpen(false); }}
                          data-active={isPresetActive(p.from, p.to) ? "true" : "false"}
                          className={cn(
                            "event-tab-pill inline-flex h-7 items-center rounded-full px-3 text-xs font-medium touch-manipulation select-none",
                            isPresetActive(p.from, p.to) ? "bg-foreground text-background" : "bg-muted/30 text-muted-foreground border border-transparent"
                          )}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <Calendar
                      mode="range"
                      selected={dateRange}
                      onSelect={(range) => { if (range?.from && range?.to) { setDateRange({ from: range.from, to: range.to }); setRangeOpen(false); } else { setDateRange(range ?? undefined); } }}
                      numberOfMonths={isDesktop ? 2 : 1}
                      className="rounded-xl"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-end gap-2 ml-auto">
                {activeFilterCount > 0 && (
                  <Button
                    type="button"
                    variant="plain"
                    size="sm"
                    onClick={() => { setHistoryStatus("all"); setHistoryType("all"); setDateRange(undefined); }}
                    className="form-btn-ghost inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-medium touch-manipulation"
                  >
                    <X className="w-3 h-3" /> Clear
                  </Button>
                )}
                <Button
                  type="button"
                  variant="plain"
                  size="sm"
                  onClick={() => handleOpenExportStudio(filteredDonations, "annual-statement")}
                  disabled={filteredDonations.length === 0}
                  className="form-btn-cancel h-8 rounded-full px-3.5 text-xs font-medium touch-manipulation"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5 text-[#0D9488]" /> Export Proof & Statement
                </Button>
              </div>
            </div>
          </div>

          {/* Donation timeline */}
          {filteredDonations.length === 0 ? (
            <div className="anim-in flex flex-col items-center justify-center py-12 gap-3 bg-background/15 border border-border/15 rounded-2xl text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted/20 flex items-center justify-center">
                <Gift className="w-7 h-7 text-muted-foreground/30" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                {activeFilterCount > 0 ? t(`${NS}.noDonationsMatch`) : "No donations yet"}
              </p>
              {activeFilterCount === 0 && (
                <Button
                  type="button"
                  variant="plain"
                  size="sm"
                  className="form-btn-primary rounded-xl text-xs h-8 px-3.5 font-semibold touch-manipulation"
                  onClick={() => navigate(`/dashboard/donations/new?donor=${id}`)}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> Record First Donation
                </Button>
              )}
            </div>
          ) : (
            <div className="relative space-y-3">
              <div className="absolute left-[4px] top-4 bottom-4 w-px bg-gradient-to-b from-[#0D9488]/40 via-border/20 to-transparent" />
              {filteredDonations.map((donation: any) => {
                const detailPath = `/dashboard/donations/${donation.id || donation._id}`;
                return (
                <div key={donation._id || donation.id} className="anim-in relative pl-6">
                  <div className="absolute left-0 top-4 w-2.5 h-2.5 rounded-full bg-[#0D9488] border-2 border-background shadow-sm" />
                  <div
                    role="button"
                    tabIndex={0}
                    data-clickable="true"
                    onClick={() => navigate(detailPath)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(detailPath);
                      }
                    }}
                    className="event-interactive-row bg-background/25 border border-border/20 rounded-2xl p-4 cursor-pointer group touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {/* <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm tabular-nums">
                          {donation.donationType === "monetary"
                            ? fmt(Number(donation.originalAmount ?? donation.amount) || 0, donation.originalCurrency ?? donation.currency)
                            : t("dashboard.donationsPage.typeInKind")}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-[11px] text-muted-foreground">{fmtDate(donation.receivedAt)}</span>
                          {donation.event && <span className="text-[11px] text-muted-foreground/70">· {donation.event.title}</span>}
                          {donation.family && <span className="text-[11px] text-muted-foreground/70">· {donation.family.familyName}</span>}
                        </div>
                        {donation.notes && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">{donation.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenExportStudio([donation], "single-receipt");
                          }}
                          title="Export Certified Tax Receipt"
                          className="form-btn-cancel h-8 sm:h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 touch-manipulation shrink-0"
                        >
                          <Download className="w-3 h-3 text-[#0D9488]" />
                          <span>Receipt</span>
                        </button>
                        <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide",
                          donation.status === "received" ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
                          : donation.status === "pledged" ? "text-amber-500 bg-amber-500/10 border-amber-500/20"
                          : "text-muted-foreground bg-muted/20 border-border/20"
                        )}>
                          {donation.status}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground/20 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/50 transition-colors duration-150" />
                      </div>
                    </div> */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm tabular-nums">
                          {donation.donationType === "monetary"
                            ? fmt(Number(donation.originalAmount ?? donation.amount) || 0, donation.originalCurrency ?? donation.currency)
                            : t("dashboard.donationsPage.typeInKind")}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
                          <span className="text-[11px] text-muted-foreground">{fmtDate(donation.receivedAt)}</span>
                          {donation.event && <span className="text-[11px] text-muted-foreground/70">· {donation.event.title}</span>}
                          {donation.family && <span className="text-[11px] text-muted-foreground/70">· {donation.family.familyName}</span>}
                        </div>
                        {donation.notes && <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">{donation.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenExportStudio([donation], "single-receipt");
                          }}
                          title="Export Certified Tax Receipt"
                          className="form-btn-cancel h-8 sm:h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 touch-manipulation shrink-0"
                        >
                          <Download className="w-3 h-3 text-[#0D9488]" />
                          <span>Receipt</span>
                        </button>
                        <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide",
                          donation.status === "received" ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
                          : donation.status === "pledged" ? "text-amber-500 bg-amber-500/10 border-amber-500/20"
                          : "text-muted-foreground bg-muted/20 border-border/20"
                        )}>
                          {donation.status}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 ml-auto sm:ml-0 text-muted-foreground/20 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/50 transition-colors duration-150" />
                      </div>
                    </div>
                    {donation.originalCurrency && donation.originalCurrency !== "ETB" && (
                      <p className="text-[11px] text-muted-foreground/50 mt-1 tabular-nums">≈ {fmt(Number(donation.amount || 0))}</p>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Mobile bottom dock */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[44] px-4 pt-3 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] bg-background/85 backdrop-blur-xl border-t border-border/15 flex items-center gap-3">
        <Button
          type="button"
          variant="plain"
          className="form-btn-primary flex-1 rounded-full h-11 font-semibold text-sm touch-manipulation"
          onClick={() => navigate(`/dashboard/donations/new?donor=${id}`)}
        >
          <Plus className="w-4 h-4 mr-2" /> {t(`${NS}.recordDonation`)}
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="plain"
              size="icon"
              aria-label="More donor actions"
              className="form-btn-cancel h-11 w-11 rounded-full shrink-0 touch-manipulation select-none focus:ring-0 focus-visible:ring-0"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            sideOffset={8}
            data-lenis-prevent
            className="w-48 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
          >
            <DropdownMenuItem onClick={() => navigate(`/dashboard/donors/edit/${id}`)} className="py-3 gap-2 cursor-pointer touch-manipulation">
              <Edit className="w-4 h-4" /> {t(`${NS}.edit`)}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="py-3 gap-2 cursor-pointer text-destructive focus:text-destructive touch-manipulation">
              <Trash2 className="w-4 h-4" /> {t(`${NS}.delete`)}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Delete dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl p-5 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`${NS}.deleteTitle`)}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans
                i18nKey={`${NS}.deleteDesc`}
                values={{ name: donor?.name ?? "" }}
                components={{ strong: <strong className="font-semibold text-foreground" /> }}
              />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={isDeleting}
              className="form-btn-cancel rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground touch-manipulation mt-0"
            >
              {t(`${NS}.cancel`)}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDonor}
              disabled={isDeleting}
              className="form-btn-destructive rounded-xl border-0 touch-manipulation"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  {t(`${NS}.deleting`)}
                </>
              ) : (
                t(`${NS}.deleteDonorBtn`)
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Export studio */}
      <DonationExportStudio
        open={exportStudioOpen}
        onOpenChange={setExportStudioOpen}
        donor={donor}
        donations={selectedExportDonations.length > 0 ? selectedExportDonations : (donor?.donations || [])}
        initialDocumentType={exportStudioMode}
        contextTitle={donor?.name ? `${donor.name} (${donor.donorCode || "DNR"})` : undefined}
      />
    </div>
  );
};

export default DonorProfile1;
