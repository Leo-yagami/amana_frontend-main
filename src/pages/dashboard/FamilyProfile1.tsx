import { useState, useEffect, useMemo, useCallback, useLayoutEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { familyApi, supportHistoryApi } from "@/services/api.service";
import RecordSupportModal from "./components/RecordSupportModal";
// PREVIOUS:
// import type { Family, Beneficiary, SupportHistory } from "@/types/api";
import type { Family, Beneficiary, SupportHistory, FamilyDocument } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Phone,
  Mail,
  AlertCircle,
  UserPlus,
  Heart,
  FileText,
  Home,
  Edit,
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  User,
  Baby,
  Accessibility,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Calendar,
  Package,
  Banknote,
  Clock,
  Upload,
  Download,
  Trash2,
  Eye,
  Loader2,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import RegistrationStatusBadge from "@/components/RegistrationStatusBadge";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import FamilyVerificationModal from "./components/verification/FamilyVerificationModal";
import MemberProfileModal from "./components/MemberProfileModal";
import { useFamilyStatusMutations } from "./components/verification/useFamilyStatusMutations";
import { updateMemberInList, syncFamilyHeadWithMembers } from "@/utils/familyMemberUtils";
import { normalizeSupportHistoryList } from "@/utils/supportHistory";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import gsap from "gsap";
import { usePermission } from "@/components/PermissionGate";

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatDate = (d?: string | null) => {
  if (!d) return "N/A";
  const date = new Date(d);
  return isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const URGENCY_CFG: Record<string, { label: string; cls: string }> = {
  critical: { label: "Critical", cls: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
  high:     { label: "High",     cls: "text-orange-500 bg-orange-500/10 border-orange-500/20" },
  medium:   { label: "Medium",   cls: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
  low:      { label: "Low",      cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
};

const SUPPORT_TYPE_CFG: Record<string, { icon: typeof Package; color: string }> = {
  food_package:  { icon: Package,  color: "text-amber-500" },
  financial:     { icon: Banknote, color: "text-emerald-500" },
  medical_aid:   { icon: Heart,    color: "text-rose-500" },
  default:       { icon: Package,  color: "text-muted-foreground" },
};

const resolveDocUrl = (url?: string) => {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  const apiOrigin = import.meta.env.VITE_API_URL || "";
  return `${apiOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
};

const isImageUrl = (url?: string) => {
  if (!url) return false;
  return (
    url.startsWith("data:image") ||
    url.startsWith("blob:") ||
    /\.(jpe?g|png|webp|gif|svg|avif|bmp)(\?.*)?$/i.test(url)
  );
};
const getFileExt = (url: string, mime?: string) => {
  const match = url.split("?")[0].match(/\.([a-z0-9]+)$/i);
  if (match) return match[1];
  if (mime) return mime.split("/")[1]?.split("+")[0] || "";
  return "";
};

// ─── Skeleton loader ─────────────────────────────────────────────────────────

const ProfileSkeleton = () => (
  <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] overflow-hidden">
    {/* Sidebar skeleton */}
    <div className="hidden lg:flex flex-col w-[300px] xl:w-[340px] shrink-0 border-r border-border/20 p-6 gap-5">
      <Skeleton className="h-4 w-20 rounded-full" />
      <div className="space-y-3 mt-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="space-y-2 mt-4">
        {[1,2,3].map(i => <Skeleton key={i} className="h-4 w-full" />)}
      </div>
      <div className="space-y-2 mt-auto">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    </div>
    {/* Content skeleton */}
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex gap-3">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-28 rounded-2xl" />)}
      </div>
      <Skeleton className="h-px w-full" />
      <div className="flex gap-3">
        {[1,2,3].map(i => <Skeleton key={i} className="h-28 w-40 rounded-2xl" />)}
      </div>
      <Skeleton className="h-px w-full" />
      <div className="space-y-4">
        {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
      </div>
    </div>
  </div>
);

// ─── Section label divider ───────────────────────────────────────────────────

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-5 mt-8 first:mt-0 anim-in">
    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">
      {children}
    </span>
    <div className="flex-1 h-px bg-border/25" />
  </div>
);

// ─── Stat chip ───────────────────────────────────────────────────────────────

const StatChip = ({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  color: string;
}) => (
  <div className="anim-in flex items-center gap-3 bg-background/25 border border-border/20 rounded-2xl px-4 py-3 shrink-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/40 transition-colors duration-150">
    <Icon className={cn("w-4 h-4 shrink-0", color)} />
    <div>
      <div className="text-lg font-bold leading-none tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5 whitespace-nowrap">{label}</div>
    </div>
  </div>
);

// ─── Member card ─────────────────────────────────────────────────────────────

const MemberCard = ({
  member,
  t,
  onClick,
  isHead = false,
}: {
  member: Beneficiary;
  t: (key: string) => string;
  onClick: () => void;
  isHead?: boolean;
}) => {
  const age = member.ageGroup;
  const ageCfg = age === "child"
    ? { cls: "text-blue-500 bg-blue-500/10 border-blue-500/20" }
    : age === "teen"
    ? { cls: "text-purple-500 bg-purple-500/10 border-purple-500/20" }
    : { cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" };

  const exactAge = (member as any).age;
  const relationship = (member as any).relationshipToHead;

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="anim-in family-member-card shrink-0 w-36 sm:w-40 cursor-pointer group bg-background/25 border border-border/20 rounded-2xl p-4 flex flex-col gap-3 snap-start touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      {/* Avatar */}
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted/30 flex items-center justify-center border border-border/20">
        {member.photoUrl ? (
          <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" />
        ) : (
          <User className="w-6 h-6 text-muted-foreground/40" />
        )}
      </div>

      {/* Name */}
      <div>
        <p className="font-semibold text-sm leading-tight line-clamp-2 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground transition-colors duration-150">
          {member.fullName}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5 capitalize truncate">
          {isHead ? "Head of Family" : relationship || member.gender || "—"}
        </p>
      </div>

      {/* Badges */}
      <div className="flex flex-col gap-1 mt-auto">
        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border w-fit uppercase tracking-wide tabular-nums", ageCfg.cls)}>
          {exactAge ? `${exactAge} yrs` : (age || "—")}
        </span>
        {member.isOrphan && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border w-fit uppercase tracking-wide text-rose-500 bg-rose-500/10 border-rose-500/20">
            Orphan
          </span>
        )}
        {(member as any).memberClassification && (
          <FamilyClassificationBadge classification={(member as any).memberClassification} t={t} />
        )}
      </div>
    </div>
  );
};

// ─── Timeline entry ──────────────────────────────────────────────────────────

const TimelineEntry = ({ history, t }: { history: SupportHistory; t: (k: string) => string }) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = SUPPORT_TYPE_CFG[history.supportType] || SUPPORT_TYPE_CFG.default;
  const hasExtra = !!(history.description || history.itemsProvided || history.donor || history.volunteer || history.deliveredBy || history.notes);

  return (
    <div className="anim-in relative pl-6">
      {/* Timeline dot */}
      <div className="absolute left-0 top-4 w-2.5 h-2.5 rounded-full bg-[#F59E0B] border-2 border-background shadow-sm" />

      <div className="bg-background/25 border border-border/20 rounded-2xl overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:hover:border-border/35 transition-colors duration-150">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-background/40 border border-border/20 flex items-center justify-center shrink-0">
              <cfg.icon className={cn("w-4 h-4", cfg.color)} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm capitalize leading-tight">
                {history.supportType?.replace(/_/g, " ") || "Support"}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3 h-3 text-muted-foreground/50" />
                <span className="text-[11px] text-muted-foreground">{formatDate(history.supportDate)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {history.amountValue && (
              <div className="text-right">
                <p className="font-bold text-sm tabular-nums">
                  {Number(history.amountValue).toLocaleString()}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {history.currency || "ETB"}
                </p>
              </div>
            )}
            {hasExtra && (
              <button
                type="button"
                aria-expanded={expanded}
                aria-label={expanded ? "Collapse support details" : "Expand support details"}
                onClick={() => setExpanded(v => !v)}
                className="form-btn-ghost w-8 h-8 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0 touch-manipulation"
              >
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                    expanded && "rotate-180"
                  )}
                />
              </button>
            )}
          </div>
        </div>

        {/* Expanded content */}
        {expanded && hasExtra && (
          <div className="border-t border-border/20 px-4 pb-4 pt-3 space-y-3 animate-in fade-in-0 duration-150">
            {history.description && (
              <p className="text-sm text-muted-foreground leading-relaxed">{history.description}</p>
            )}

            {history.itemsProvided && Array.isArray(history.itemsProvided) && history.itemsProvided.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-1.5">
                  Items
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {history.itemsProvided.map((item: any, idx: number) => (
                    <span key={idx} className="text-xs bg-muted/30 border border-border/20 rounded-lg px-2 py-0.5">
                      {item.name} {item.quantity && `× ${item.quantity}`} {item.unit && item.unit}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground border-t border-border/15 pt-3 mt-3">
              {history.donor && (
                <span><span className="font-medium text-foreground/70">{t("familyProfile.donorLabel")}</span> {history.donor.name}</span>
              )}
              {history.volunteer && (
                <span><span className="font-medium text-foreground/70">{t("familyProfile.volunteerLabel")}</span> {history.volunteer.fullName}</span>
              )}
              {history.deliveredBy && (
                <span><span className="font-medium text-foreground/70">{t("familyProfile.deliveredByLabel")}</span> {history.deliveredBy}</span>
              )}
              {history.notes && (
                <span className="w-full"><span className="font-medium text-foreground/70">{t("familyProfile.notesLabel")}</span> {history.notes}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main component ──────────────────────────────────────────────────────────

const FamilyProfile1 = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const { canEditRecord } = usePermission();
  const queryClient = useQueryClient();

  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Beneficiary[]>([]);
  const [supportHistory, setSupportHistory] = useState<SupportHistory[]>([]);
  const [loadingFamily, setLoadingFamily] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showRecordSupportModal, setShowRecordSupportModal] = useState(false);
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);
  const { revertToPending } = useFamilyStatusMutations();
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);

  // ── Member modal states ──────────────────────────────────────────────────
  const [selectedMember, setSelectedMember] = useState<Beneficiary | null>(null);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  // ── Document management states ───────────────────────────────────────────
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<FamilyDocument | null>(null);
  const [docToDelete, setDocToDelete] = useState<FamilyDocument | null>(null);
  const [deletingDoc, setDeletingDoc] = useState(false);
  const [downloadingUrl, setDownloadingUrl] = useState<string | null>(null);

  const handleDownloadDocument = async (doc: FamilyDocument) => {
    const url = resolveDocUrl(doc.url);
    if (!url || downloadingUrl) return;
    setDownloadingUrl(doc.url);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const ext = getFileExt(url, blob.type);
      const base = (doc.title || "document").replace(/[\\/:*?"<>|]+/g, "_").trim();
      const filename = ext && !base.toLowerCase().endsWith(`.${ext.toLowerCase()}`) ? `${base}.${ext}` : base;

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      console.error("Download failed, falling back to new tab", err);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingUrl(null);
    }
  };

  const documents: FamilyDocument[] = useMemo(() => family?.documents || [], [family?.documents]);

  const contentRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const animatedIdRef = useRef<string | null>(null);

  // ── Data ──────────────────────────────────────────────────────────────────

  const getEffectiveClassification = useCallback(() => {
    if (family?.familyClassification && family.familyClassification.length > 0) {
      return family.familyClassification;
    }
    const memberClasses = new Set(
      (members || []).map((m) => (m as any).memberClassification).filter(Boolean)
    );
    return memberClasses.size > 0 ? Array.from(memberClasses) : [];
  }, [family?.familyClassification, members]);

  useEffect(() => {
    if (!id) return;
    animatedIdRef.current = null;
    fetchFamily();
    fetchSupportHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchFamily = async () => {
    if (!id) return;
    setLoadingFamily(true);
    try {
      const response = await familyApi.getById(id);
      const fam: Family = response.data;
      setFamily(fam);
      setMembers(fam.members || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch family",
        variant: "destructive",
      });
      navigate("/dashboard/families");
    } finally {
      setLoadingFamily(false);
    }
  };

  const fetchSupportHistory = async () => {
    if (!id) return;
    setLoadingHistory(true);
    try {
      const response = await supportHistoryApi.getAll({ familyId: id, limit: 50 });
      setSupportHistory(normalizeSupportHistoryList(response.data));
    } catch (error) {
      console.error("Failed to fetch support history", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleVerify = () => {
    setVerifyDialogOpen(true);
  };

  const handleUploadDocument = async () => {
    if (!family?._id || !uploadFile) return;
    if (uploadFile.size > 10 * 1024 * 1024) {
      toast({
        title: t("common.error") || "Error",
        description: "File size exceeds 10MB limit",
        variant: "destructive",
      });
      return;
    }

    setUploadingDoc(true);
    try {
      const uploadRes = await familyApi.uploadDocument(uploadFile);
      const fileUrl = uploadRes.data.url;
      const newDoc: FamilyDocument = {
        title: docTitle.trim() || uploadFile.name,
        url: fileUrl,
        uploadedAt: new Date().toISOString(),
      };
      const updatedDocs = [...(family.documents || []), newDoc];
      await familyApi.update(family._id, { documents: updatedDocs });
      setFamily((prev) => (prev ? { ...prev, documents: updatedDocs } : null));
      toast({
        title: t("common.success") || "Success",
        description: t("familyProfile.documentUploaded") || "Document uploaded successfully",
      });
      setUploadModalOpen(false);
      setUploadFile(null);
      setDocTitle("");
    } catch (err: any) {
      toast({
        title: t("common.error") || "Error",
        description: err.response?.data?.message || err.response?.data?.error || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDeleteDocument = async () => {
    if (!family?._id || !docToDelete) return;
    setDeletingDoc(true);
    try {
      const updatedDocs = (family.documents || []).filter(
        (d) => !(d.url === docToDelete.url && d.title === docToDelete.title)
      );
      await familyApi.update(family._id, { documents: updatedDocs });
      setFamily((prev) => (prev ? { ...prev, documents: updatedDocs } : null));
      toast({
        title: t("common.success") || "Success",
        description: t("familyProfile.documentDeleted") || "Document removed successfully",
      });
      setDocToDelete(null);
    } catch (err: any) {
      toast({
        title: t("common.error") || "Error",
        description: err.response?.data?.message || "Failed to delete document",
        variant: "destructive",
      });
    } finally {
      setDeletingDoc(false);
    }
  };

  const goToEdit = () => navigate(`/dashboard/families/${family?._id}/edit`);
  const goToEditMembers = () => navigate(`/dashboard/families/${family?._id}/edit?focus=members`);

  const handleSaveMember = async (updatedMember: any) => {
    if (!family) return;
    const targetIdx = (family.members || []).findIndex(
      (m: any, idx: number) =>
        (m._id && m._id === (selectedMember as any)?._id) ||
        (m.id && m.id === selectedMember?.id) ||
        idx === (selectedMember as any)?._index
    );
    const safeIdx = targetIdx !== -1 ? targetIdx : (selectedMember as any)?._index ?? 0;
    const updatedList = updateMemberInList(family.members || [], safeIdx, updatedMember);
    const { members: syncedMembers, familyHead } = syncFamilyHeadWithMembers(updatedList);

    const updatePayload = {
      ...family,
      familyHead,
      members: syncedMembers,
    };

    await familyApi.update(family._id, updatePayload);
    setFamily((prev: any) => ({
      ...prev,
      familyHead,
      members: syncedMembers,
    }));
    setMembers(syncedMembers as any);
    setSelectedMember(updatedMember);
    queryClient.invalidateQueries({ queryKey: ["families"] });
    queryClient.invalidateQueries({ queryKey: ["family", family._id] });
  };

  // ── Derived data ──────────────────────────────────────────────────────────

  const ageDistribution = useMemo(() => {
    return members.reduce(
      (acc, m) => {
        if (m.ageGroup === "child") acc.children++;
        else if (m.ageGroup === "teen") acc.teens++;
        else acc.adults++;
        return acc;
      },
      { children: 0, teens: 0, adults: 0 }
    );
  }, [members]);

  const orphanCount = useMemo(() => members.filter(m => m.isOrphan).length, [members]);

  const effectiveClassifications = getEffectiveClassification();

  // ── Animations (once per family ID; <= 300ms ease-out with reduced-motion fallback)

  useLayoutEffect(() => {
    if (!loadingFamily && family && animatedIdRef.current !== family._id) {
      animatedIdRef.current = family._id;

      if (!layoutRef.current) return;
      gsap.set(layoutRef.current, { visibility: "visible" });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = layoutRef.current?.querySelectorAll(".anim-in");
        if (!items?.length) return;
        gsap.fromTo(
          items,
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
          }
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const items = layoutRef.current?.querySelectorAll(".anim-in");
        if (!items?.length) return;
        gsap.fromTo(
          items,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.15,
            ease: "power2.out",
            overwrite: "auto",
            clearProps: "opacity",
          }
        );
      });

      return () => mm.revert();
    }
  }, [loadingFamily, family]);

  // ── Loading ───────────────────────────────────────────────────────────────

  if (loadingFamily) return <ProfileSkeleton />;

  if (!family) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-4">
        <AlertCircle className="w-10 h-10 text-destructive opacity-60" />
        <p className="text-muted-foreground text-center">{t("familyProfile.familyNotFound")}</p>
        <Button
          type="button"
          variant="plain"
          className="form-btn-cancel rounded-xl h-10 px-4 text-sm font-medium touch-manipulation"
          onClick={() => navigate("/dashboard/families")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] overflow-hidden bg-transparent">

      {/* ── Background atmosphere ─────────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-8%] right-[-8%] w-[45%] h-[45%] bg-[#F59E0B]/10 blur-[140px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-12%] left-[-8%] w-[50%] h-[50%] bg-[#6366F1]/12 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] left-[5%] w-[28%] h-[28%] bg-[#F43F5E]/8 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[28%] left-[-12%] w-[120%] h-px bg-gradient-to-r from-transparent via-[#F59E0B]/15 to-transparent rotate-[-8deg]" />
        <div className="absolute top-[72%] right-[-15%] w-[100%] h-px bg-gradient-to-l from-transparent via-[#6366F1]/15 to-transparent rotate-[6deg]" />
      </div>

      {/* ── Top bar (mobile only) ─────────────────────────────────────────── */}
      <div className="lg:hidden relative z-20 flex items-center justify-between px-4 py-3 border-b border-border/15 bg-background/40 backdrop-blur-md shrink-0">
        <Button
          type="button"
          variant="plain"
          size="sm"
          onClick={() => navigate("/dashboard/families")}
          className="form-btn-ghost rounded-full px-3 -ml-2 h-9 touch-manipulation"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-sm">{t("familyProfile.backToFamilies") || "Families"}</span>
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="plain"
              size="icon"
              aria-label="More family actions"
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
            {canEditRecord(family.createdBy) && family.registrationStatus !== "verified" && (
              <DropdownMenuItem onClick={handleVerify} className="py-2.5 gap-2 cursor-pointer touch-manipulation">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                {t("familyProfile.verifyFamily")}
              </DropdownMenuItem>
            )}
            {canEditRecord(family.createdBy) && family.registrationStatus === "verified" && (
              <>
                <DropdownMenuItem onClick={handleVerify} className="py-2.5 gap-2 cursor-pointer touch-manipulation">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Edit Classification
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={async () => {
                    await revertToPending(family);
                    fetchFamily();
                  }}
                  className="py-2.5 gap-2 cursor-pointer text-amber-600 focus:text-amber-600 touch-manipulation"
                >
                  <Clock className="w-4 h-4 text-amber-500" />
                  Mark as Pending
                </DropdownMenuItem>
              </>
            )}
            {canEditRecord(family.createdBy) && (
              <>
                <DropdownMenuItem onClick={goToEdit} className="py-2.5 gap-2 cursor-pointer touch-manipulation">
                  <Edit className="w-4 h-4" />
                  {t("familyProfile.editDetails")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={goToEditMembers} className="py-2.5 gap-2 cursor-pointer touch-manipulation">
                  <Users className="w-4 h-4" />
                  {t("familyProfile.manageMembers")}
                </DropdownMenuItem>
              </>
            )}
            {!canEditRecord(family.createdBy) && (
              <DropdownMenuItem disabled className="py-2.5 gap-2">
                 No Edit Access
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Main layout ───────────────────────────────────────────────────── */}
      <div
        ref={layoutRef}
        className="relative z-10 flex flex-1 overflow-hidden"
        style={{ visibility: animatedIdRef.current === family._id ? "visible" : "hidden" }}
      >

        {/* ═══════════════════════════════════════════════════════════════════
            DESKTOP SIDEBAR — sticky identity card
        ═══════════════════════════════════════════════════════════════════ */}
        <aside
          ref={sidebarRef}
          className="hidden lg:flex flex-col w-[300px] xl:w-[330px] shrink-0 h-full overflow-y-auto border-r border-border/15 bg-background/15 backdrop-blur-sm px-6 py-6 gap-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          data-lenis-prevent
        >
          {/* Back */}
          <button
            type="button"
            onClick={() => navigate("/dashboard/families")}
            className="anim-in flex items-center gap-1.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 touch-manipulation select-none mb-8 -ml-1 group w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 rounded-lg px-1.5 py-1"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
            {t("familyProfile.backToFamilies") || "Back to Families"}
          </button>

          {/* Family name */}
          <div className="anim-in mb-5">
            <h1 className="text-2xl xl:text-3xl font-bold tracking-tight leading-tight text-foreground mb-2">
              {family.familyName}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground/60 bg-muted/20 px-2.5 py-0.5 rounded-full border border-border/20">
                {family.familyCode}
              </span>
              <RegistrationStatusBadge status={family.registrationStatus} />
            </div>
          </div>

          {/* Classifications */}
          {effectiveClassifications.length > 0 && (
            <div className="anim-in flex flex-wrap gap-1.5 mb-6">
              {effectiveClassifications.map((c: string) => (
                <FamilyClassificationBadge key={c} classification={c} t={t} />
              ))}
            </div>
          )}

          {/* Registration date */}
          <div className="anim-in flex items-center gap-1.5 text-xs text-muted-foreground mb-8">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Registered {formatDate(family.createdAt)}</span>
          </div>

          {/* ── Contact ─────────────────────────── */}
          {(family.primaryPhone || family.secondaryPhone || family.email) && (
            <>
              <div className="anim-in flex items-center gap-3 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/40 whitespace-nowrap">Contact</span>
                <div className="flex-1 h-px bg-border/20" />
              </div>
              <div className="anim-in space-y-2.5 mb-8">
                {family.primaryPhone && (
                  <a href={`tel:${family.primaryPhone}`} className="flex items-center gap-2.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-colors duration-150 group touch-manipulation">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{family.primaryPhone}</span>
                  </a>
                )}
                {family.secondaryPhone && (
                  <a href={`tel:${family.secondaryPhone}`} className="flex items-center gap-2.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-colors duration-150 group touch-manipulation">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{family.secondaryPhone}</span>
                  </a>
                )}
                {family.email && (
                  <a href={`mailto:${family.email}`} className="flex items-center gap-2.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-colors duration-150 group touch-manipulation">
                    <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{family.email}</span>
                  </a>
                )}
              </div>
            </>
          )}

          {/* ── Status ──────────────────────────── */}
          <div className="anim-in flex items-center gap-3 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/40 whitespace-nowrap">Status</span>
            <div className="flex-1 h-px bg-border/20" />
          </div>
          <div className="anim-in space-y-2 mb-8">
            {family.urgencyLevel && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{t("familyProfile.urgencyLevel")}</span>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wide", (URGENCY_CFG[family.urgencyLevel] || URGENCY_CFG.low).cls)}>
                  {(URGENCY_CFG[family.urgencyLevel] || URGENCY_CFG.low).label}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{t("familyProfile.statusLabel")}</span>
              <RegistrationStatusBadge status={family.registrationStatus} />
            </div>
          </div>

          {/* ── Notes ───────────────────────────── */}
          {family.notes && (
            <>
              <div className="anim-in flex items-center gap-3 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/40 whitespace-nowrap">Notes</span>
                <div className="flex-1 h-px bg-border/20" />
              </div>
              <div className="anim-in mb-8">
                <p className={cn("text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap", !notesExpanded && "line-clamp-4")}>
                  {family.notes}
                </p>
                {family.notes.length > 200 && (
                  <button
                    type="button"
                    onClick={() => setNotesExpanded(v => !v)}
                    className="form-btn-ghost text-[11px] mt-1.5 px-2 py-1 -ml-2 rounded-lg flex items-center gap-1 touch-manipulation"
                  >
                    {notesExpanded ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> More</>}
                  </button>
                )}
              </div>
            </>
          )}

          {/* ── Desktop actions ──────────────────── */}
          <div className="anim-in mt-auto pt-4 border-t border-border/15 space-y-2">
            <Button
              type="button"
              variant="plain"
              className="form-btn-primary w-full rounded-xl h-10 font-semibold text-sm touch-manipulation"
              onClick={() => setShowRecordSupportModal(true)}
            >
              <Heart className="w-4 h-4 mr-2" />
              {t("familyProfile.recordSupport")}
            </Button>
            {canEditRecord(family.createdBy) && (
              <>
                <Button
                  type="button"
                  variant="plain"
                  className="form-btn-cancel w-full rounded-xl h-10 text-sm font-medium touch-manipulation"
                  onClick={goToEdit}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  {t("familyProfile.editDetails")}
                </Button>
                {family.registrationStatus !== "verified" && (
                  <Button
                    type="button"
                    variant="plain"
                    className="form-btn-secondary w-full rounded-xl h-10 text-sm font-semibold touch-manipulation"
                    onClick={handleVerify}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {t("familyProfile.verifyFamily")}
                  </Button>
                )}
              </>
            )}
          </div>
        </aside>

        {/* ═══════════════════════════════════════════════════════════════════
            MAIN CONTENT — flowing sections
        ═══════════════════════════════════════════════════════════════════ */}
        <main
          ref={contentRef}
          className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          data-lenis-prevent
        >
          {/* ── Mobile identity hero ─────────────────────────────────────── */}
          <div className="lg:hidden mb-6 anim-in">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <RegistrationStatusBadge status={family.registrationStatus} />
              {effectiveClassifications.map((c: string) => (
                <FamilyClassificationBadge key={c} classification={c} t={t} />
              ))}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight mb-1">
              {family.familyName}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono bg-muted/20 border border-border/20 px-2.5 py-0.5 rounded-full">
                {family.familyCode}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatDate(family.createdAt)}
              </span>
            </div>
          </div>

          {/* ── Status alerts ────────────────────────────────────────────── */}
          {family.registrationStatus === "incomplete" && (
            <div className="anim-in mb-5 flex items-center justify-between gap-3 bg-destructive/8 border border-destructive/20 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-destructive">{t("familyProfile.incompleteAlertTitle")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t("familyProfile.incompleteAlertDesc")}</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="plain"
                onClick={goToEdit}
                className="form-btn-destructive-outline rounded-xl text-xs h-8 px-3 font-medium shrink-0 touch-manipulation"
              >
                {t("familyProfile.completeRegistration")}
              </Button>
            </div>
          )}

          {family.registrationStatus === "pending" && (
            <div className="anim-in mb-5 flex items-center justify-between gap-3 bg-amber-500/8 border border-amber-500/20 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-600">{t("familyProfile.pendingAlertTitle")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t("familyProfile.pendingAlertDesc")}</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="plain"
                onClick={handleVerify}
                className="form-btn-cancel rounded-xl text-xs h-8 px-3 font-medium shrink-0 border-amber-500/30 text-amber-600 dark:text-amber-400 touch-manipulation"
              >
                {t("familyProfile.verifyNow")}
              </Button>
            </div>
          )}

          {/* ── Stats chips ──────────────────────────────────────────────── */}
          <div className="flex flex-wrap gap-2.5 mb-2">
            <StatChip icon={Users}       label="Members"   value={members.length}         color="text-[#F59E0B]" />
            <StatChip icon={Baby}        label="Children"  value={ageDistribution.children + ageDistribution.teens} color="text-[#6366F1]" />
            {orphanCount > 0 && (
              <StatChip icon={Heart}     label="Orphans"   value={orphanCount}             color="text-[#F43F5E]" />
            )}
            {family.urgencyLevel && (
              <StatChip icon={AlertCircle} label="Urgency" value={(URGENCY_CFG[family.urgencyLevel] || URGENCY_CFG.low).label} color={(URGENCY_CFG[family.urgencyLevel] || URGENCY_CFG.low).cls.split(" ")[0]} />
            )}
            <StatChip icon={Clock}       label="Aid Records" value={supportHistory.length} color="text-emerald-500" />
            <StatChip icon={FileText}    label="Documents"   value={documents.length}      color="text-blue-500" />
          </div>

          {/* ── Mobile contact ───────────────────────────────────────────── */}
          {(family.primaryPhone || family.email) && (
            <div className="lg:hidden anim-in mt-5">
              <SectionLabel>Contact</SectionLabel>
              <div className="flex flex-wrap gap-2">
                {family.primaryPhone && (
                  <a href={`tel:${family.primaryPhone}`} className="event-interactive-row flex items-center gap-2 bg-background/25 border border-border/20 rounded-xl px-3.5 py-2 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 text-sm touch-manipulation select-none">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" /> {family.primaryPhone}
                  </a>
                )}
                {family.email && (
                  <a href={`mailto:${family.email}`} className="event-interactive-row flex items-center gap-2 bg-background/25 border border-border/20 rounded-xl px-3.5 py-2 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/45 text-sm touch-manipulation select-none">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground" /> {family.email}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ── Household / Members ──────────────────────────────────────── */}
          <SectionLabel>Household · {members.length} {members.length === 1 ? "Member" : "Members"}</SectionLabel>

          {members.length === 0 ? (
            <div className="anim-in flex flex-col items-center justify-center py-12 gap-4 bg-background/15 border border-border/15 rounded-2xl text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted/20 flex items-center justify-center">
                <UserPlus className="w-7 h-7 text-muted-foreground/40" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("familyProfile.noMembersYet")}</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">{t("familyProfile.addFirstMember")}</p>
              </div>
              <Button
                type="button"
                variant="plain"
                size="sm"
                onClick={goToEditMembers}
                className="form-btn-primary rounded-xl text-xs h-8 px-3.5 font-semibold touch-manipulation"
              >
                <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Add Member
              </Button>
            </div>
          ) : (
            <div
              className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              data-lenis-prevent
            >
              {members.map((member, index) => {
                const isMemberHead =
                  family.familyHead === member.fullName ||
                  Boolean((member as any).isFamilyHead || (member as any).isHead);
                return (
                  <MemberCard
                    key={(member as any)._id || member.id || index}
                    member={member}
                    t={t}
                    isHead={isMemberHead}
                    onClick={() => {
                      setSelectedMember({ ...member, _index: index } as any);
                      setIsMemberModalOpen(true);
                    }}
                  />
                );
              })}
              {/* Add member ghost card */}
              <div
                role="button"
                tabIndex={0}
                data-clickable="true"
                onClick={goToEditMembers}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goToEditMembers();
                  }
                }}
                className="anim-in event-interactive-row shrink-0 w-36 sm:w-40 cursor-pointer group bg-background/15 border border-dashed border-border/30 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 snap-start min-h-[140px] touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <div className="w-10 h-10 rounded-xl bg-muted/20 flex items-center justify-center [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                  <UserPlus className="w-5 h-5 text-muted-foreground/40 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/60 transition-colors duration-150" />
                </div>
                <span className="text-xs text-muted-foreground/50 text-center leading-tight">Manage Members</span>
              </div>
            </div>
          )}

          {/* ── Age distribution bar ─────────────────────────────────────── */}
          {members.length > 0 && (
            <div className="anim-in mt-3 flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-muted/20 flex">
                {ageDistribution.adults > 0 && (
                  <div
                    className="h-full bg-emerald-500/60 transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ width: `${(ageDistribution.adults / members.length) * 100}%` }}
                  />
                )}
                {ageDistribution.teens > 0 && (
                  <div
                    className="h-full bg-purple-500/60 transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ width: `${(ageDistribution.teens / members.length) * 100}%` }}
                  />
                )}
                {ageDistribution.children > 0 && (
                  <div
                    className="h-full bg-blue-500/60 transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ width: `${(ageDistribution.children / members.length) * 100}%` }}
                  />
                )}
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground shrink-0 tabular-nums">
                {ageDistribution.adults > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500/60 inline-block" />{ageDistribution.adults} adult{ageDistribution.adults !== 1 ? "s" : ""}</span>}
                {ageDistribution.teens > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500/60 inline-block" />{ageDistribution.teens} teen{ageDistribution.teens !== 1 ? "s" : ""}</span>}
                {ageDistribution.children > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500/60 inline-block" />{ageDistribution.children} child{ageDistribution.children !== 1 ? "ren" : ""}</span>}
              </div>
            </div>
          )}

          {/* ── Notes (mobile) ───────────────────────────────────────────── */}
          {family.notes && (
            <div className="lg:hidden">
              <SectionLabel>Notes</SectionLabel>
              <div className="anim-in bg-background/20 border border-border/15 rounded-2xl px-4 py-3">
                <p className={cn("text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap", !notesExpanded && "line-clamp-3")}>
                  {family.notes}
                </p>
                {family.notes.length > 150 && (
                  <button
                    type="button"
                    onClick={() => setNotesExpanded(v => !v)}
                    className="form-btn-ghost text-xs mt-2 px-2 py-1 -ml-2 rounded-lg flex items-center gap-1 touch-manipulation"
                  >
                    {notesExpanded ? <><ChevronUp className="w-3.5 h-3.5" /> Show less</> : <><ChevronDown className="w-3.5 h-3.5" /> Show more</>}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── Aid Timeline ─────────────────────────────────────────────── */}
          <SectionLabel>Aid Timeline · {supportHistory.length} {supportHistory.length === 1 ? "record" : "records"}</SectionLabel>

          {loadingHistory ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="pl-6 relative">
                  <div className="absolute left-0 top-4 w-2.5 h-2.5 rounded-full bg-muted/40" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              ))}
            </div>
          ) : supportHistory.length === 0 ? (
            <div className="anim-in flex flex-col items-center justify-center py-12 gap-3 bg-background/15 border border-border/15 rounded-2xl text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted/20 flex items-center justify-center">
                <Heart className="w-7 h-7 text-muted-foreground/30" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t("familyProfile.noSupportHistory")}</p>
                <p className="text-xs text-muted-foreground/50 mt-0.5">No aid has been recorded yet.</p>
              </div>
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="form-btn-primary rounded-xl text-xs h-8 px-3.5 font-semibold touch-manipulation"
                onClick={() => setShowRecordSupportModal(true)}
              >
                <Heart className="w-3.5 h-3.5 mr-1.5" /> Record First Support
              </Button>
            </div>
          ) : (
            <div className="relative space-y-3">
              {/* Vertical line */}
              <div className="absolute left-[4px] top-4 bottom-4 w-px bg-gradient-to-b from-[#F59E0B]/40 via-border/20 to-transparent" />
              {supportHistory.map((history, idx) => (
                <TimelineEntry key={history._id || history.id || idx} history={history} t={t} />
              ))}
            </div>
          )}

          {/* PREVIOUS:
          {family.documents && family.documents.length > 0 && (
            <>
              <SectionLabel>Documents · {family.documents.length}</SectionLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {family.documents.map((doc, index) => (
                  <a
                    key={index}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="anim-in flex items-start gap-3 bg-background/25 border border-border/20 rounded-2xl p-4 hover:bg-background/45 hover:border-border/40 transition-colors duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 group-hover:bg-muted/35 transition-colors">
                      <FileText className="w-4.5 h-4.5 text-muted-foreground/60" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate group-hover:text-foreground transition-colors">{doc.title}</p>
                      {doc.uploadedAt && (
                        <p className="text-xs text-muted-foreground mt-0.5">{formatDate(doc.uploadedAt)}</p>
                      )}
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </>
          )} */}
          {/* ── Additional Details (Collapsible) ───────────────────────── */}
          {(family.address || family.addressDetails || family.housingStatus || family.monthlyRentAmount || family.description) && (
            <>
              <div className="flex items-center justify-between mt-8 mb-5 anim-in">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">
                    {t("familyProfile.additionalDetails")}
                  </span>
                  <div className="flex-1 h-px bg-border/25" />
                </div>
                <Button
                  type="button"
                  variant="plain"
                  size="sm"
                  aria-expanded={showAdditionalInfo}
                  onClick={() => setShowAdditionalInfo((v) => !v)}
                  className="form-btn-cancel ml-3 rounded-xl text-xs h-8 sm:h-7 px-3 shrink-0 font-medium touch-manipulation"
                >
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 mr-1.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                      showAdditionalInfo && "rotate-180"
                    )}
                  />
                  {showAdditionalInfo ? t("familyProfile.hideDetails") : t("familyProfile.showDetails")}
                </Button>
              </div>

              {showAdditionalInfo && (
                <div className="anim-in animate-in fade-in-0 duration-150 grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-background/20 border border-border/20 rounded-2xl mb-2">
                  {/* Location & Address */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/70">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      <span>{t("familyProfile.locationAndAddress")}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      {family.addressDetails?.subCity && (
                        <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                          <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.subCity")}</span>
                          <span className="font-medium text-foreground">{family.addressDetails.subCity}</span>
                        </div>
                      )}
                      {family.addressDetails?.woreda && (
                        <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                          <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.woreda")}</span>
                          <span className="font-medium text-foreground">{family.addressDetails.woreda}</span>
                        </div>
                      )}
                      {family.addressDetails?.landmark && (
                        <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10 col-span-2">
                          <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.landmark")}</span>
                          <span className="font-medium text-foreground">{family.addressDetails.landmark}</span>
                        </div>
                      )}
                      {family.addressDetails?.localMosque && (
                        <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                          <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.localMosque")}</span>
                          <span className="font-medium text-foreground">{family.addressDetails.localMosque}</span>
                        </div>
                      )}
                      {(family.addressDetails?.zone || family.addressDetails?.block || family.addressDetails?.houseNumber) && (
                        <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                          <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.zoneBlockHouse")}</span>
                          <span className="font-medium text-foreground">
                            {[
                              family.addressDetails?.zone ? `Z: ${family.addressDetails.zone}` : null,
                              family.addressDetails?.block ? `B: ${family.addressDetails.block}` : null,
                              family.addressDetails?.houseNumber ? `No: ${family.addressDetails.houseNumber}` : null,
                            ].filter(Boolean).join(" • ") || "N/A"}
                          </span>
                        </div>
                      )}
                    </div>
                    {family.address && !family.addressDetails?.subCity && (
                      <p className="text-xs text-muted-foreground bg-muted/15 p-2.5 rounded-xl border border-border/10">
                        {family.address}
                      </p>
                    )}
                  </div>

                  {/* Housing & Living Conditions */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground/70">
                      <Home className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t("familyProfile.housingAndLiving")}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.housingStatus")}</span>
                        <span className="font-medium text-foreground capitalize">
                          {family.housingStatus || "Not specified"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.monthlyRent")}</span>
                        <span className="font-medium text-foreground tabular-nums">
                          {family.monthlyRentAmount ? `${family.monthlyRentAmount.toLocaleString()} ETB` : "None / Owned"}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10 col-span-2">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.registrationType")}</span>
                        <span className="font-medium text-foreground capitalize">
                          {family.registrationType || "Complete"}
                        </span>
                      </div>
                    </div>
                    {family.description && (
                      <div className="p-2.5 rounded-xl bg-muted/15 border border-border/10 text-xs">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">{t("familyProfile.intakeDescription")}</span>
                        <p className="text-foreground/90 mt-0.5">{family.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── Documents Section ────────────────────────────────────────── */}
          <div className="flex items-center justify-between mt-8 mb-5 anim-in">
            <div className="flex items-center gap-3 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">
                {t("familyProfile.documents")} · {documents.length}
              </span>
              <div className="flex-1 h-px bg-border/25" />
            </div>
            {canEditRecord(family.createdBy) && (
              <Button
                type="button"
                size="sm"
                variant="plain"
                onClick={() => {
                  setDocTitle("");
                  setUploadFile(null);
                  setUploadModalOpen(true);
                }}
                className="form-btn-cancel ml-3 rounded-xl text-xs h-8 sm:h-7 px-3 font-medium shrink-0 touch-manipulation"
              >
                <Upload className="w-3.5 h-3.5 mr-1.5" />
                {t("familyProfile.uploadDocument")}
              </Button>
            )}
          </div>

          {documents.length === 0 ? (
            <div className="anim-in flex flex-col items-center justify-center py-10 gap-3 bg-background/15 border border-border/15 rounded-2xl text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted/20 flex items-center justify-center">
                <FileText className="w-6 h-6 text-muted-foreground/40" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("familyProfile.noDocumentsYet")}</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5 max-w-sm mx-auto">
                  {t("familyProfile.documentsHint")}
                </p>
              </div>
              {canEditRecord(family.createdBy) && (
                <Button
                  type="button"
                  variant="plain"
                  size="sm"
                  onClick={() => {
                    setDocTitle("");
                    setUploadFile(null);
                    setUploadModalOpen(true);
                  }}
                  className="form-btn-primary rounded-xl text-xs h-8 px-3.5 font-semibold mt-1 touch-manipulation"
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  {t("familyProfile.uploadDocument")}
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {documents.map((doc, index) => {
                const fullUrl = resolveDocUrl(doc.url);
                const isImg = isImageUrl(doc.url);
                return (
                  <div
                    key={`${doc.url}-${index}`}
                    className="anim-in flex flex-col bg-background/25 border border-border/20 rounded-2xl overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/40 [@media(hover:hover)_and_(pointer:fine)]:hover:border-border/40 transition-colors duration-150 group"
                  >
                    {/* Thumbnail if image */}
                    {isImg ? (
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Preview ${doc.title || "document"}`}
                        onClick={() => setPreviewDoc(doc)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setPreviewDoc(doc);
                          }
                        }}
                        className="relative w-full h-32 bg-muted/30 cursor-pointer overflow-hidden border-b border-border/15 flex items-center justify-center touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        <img
                          src={fullUrl}
                          alt={doc.title}
                          className="w-full h-full object-cover transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                        <div className="absolute inset-0 bg-black/25 opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
                          <span className="bg-background/85 backdrop-blur-md text-foreground text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                            <Eye className="w-3.5 h-3.5" /> {t("familyProfile.previewDocument")}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {/* Card Content */}
                    <div className="p-3.5 flex items-start gap-3 flex-1">
                      {!isImg && (
                        <div className="w-9 h-9 rounded-xl bg-muted/20 border border-border/15 flex items-center justify-center shrink-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                          <FileText className="w-4.5 h-4.5 text-muted-foreground/60" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate text-foreground [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary transition-colors duration-150">
                          {doc.title || "Untitled Document"}
                        </p>
                        {doc.uploadedAt && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3 shrink-0" />
                            {formatDate(doc.uploadedAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="px-3 py-2 border-t border-border/15 bg-muted/10 flex items-center justify-between gap-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1 flex-wrap">
                        {isImg ? (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="form-btn-ghost h-8 sm:h-7 px-2 rounded-lg flex items-center gap-1 touch-manipulation"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t("familyProfile.previewDocument")}</span>
                          </button>
                        ) : null}
                        <a
                          href={fullUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="form-btn-ghost h-8 sm:h-7 px-2 rounded-lg flex items-center gap-1 touch-manipulation"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t("familyProfile.openInNewTab")}</span>
                        </a>
                        {/* <a
                          href={fullUrl}
                          download
                          className="form-btn-ghost h-8 sm:h-7 px-2 rounded-lg flex items-center gap-1 touch-manipulation"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t("familyProfile.downloadDocument")}</span>
                        </a> */}
                        <button
                          type="button"
                          onClick={() => handleDownloadDocument(doc)}
                          disabled={downloadingUrl === doc.url}
                          className="form-btn-ghost h-8 sm:h-7 px-2 rounded-lg flex items-center gap-1 touch-manipulation disabled:opacity-60"
                        >
                          {downloadingUrl === doc.url ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{t("familyProfile.downloadDocument")}</span>
                        </button>
                      </div>

                      {canEditRecord(family.createdBy) && (
                        <button
                          type="button"
                          onClick={() => setDocToDelete(doc)}
                          className="form-btn-destructive-ghost h-8 w-8 sm:h-7 sm:w-7 rounded-lg inline-flex items-center justify-center shrink-0 touch-manipulation"
                          aria-label={t("familyProfile.deleteDocument")}
                          title={t("familyProfile.deleteDocument")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Ghost card to add more */}
              {canEditRecord(family.createdBy) && (
                <div
                  role="button"
                  tabIndex={0}
                  data-clickable="true"
                  onClick={() => {
                    setDocTitle("");
                    setUploadFile(null);
                    setUploadModalOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDocTitle("");
                      setUploadFile(null);
                      setUploadModalOpen(true);
                    }
                  }}
                  className="anim-in event-interactive-row cursor-pointer group bg-background/15 border border-dashed border-border/30 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 min-h-[140px] touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <div className="w-10 h-10 rounded-xl bg-muted/20 flex items-center justify-center [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-muted/35 transition-colors duration-150">
                    <Upload className="w-5 h-5 text-muted-foreground/40 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/60 transition-colors duration-150" />
                  </div>
                  <span className="text-xs text-muted-foreground/60 text-center font-medium">
                    {t("familyProfile.uploadDocument")}
                  </span>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── Mobile bottom dock ─────────────────────────────────────────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[44] px-4 pt-3 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] bg-background/85 backdrop-blur-xl border-t border-border/15 flex items-center gap-3">
        <Button
          type="button"
          variant="plain"
          className="form-btn-primary flex-1 rounded-full h-11 font-semibold text-sm tracking-wide touch-manipulation"
          onClick={() => setShowRecordSupportModal(true)}
        >
          <Heart className="w-4 h-4 mr-2" />
          {t("familyProfile.recordSupport")}
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="plain"
              size="icon"
              aria-label="More family actions"
              className="form-btn-cancel h-11 w-11 rounded-full shrink-0 touch-manipulation select-none focus:ring-0 focus-visible:ring-0"
            >
              <MoreHorizontal className="w-4.5 h-4.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            sideOffset={8}
            data-lenis-prevent
            className="w-48 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
          >
            {canEditRecord(family.createdBy) ? (
              <>
                {family.registrationStatus !== "verified" && (
                  <DropdownMenuItem onClick={handleVerify} className="py-3 gap-2 cursor-pointer touch-manipulation">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    {t("familyProfile.verifyFamily")}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={goToEdit} className="py-3 gap-2 cursor-pointer touch-manipulation">
                  <Edit className="w-4 h-4" />
                  {t("familyProfile.editDetails")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={goToEditMembers} className="py-3 gap-2 cursor-pointer touch-manipulation">
                  <Users className="w-4 h-4" />
                  Manage Members
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem disabled className="py-3 gap-2">
                No Edit Access
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <RecordSupportModal
        open={showRecordSupportModal}
        onClose={() => setShowRecordSupportModal(false)}
        targetType="family"
        targetId={family._id}
        targetName={family.familyName}
        onSuccess={() => {
          fetchSupportHistory();
          setShowRecordSupportModal(false);
        }}
      />

      {/* ── Verify / Edit Classification Dialog ─────────────────────────── */}
      <FamilyVerificationModal
        family={family}
        open={verifyDialogOpen}
        onOpenChange={setVerifyDialogOpen}
        onSuccess={() => fetchFamily()}
      />

      {/* ── Upload Document Modal ────────────────────────────────────── */}
      <Dialog open={uploadModalOpen} onOpenChange={setUploadModalOpen}>
        <DialogContent data-lenis-prevent className="max-w-md rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {t("familyProfile.uploadNewDocument")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="doc-file" className="text-xs font-semibold">
                {t("familyProfile.chooseFile")}
              </Label>
              <Input
                id="doc-file"
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setUploadFile(f);
                    if (!docTitle) {
                      setDocTitle(f.name.replace(/\.[^/.]+$/, ""));
                    }
                  }
                }}
                className="rounded-xl border-border/25 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary [@media(hover:hover)_and_(pointer:fine)]:hover:file:bg-primary/20"
              />
              {uploadFile && (
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Selected: {uploadFile.name} ({(uploadFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doc-title" className="text-xs font-semibold">
                {t("familyProfile.documentTitle")}
              </Label>
              <Input
                id="doc-title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder={t("familyProfile.documentTitlePlaceholder")}
                className="h-11 sm:h-10 rounded-xl border-border/25 transition-[border-color,box-shadow] duration-150 ease-out"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="plain"
              onClick={() => setUploadModalOpen(false)}
              className="form-btn-cancel rounded-xl h-10 sm:h-9 px-4 text-sm font-medium touch-manipulation"
              disabled={uploadingDoc}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="plain"
              onClick={handleUploadDocument}
              disabled={!uploadFile || uploadingDoc}
              className="form-btn-primary rounded-xl h-10 sm:h-9 px-4 text-sm font-semibold touch-manipulation"
            >
              {uploadingDoc ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  {t("familyProfile.uploadDocument")}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Document Image Preview Lightbox ─────────────────────────── */}
      {/* <Dialog open={!!previewDoc} onOpenChange={(open) => !open && setPreviewDoc(null)}>
        <DialogContent data-lenis-prevent className="max-w-4xl p-2 sm:p-4 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl">
          <DialogHeader className="px-2 pt-2 pb-0 flex flex-row items-center justify-between gap-2">
            <DialogTitle className="text-base font-semibold truncate max-w-[70%]">
              {previewDoc?.title || "Document Preview"}
            </DialogTitle>
            {previewDoc && (
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolveDocUrl(previewDoc.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="form-btn-cancel text-xs flex items-center gap-1 h-8 px-2.5 rounded-lg touch-manipulation"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t("familyProfile.openInNewTab")}
                </a>
                <a
                  href={resolveDocUrl(previewDoc.url)}
                  download
                  className="form-btn-cancel text-xs flex items-center gap-1 h-8 px-2.5 rounded-lg touch-manipulation"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t("familyProfile.downloadDocument")}
                </a>
              </div>
            )}
          </DialogHeader>
          <div data-lenis-prevent className="flex items-center justify-center p-2 max-h-[75vh] overflow-auto">
            {previewDoc && (
              <img
                src={resolveDocUrl(previewDoc.url)}
                alt={previewDoc.title}
                className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-md"
              />
            )}
          </div>
        </DialogContent>
      </Dialog> */}
            {/* ── Document Image Preview Lightbox ─────────────────────────── */}
      <Dialog open={!!previewDoc} onOpenChange={(open) => !open && setPreviewDoc(null)}>
        <DialogContent
          data-lenis-prevent
          className="flex flex-col gap-3 w-[calc(100vw-1.5rem)] max-w-4xl max-h-[88dvh] p-3 sm:p-4 overflow-hidden rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl"
        >
          <DialogHeader className="shrink-0 flex flex-col gap-2 space-y-0 text-left">
            {/* pr-8 keeps the title clear of the dialog's close (X) button */}
            <DialogTitle className="text-base font-semibold truncate pr-8">
              {previewDoc?.title || "Document Preview"}
            </DialogTitle>
            {previewDoc && (
              <div className="flex items-center gap-2">
                <a
                  href={resolveDocUrl(previewDoc.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="form-btn-cancel flex-1 sm:flex-none text-xs flex items-center justify-center gap-1.5 h-9 sm:h-8 px-3 rounded-lg touch-manipulation"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t("familyProfile.openInNewTab")}</span>
                </a>
                {/* <a
                  href={resolveDocUrl(previewDoc.url)}
                  download
                  className="form-btn-cancel flex-1 sm:flex-none text-xs flex items-center justify-center gap-1.5 h-9 sm:h-8 px-3 rounded-lg touch-manipulation"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t("familyProfile.downloadDocument")}</span>
                </a> */}
                <button
                  type="button"
                  onClick={() => handleDownloadDocument(previewDoc)}
                  disabled={downloadingUrl === previewDoc.url}
                  className="form-btn-cancel flex-1 sm:flex-none text-xs flex items-center justify-center gap-1.5 h-9 sm:h-8 px-3 rounded-lg touch-manipulation disabled:opacity-60"
                >
                  {downloadingUrl === previewDoc.url ? (
                    <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{t("familyProfile.downloadDocument")}</span>
                </button>
              </div>
            )}
          </DialogHeader>

          <div
            data-lenis-prevent
            className="flex-1 min-h-0 overflow-auto rounded-xl bg-muted/20 flex items-center justify-center p-1.5 overscroll-contain"
          >
            {previewDoc && (
              <img
                src={resolveDocUrl(previewDoc.url)}
                alt={previewDoc.title}
                className="max-h-[calc(88dvh-8rem)] w-auto max-w-full rounded-lg object-contain"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete Document Alert Dialog ────────────────────────────── */}
      <AlertDialog open={!!docToDelete} onOpenChange={(open) => !open && setDocToDelete(null)}>
        <AlertDialogContent className="max-w-md rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold">
              {t("familyProfile.confirmDeleteDocument")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              {t("familyProfile.deleteDocWarning")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={deletingDoc}
              className="form-btn-cancel rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground touch-manipulation mt-0"
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDocument}
              disabled={deletingDoc}
              className="form-btn-destructive rounded-xl border-0 touch-manipulation"
            >
              {deletingDoc ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                t("familyProfile.deleteDocument")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Member Profile & In-Place Edit Modal ──────────────────────── */}
      <MemberProfileModal
        open={isMemberModalOpen}
        onOpenChange={setIsMemberModalOpen}
        member={selectedMember}
        familyId={family?._id}
        isHead={
          selectedMember
            ? family?.familyHead === selectedMember.fullName ||
              Boolean((selectedMember as any).isFamilyHead || (selectedMember as any).isHead)
            : false
        }
        onSave={handleSaveMember}
        canEdit={canEditRecord(family.createdBy)}
      />
    </div>
  );
};

export default FamilyProfile1;
