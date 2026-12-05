import { useState, useRef, useLayoutEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { donationApi, donationVerificationApi } from "@/services/api.service";
import { downloadReceiptPdf } from "@/lib/exportDonationPdf";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Calendar, User, FileText, CreditCard, Edit, AlertCircle,
  ArrowLeft, Trash2, Receipt, Heart, Building2, Users,
  CheckCircle2, XCircle, Clock, Eye, Upload, X, Loader2,
  MoreHorizontal, Baby, Accessibility, Home, ExternalLink,
  Package, Image as ImageIcon, Copy,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import gsap from "gsap";
import { usePermission } from "@/components/PermissionGate";
import { isChapaDonation, hasManualReceipt, resolveReceiptUrl } from "@/utils/donationReceipt";

const NS = "dashboard.donationProfile";
const CHAPA_RECEIPT_BASE = "https://checkout.chapa.co/checkout/test-payment-receipt/";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtDate = (d?: string | null) => {
  if (!d) return "N/A";
  const date = new Date(d);
  return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const fmtCurrency = (amount: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

const STATUS_CFG: Record<string, { cls: string; icon: typeof Clock; label: string }> = {
  received:   { cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",  icon: CheckCircle2, label: "Received" },
  pledged:    { cls: "text-amber-500 bg-amber-500/10 border-amber-500/20",        icon: Clock,        label: "Pledged" },
  processing: { cls: "text-sky-500 bg-sky-500/10 border-sky-500/20",              icon: Clock,        label: "Processing" },
};

const VERIFY_CFG: Record<string, { cls: string; icon: typeof Clock; label: string }> = {
  verified:  { cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",  icon: CheckCircle2, label: "Verified" },
  submitted: { cls: "text-sky-500 bg-sky-500/10 border-sky-500/20",              icon: Clock,        label: "Awaiting Review" },
  rejected:  { cls: "text-destructive bg-destructive/10 border-destructive/20",  icon: XCircle,      label: "Rejected" },
  pending:   { cls: "text-amber-500 bg-amber-500/10 border-amber-500/20",        icon: Clock,        label: "Pending" },
};

const CLASSIFICATION_CFG: Record<string, { cls: string; Icon: typeof Baby; key: string }> = {
  orphan:           { cls: "text-blue-500 bg-blue-500/10 border-blue-500/20",     Icon: Baby,          key: "dashboard.classifications.orphan" },
  disabled_disease: { cls: "text-pink-500 bg-pink-500/10 border-pink-500/20",     Icon: Heart,         key: "dashboard.classifications.disabled_disease" },
  old_age:          { cls: "text-purple-500 bg-purple-500/10 border-purple-500/20",Icon: Accessibility, key: "dashboard.classifications.old_age" },
  single_mother:    { cls: "text-amber-500 bg-amber-500/10 border-amber-500/20",  Icon: Home,          key: "dashboard.classifications.single_mother" },
};

// ─── Section label ────────────────────────────────────────────────────────────

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-5 mt-8 first:mt-0 anim-in">
    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 whitespace-nowrap">{children}</span>
    <div className="flex-1 h-px bg-border/25" />
  </div>
);

const InfoRow = ({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className={cn("flex items-start justify-between gap-4 py-2.5 border-b border-border/10 last:border-0", className)}>
    <span className="text-xs text-muted-foreground shrink-0 pt-px">{label}</span>
    <div className="text-sm font-medium text-right min-w-0">{children}</div>
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const ProfileSkeleton = () => (
  <div className="p-6 space-y-6 max-w-5xl mx-auto">
    <Skeleton className="h-4 w-24 rounded-full" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Skeleton className="h-48 rounded-3xl" />
      <Skeleton className="h-48 rounded-2xl" />
    </div>
    <Skeleton className="h-px w-full" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
    </div>
  </div>
);

// ─── ChapaReceiptDialog ───────────────────────────────────────────────────────

const ChapaReceiptDialog = ({ open, onOpenChange, donationId }: { open: boolean; onOpenChange: (v: boolean) => void; donationId?: string }) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["donation-receipt", donationId],
    queryFn: async () => { const res = await donationApi.getReceipt(donationId as string); return res?.data?.receipt; },
    enabled: open && !!donationId,
  });

  const handleDownload = () => { if (data) downloadReceiptPdf(data); };

  const copyToClipboard = (val: string, label: string) => {
    navigator.clipboard.writeText(val).then(() => {
      toast({ title: `${label} copied`, description: val });
    });
  };

  const rows = [
    { label: t(`${NS}.receiptRef`),    value: data?.reference    || "N/A",  copyable: !!data?.reference },
    { label: t(`${NS}.receiptTxRef`),  value: data?.txRef        || "N/A",  copyable: !!data?.txRef },
    { label: t(`${NS}.receiptDonor`),  value: data?.donorName    || t("dashboard.donationsPage.anonymous"), copyable: false },
    { label: t(`${NS}.receiptAmount`), value: data?.amount != null ? `${data.amount.toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })} ${data?.currency||"ETB"}` : "N/A", copyable: false },
    ...(data?.originalAmount && data?.originalCurrency && data.originalCurrency !== data.currency
      ? [{ label: t(`${NS}.receiptOriginal`), value: `${data.originalAmount} ${data.originalCurrency}`, copyable: false }]
      : []),
    { label: t(`${NS}.receiptMethod`), value: data?.paymentMethod || "Chapa", copyable: false },
    { label: t(`${NS}.receiptEvent`),  value: data?.eventName    || t(`${NS}.receiptGeneral`), copyable: false },
    { label: t(`${NS}.receiptStatus`), value: data?.status       || "received", copyable: false },
    { label: t(`${NS}.receiptDate`),   value: data?.date ? new Date(data.date).toLocaleString() : "N/A", copyable: false },
  ];

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-3xl border-border/25 bg-background/95 backdrop-blur-xl p-0 overflow-hidden">
        {/* Receipt header */}
        <div className="bg-gradient-to-br from-[#059669]/10 to-transparent border-b border-border/15 px-6 pt-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#059669]/15 border border-[#059669]/20 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5 text-[#059669]" />
            </div>
            <div>
              <AlertDialogTitle className="text-base font-semibold leading-tight">{t(`${NS}.chapaReceiptTitle`)}</AlertDialogTitle>
              <AlertDialogDescription className="text-xs mt-0.5">{t(`${NS}.chapaReceiptDesc`)}</AlertDialogDescription>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          <AlertDialogHeader className="hidden" />
          {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          )}
          {isError && (
            <div className="flex items-center gap-2 justify-center text-destructive py-6 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {t(`${NS}.receiptLoadError`)}
            </div>
          )}
          {data && (
            <div className="rounded-2xl border border-border/20 overflow-hidden bg-background/30">
              {rows.map(({ label, value, copyable }, i) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-2.5 text-xs",
                    i < rows.length - 1 && "border-b border-border/10",
                    i % 2 === 0 ? "bg-transparent" : "bg-muted/15",
                  )}
                >
                  <span className="text-muted-foreground shrink-0">{label}</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-medium text-right break-all truncate max-w-[160px]" title={value}>{value}</span>
                    {copyable && value !== "N/A" && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(value, label)}
                        className="form-btn-ghost shrink-0 w-6 h-6 rounded-md inline-flex items-center justify-center touch-manipulation"
                        aria-label={`Copy ${label}`}
                        title="Copy"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <AlertDialogFooter className="px-5 pb-5 pt-0 gap-2 flex-row justify-end">
          <AlertDialogCancel className="form-btn-cancel rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground h-9 px-4 text-xs flex-none touch-manipulation mt-0">
            {t(`${NS}.close`)}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDownload}
            disabled={!data}
            className="form-btn-primary rounded-xl border-0 h-9 px-4 text-xs flex-none touch-manipulation"
          >
            <FileText className="w-3.5 h-3.5 mr-1.5" />
            {t(`${NS}.downloadPdf`)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// ─── ReceiptContent ───────────────────────────────────────────────────────────

const ReceiptContent = ({ donation, id }: { donation: any; id?: string }) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [chapaReceiptOpen, setChapaReceiptOpen] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = import.meta.env.VITE_API_URL || "";

  const isChapa = isChapaDonation(donation);
  const isManual = hasManualReceipt(donation);
  const hasReceipt = isChapa || isManual;

  const handleFile = (file: File) => {
    if (file.size > 10 * 1024 * 1024) { toast({ title: t(`${NS}.toastUploadLargeTitle`), description: t(`${NS}.toastUploadLargeDesc`), variant: "destructive" }); return; }
    setReceiptFile(file);
  };

  const handleUpload = async () => {
    if (!receiptFile || !id) return;
    setUploading(true);
    try {
      await donationApi.uploadReceipt(id, receiptFile);
      toast({ title: t(`${NS}.toastUploadTitle`), description: t(`${NS}.toastUploadDesc`) });
      setReceiptFile(null);
      setReplaceMode(false);
      queryClient.invalidateQueries({ queryKey: ["donation", id] });
    } catch (err: any) {
      toast({ title: t(`${NS}.toastUploadErrTitle`), description: err?.response?.data?.error || t(`${NS}.toastUploadErrDesc`), variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3" data-lenis-prevent>
      {isChapa && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-background/25 border border-border/20 rounded-2xl p-4 sm:p-5">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <FileText className="w-5 h-5 text-[#059669]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm leading-snug">{t(`${NS}.chapaPaymentReceipt`)}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-normal">{t(`${NS}.chapaVerifiedTransaction`)}</p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="plain"
            className="form-btn-cancel w-full sm:w-auto shrink-0 rounded-xl text-xs h-9 sm:h-8 px-3 font-medium touch-manipulation"
            onClick={() => {
              const ref: string | undefined = donation.donationReference;
              if (ref && !ref.startsWith("DON-")) { window.open(`${CHAPA_RECEIPT_BASE}${encodeURIComponent(ref)}`, "_blank"); }
              else { setChapaReceiptOpen(true); }
            }}
          >
            <Eye className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
            {t(`${NS}.viewReceipt`)}
          </Button>
        </div>
      )}

      <ChapaReceiptDialog open={chapaReceiptOpen} onOpenChange={setChapaReceiptOpen} donationId={id || donation._id} />

      {isManual && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-background/25 border border-border/20 rounded-2xl p-4 sm:p-5">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <FileText className="w-5 h-5 text-[#059669]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm leading-snug">{t(`${NS}.manualReceipt`)}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-normal">{t(`${NS}.uploadedOn`)} {fmtDate(donation.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <Button
              type="button"
              size="sm"
              variant="plain"
              className="form-btn-cancel flex-1 sm:flex-none rounded-xl text-xs h-9 sm:h-8 px-3 font-medium touch-manipulation"
              onClick={() => {
                const fullUrl = resolveReceiptUrl(donation.receiptUrl, apiUrl);
                if (fullUrl) window.open(fullUrl, "_blank");
              }}
            >
              <Eye className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
              {t(`${NS}.view`)}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="plain"
              className="form-btn-ghost flex-1 sm:flex-none rounded-xl text-xs h-9 sm:h-8 px-3 font-medium touch-manipulation"
              onClick={() => setReplaceMode(true)}
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              {t(`${NS}.replaceReceipt`)}
            </Button>
          </div>
        </div>
      )}

      {(!hasReceipt || replaceMode) && (
        <div>
          {!receiptFile ? (
            <div
              role="button"
              tabIndex={0}
              className="event-interactive-row border-2 border-dashed border-border/25 rounded-2xl p-6 text-center cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/20 [@media(hover:hover)_and_(pointer:fine)]:hover:border-border/40 touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
            >
              <Upload className="w-7 h-7 mx-auto mb-2 text-muted-foreground/40" />
              <p className="text-sm font-medium">{replaceMode ? t(`${NS}.replaceReceipt`) : t(`${NS}.uploadReceipt`)}</p>
              <p className="text-xs text-muted-foreground mt-1">{t(`${NS}.uploadClick`)}</p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-background/25 border border-border/20 rounded-2xl p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#059669]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{receiptFile.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">{(receiptFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  className="form-btn-ghost h-9 sm:h-8 px-3 rounded-xl text-xs font-medium touch-manipulation"
                  onClick={() => setReceiptFile(null)}
                  disabled={uploading}
                >
                  <X className="w-3.5 h-3.5 mr-1" /> Remove
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  className="form-btn-primary h-9 sm:h-8 px-4 rounded-xl text-xs flex-1 sm:flex-none font-semibold touch-manipulation"
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  {t(`${NS}.upload`)}
                </Button>
              </div>
            </div>
          )}
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,application/pdf" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); if (e.target) e.target.value = ""; }} />
          {replaceMode && hasReceipt && (
            <Button
              type="button"
              variant="plain"
              size="sm"
              className="form-btn-ghost mt-2 rounded-xl text-xs h-8 px-3 touch-manipulation"
              onClick={() => setReplaceMode(false)}
            >
              {t(`${NS}.cancel`)}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

const DonationProfile1 = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { canEditRecord } = usePermission();
  const pageRef = useRef<HTMLDivElement>(null);
  const animatedIdRef = useRef<string | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen]   = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [verifyDialogOpen, setVerifyDialogOpen]   = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen]   = useState(false);
  const [verificationNotes, setVerificationNotes] = useState("");
  const [isDeleting,  setIsDeleting]  = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const { data: donation, isLoading, error } = useQuery({
    queryKey: ["donation", id],
    queryFn: async () => { if (!id) throw new Error("No ID"); const r = await donationApi.getById(id); return r.data; },
    enabled: !!id,
  });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleDeleteDonation = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await donationApi.delete(id);
      toast({ title: t(`${NS}.toastDeleteTitle`), description: t(`${NS}.toastDeleteDesc`) });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/dashboard/donations");
    } catch (err: any) {
      toast({ title: t(`${NS}.toastDeleteErrTitle`), description: err.response?.data?.message || t(`${NS}.toastDeleteErrDesc`), variant: "destructive" });
    } finally { setIsDeleting(false); setDeleteDialogOpen(false); }
  };

  const handleVerifyDonation = async () => {
    if (!id) return;
    setIsVerifying(true);
    try {
      await donationVerificationApi.verifyDonation(id, { status: "verified", verificationNotes });
      toast({ title: t(`${NS}.toastVerifyTitle`), description: t(`${NS}.toastVerifyDesc`) });
      queryClient.invalidateQueries({ queryKey: ["donation", id] });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["donor"] });
      setVerifyDialogOpen(false);
      setVerificationNotes("");
    } catch (err: any) {
      toast({ title: t(`${NS}.toastVerifyErrTitle`), description: err.response?.data?.message || t(`${NS}.toastVerifyErrDesc`), variant: "destructive" });
    } finally { setIsVerifying(false); }
  };

  const handleRejectVerification = async () => {
    if (!id) return;
    setIsVerifying(true);
    try {
      await donationVerificationApi.rejectVerification(id, { verificationNotes });
      toast({ title: t(`${NS}.toastRejectTitle`), description: t(`${NS}.toastRejectDesc`) });
      queryClient.invalidateQueries({ queryKey: ["donation", id] });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["donor"] });
      setRejectDialogOpen(false);
      setVerificationNotes("");
    } catch (err: any) {
      toast({ title: t(`${NS}.toastRejectErrTitle`), description: err.response?.data?.message || t(`${NS}.toastRejectErrDesc`), variant: "destructive" });
    } finally { setIsVerifying(false); }
  };

  // ── Animation (once per donation ID; <= 300ms ease-out with reduced-motion fallback)

  useLayoutEffect(() => {
    if (isLoading || !donation || !pageRef.current) return;
    const donationKey = donation._id || id || "__donation__";
    if (animatedIdRef.current === donationKey) return;
    animatedIdRef.current = donationKey;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const els = pageRef.current?.querySelectorAll(".anim-in");
      if (!els?.length) return;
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
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const els = pageRef.current?.querySelectorAll(".anim-in");
      if (!els?.length) return;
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

    return () => mm.revert();
  }, [isLoading, donation, id]);

  // ── States ────────────────────────────────────────────────────────────────

  if (isLoading) return <ProfileSkeleton />;

  if (error || !donation) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-4">
        <AlertCircle className="w-10 h-10 text-destructive opacity-60" />
        <p className="text-muted-foreground text-center">{(error as any)?.response?.data?.message || t(`${NS}.loadErr`)}</p>
        <Button
          type="button"
          variant="plain"
          className="form-btn-cancel rounded-xl h-10 px-4 text-sm font-medium touch-manipulation"
          onClick={() => navigate("/dashboard/donations")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Donations
        </Button>
      </div>
    );
  }

  const statusCfg  = STATUS_CFG[donation.status]             || STATUS_CFG.pledged;
  const verifyCfg  = VERIFY_CFG[donation.verificationStatus] || VERIFY_CFG.pending;
  const classCfg   = donation.familyClassification ? CLASSIFICATION_CFG[donation.familyClassification] : null;
  const isMoney    = donation.donationType === "monetary";
  const canVerify  = isMoney && donation.verificationStatus === "submitted";
  const amountDisplay = isMoney
    ? fmtCurrency(Number(donation.originalAmount ?? donation.amount) || 0, donation.originalCurrency ?? donation.currency)
    : t("dashboard.donationsPage.typeInKind");
  const ref = donation.donationReference || `DON-${(donation._id || "").slice(0, 8)}`;
  const metadataRows = [
    {
      key: "id",
      label: t(`${NS}.donationId`),
      value: <span className="font-mono text-xs break-all">{donation._id}</span>,
    },
    ...(isMoney && donation.donationReference
      ? [{
          key: "ref",
          label: t(`${NS}.referenceNumber`),
          value: <span className="font-mono text-xs break-all">{donation.donationReference}</span>,
        }]
      : []),
    {
      key: "created",
      label: t(`${NS}.created`),
      value: <span className="tabular-nums">{fmtDate(donation.createdAt)}</span>,
    },
    {
      key: "updated",
      label: t(`${NS}.lastUpdated`),
      value: <span className="tabular-nums">{fmtDate(donation.updatedAt)}</span>,
    },
  ];
  const lastMetadataRow = Math.floor((metadataRows.length - 1) / 2);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] overflow-hidden">

      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-8%] right-[-8%] w-[45%] h-[45%] bg-[#059669]/10 blur-[140px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-12%] left-[-8%] w-[50%] h-[50%] bg-[#EAB308]/10 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] left-[5%] w-[28%] h-[28%] bg-[#A855F7]/8 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[28%] left-[-12%] w-[120%] h-px bg-gradient-to-r from-transparent via-[#059669]/12 to-transparent rotate-[-8deg]" />
        <div className="absolute top-[72%] right-[-15%] w-[100%] h-px bg-gradient-to-l from-transparent via-[#EAB308]/12 to-transparent rotate-[6deg]" />
      </div>

      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-4 lg:px-6 py-3 border-b border-border/15 bg-background/40 backdrop-blur-md shrink-0">
        <button
          type="button"
          onClick={() => navigate("/dashboard/donations")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 touch-manipulation select-none group rounded-lg px-2 py-1 -ml-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
          <span className="hidden sm:inline">Donations</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Verify/Reject (desktop and mobile) */}
          {canVerify && (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="form-btn-primary rounded-xl h-8 px-3 text-xs font-semibold touch-manipulation"
                onClick={() => setVerifyDialogOpen(true)}
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />{t(`${NS}.verify`)}
              </Button>
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="form-btn-destructive-outline rounded-xl h-8 px-3 text-xs font-medium touch-manipulation"
                onClick={() => setRejectDialogOpen(true)}
              >
                <XCircle className="w-3.5 h-3.5 mr-1.5" />{t(`${NS}.reject`)}
              </Button>
            </div>
          )}
          {donation.status === "received" && (
            <Button
              type="button"
              variant="plain"
              size="sm"
              className="form-btn-cancel hidden sm:inline-flex rounded-xl h-8 px-3 text-xs font-medium touch-manipulation"
              onClick={() => setReceiptDialogOpen(true)}
            >
              <Receipt className="w-3.5 h-3.5 mr-1.5" />
              {donation.receiptUrl || donation.source === "chapa" ? t(`${NS}.viewReceipt`) : t(`${NS}.uploadReceipt`)}
            </Button>
          )}
          {canEditRecord(donation.createdBy) && (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="form-btn-cancel rounded-xl h-8 px-3 text-xs font-medium touch-manipulation"
                onClick={() => navigate(`/dashboard/donations/edit/${id}`)}
              >
                <Edit className="w-3.5 h-3.5 mr-1.5" />{t(`${NS}.edit`)}
              </Button>
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="form-btn-destructive-outline rounded-xl h-8 px-3 text-xs font-medium touch-manipulation"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />{t(`${NS}.delete`)}
              </Button>
            </div>
          )}

          {/* Mobile overflow */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="plain"
                size="icon"
                aria-label="More donation actions"
                className="sm:hidden form-btn-ghost rounded-full h-9 w-9 touch-manipulation select-none focus:ring-0 focus-visible:ring-0"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              data-lenis-prevent
              className="w-52 rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
            >
              {canVerify && (
                <>
                  <DropdownMenuItem onClick={() => setVerifyDialogOpen(true)} className="py-3 gap-2 cursor-pointer text-emerald-600 touch-manipulation">
                    <CheckCircle2 className="w-4 h-4" />{t(`${NS}.verify`)}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setRejectDialogOpen(true)} className="py-3 gap-2 cursor-pointer text-destructive touch-manipulation">
                    <XCircle className="w-4 h-4" />{t(`${NS}.reject`)}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              {donation.status === "received" && (
                <DropdownMenuItem onClick={() => setReceiptDialogOpen(true)} className="py-3 gap-2 cursor-pointer touch-manipulation">
                  <Receipt className="w-4 h-4" />{donation.receiptUrl ? t(`${NS}.viewReceipt`) : t(`${NS}.uploadReceipt`)}
                </DropdownMenuItem>
              )}
              {canEditRecord(donation.createdBy) ? (
                <>
                  <DropdownMenuItem onClick={() => navigate(`/dashboard/donations/edit/${id}`)} className="py-3 gap-2 cursor-pointer touch-manipulation">
                    <Edit className="w-4 h-4" />{t(`${NS}.edit`)}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="py-3 gap-2 cursor-pointer text-destructive focus:text-destructive touch-manipulation">
                    <Trash2 className="w-4 h-4" />{t(`${NS}.delete`)}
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
      </div>

      {/* Scrollable page content */}
      <div
        ref={pageRef}
        className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        data-lenis-prevent
      >
        <div className="max-w-5xl mx-auto">

          {/* Reference line */}
          <div className="anim-in flex items-center gap-3 mb-6">
            <span className="text-xs font-mono text-muted-foreground/50 bg-muted/20 px-2.5 py-1 rounded-full border border-border/15">
              {ref}
            </span>
            {donation.verificationStatus && (
              <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide", verifyCfg.cls)}>
                <verifyCfg.icon className="w-3 h-3" />
                {verifyCfg.label}
              </span>
            )}
          </div>

          {/* ── Hero: Amount + Quick Info (2-col on desktop) ───────────── */}
          <div className="anim-in grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4 mb-2">

            {/* Amount hero */}
            <div className="bg-background/25 border border-border/20 rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[160px]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 mb-3">
                  {t(`${NS}.donationAmount`)}
                </p>
                <p className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-none break-all tabular-nums">
                  {amountDisplay}
                </p>
                {donation.originalCurrency && donation.originalCurrency !== "ETB" && (
                  <p className="text-sm text-muted-foreground mt-2 tabular-nums">≈ {fmtCurrency(Number(donation.amount || 0), "ETB")}</p>
                )}
              </div>
              <div className="flex items-center gap-2 mt-6 flex-wrap">
                <span className={cn("inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full border uppercase tracking-wide", statusCfg.cls)}>
                  <statusCfg.icon className="w-3 h-3" />
                  {statusCfg.label}
                </span>
                <span className={cn("inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full border uppercase tracking-wide",
                  isMoney ? "text-[#059669] bg-[#059669]/10 border-[#059669]/20" : "text-[#EAB308] bg-[#EAB308]/10 border-[#EAB308]/20")}>
                  <Package className="w-3 h-3" />
                  {isMoney ? t("dashboard.donationsPage.typeMonetary") : t("dashboard.donationsPage.typeInKind")}
                </span>
                {classCfg && (
                  <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide", classCfg.cls)}>
                    <classCfg.Icon className="w-3 h-3" />
                    {t(classCfg.key)}
                  </span>
                )}
              </div>
            </div>

            {/* Quick info */}
            <div className="bg-background/20 border border-border/15 rounded-3xl p-5 sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground/50 mb-4">Details</p>
              <div className="space-y-0">
                <InfoRow label={t(`${NS}.dateReceived`)}>
                  <span className="flex items-center gap-1.5 justify-end">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" />
                    {fmtDate(donation.receivedAt)}
                  </span>
                </InfoRow>
                {isMoney && donation.paymentMethod && (
                  <InfoRow label={t(`${NS}.paymentMethod`)}>
                    <span className="flex items-center gap-1.5 justify-end capitalize">
                      <CreditCard className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" />
                      {donation.paymentMethod.replace("_", " ")}
                    </span>
                  </InfoRow>
                )}
                <InfoRow label={t(`${NS}.familyClassification`)}>
                  {classCfg
                    ? <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide", classCfg.cls)}><classCfg.Icon className="w-3 h-3" />{t(classCfg.key)}</span>
                    : <span className="text-muted-foreground text-xs">{t(`${NS}.none`)}</span>
                  }
                </InfoRow>
                <InfoRow label="Created">
                  {fmtDate(donation.createdAt)}
                </InfoRow>
              </div>
            </div>
          </div>

          {/* ── Linked Entities ─────────────────────────────────────────── */}
          {(donation.donor || donation.family || donation.event) && (
            <>
              <SectionLabel>Linked To</SectionLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  donation.donor && {
                    key: "donor",
                    label: "Donor",
                    path: `/dashboard/donors/${donation.donor.id}`,
                    iconBg: "bg-[#0D9488]/10 border-[#0D9488]/20",
                    Icon: User,
                    iconColor: "text-[#0D9488]",
                    title: donation.donor.name,
                    subtitle: donation.donor.donorCode,
                    extra: donation.donor.email,
                  },
                  donation.family && {
                    key: "family",
                    label: "Family",
                    path: `/dashboard/families/${donation.family.id}`,
                    iconBg: "bg-[#F59E0B]/10 border-[#F59E0B]/20",
                    Icon: Users,
                    iconColor: "text-[#F59E0B]",
                    title: donation.family.familyName,
                    subtitle: donation.family.familyCode,
                  },
                  donation.event && {
                    key: "event",
                    label: "Event",
                    path: `/dashboard/events/${donation.event._id}`,
                    iconBg: "bg-[#A855F7]/10 border-[#A855F7]/20",
                    Icon: Building2,
                    iconColor: "text-[#A855F7]",
                    title: donation.event.title,
                  },
                ]
                  .filter(Boolean)
                  .map((entity: any) => (
                    <div
                      key={entity.key}
                      role="button"
                      tabIndex={0}
                      data-clickable="true"
                      onClick={() => navigate(entity.path)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(entity.path);
                        }
                      }}
                      className="anim-in event-interactive-row group bg-background/25 border border-border/20 rounded-2xl p-4 cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn("w-7 h-7 rounded-lg border flex items-center justify-center shrink-0", entity.iconBg)}>
                          <entity.Icon className={cn("w-3.5 h-3.5", entity.iconColor)} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50">{entity.label}</span>
                        <ExternalLink className="w-3 h-3 text-muted-foreground/20 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-muted-foreground/50 transition-colors duration-150 ml-auto" />
                      </div>
                      <p className="font-semibold text-sm leading-tight">{entity.title}</p>
                      {entity.subtitle && <p className="text-xs text-muted-foreground font-mono mt-0.5">{entity.subtitle}</p>}
                      {entity.extra && <p className="text-xs text-muted-foreground mt-1 truncate">{entity.extra}</p>}
                    </div>
                  ))}
              </div>
            </>
          )}

          {/* ── Description / Usage Note ─────────────────────────────────── */}
          {(donation.description || donation.usageNote) && (
            <>
              <SectionLabel>Notes</SectionLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {donation.description && (
                  <div className="anim-in bg-background/20 border border-border/15 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-4 h-4 text-muted-foreground/40" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/50">{t(`${NS}.description`)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{donation.description}</p>
                  </div>
                )}
                {donation.usageNote && (
                  <div className="anim-in bg-background/20 border border-border/15 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Heart className="w-4 h-4 text-muted-foreground/40" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/50">{t(`${NS}.usageNote`)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{donation.usageNote}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── Receipt ──────────────────────────────────────────────────── */}
          {donation.status === "received" && (
            <>
              <SectionLabel>{t(`${NS}.receipt`)}</SectionLabel>
              <div className="anim-in">
                <ReceiptContent donation={donation} id={id} />
              </div>
            </>
          )}

          {/* ── Verification Details ─────────────────────────────────────── */}
          {isMoney && donation.verificationStatus && (
            <>
              <SectionLabel>Verification</SectionLabel>
              <div className="anim-in bg-background/20 border border-border/15 rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 mb-2">Status</p>
                    <span className={cn("inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wide", verifyCfg.cls)}>
                      <verifyCfg.icon className="w-3 h-3" />{verifyCfg.label}
                    </span>
                  </div>
                  {donation.verifiedAt && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 mb-2">{t(`${NS}.verifiedAt`)}</p>
                      <p className="text-sm font-medium">{fmtDate(donation.verifiedAt)}</p>
                    </div>
                  )}
                  {donation.verifiedBy && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 mb-2">{t(`${NS}.verifiedBy`)}</p>
                      <p className="text-sm font-medium">{donation.verifiedBy}</p>
                    </div>
                  )}
                </div>

                {donation.verificationProofUrl && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 mb-2">{t(`${NS}.paymentProof`)}</p>
                    <div className="flex items-center gap-3 bg-background/25 border border-border/15 rounded-xl p-3">
                      <ImageIcon className="w-7 h-7 text-[#A855F7] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{t(`${NS}.uploadedDocument`)}</p>
                        <p className="text-xs text-muted-foreground">{t(`${NS}.clickToView`)}</p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="plain"
                        className="form-btn-cancel rounded-xl text-xs h-8 px-3 shrink-0 font-medium touch-manipulation"
                        onClick={() => window.open(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}${donation.verificationProofUrl}`, "_blank")}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />{t(`${NS}.view`)}
                      </Button>
                    </div>
                  </div>
                )}

                {donation.verificationNotes && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 mb-2">{t(`${NS}.notes`)}</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{donation.verificationNotes}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── Metadata ─────────────────────────────────────────────────── */}
          <SectionLabel>{t(`${NS}.metadata`)}</SectionLabel>
          <div className="anim-in bg-background/15 border border-border/10 rounded-2xl p-5 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 md:gap-x-12 gap-y-0">
              {metadataRows.map((row, idx) => (
                <InfoRow
                  key={row.key}
                  label={row.label}
                  className={cn(
                    Math.floor(idx / 2) === lastMetadataRow ? "sm:border-b-0" : "sm:border-b sm:border-border/10",
                  )}
                >
                  {row.value}
                </InfoRow>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}

      {/* Receipt dialog (mobile / action trigger) */}
      <AlertDialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-3xl border-border/25 bg-background/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
          <AlertDialogHeader className="space-y-1.5 pb-2 text-left">
            <div className="w-10 h-10 rounded-2xl bg-[#059669]/15 border border-[#059669]/20 flex items-center justify-center mb-1">
              <Receipt className="w-5 h-5 text-[#059669]" />
            </div>
            <AlertDialogTitle className="text-lg font-bold">{t(`${NS}.viewReceiptDialogTitle`)}</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
              {t(`${NS}.viewReceiptDialogDesc`)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <ReceiptContent donation={donation} id={id} />
          </div>
          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel className="form-btn-cancel w-full sm:w-auto rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground h-10 sm:h-9 text-xs touch-manipulation mt-0">
              {t(`${NS}.close`)}
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Verify dialog */}
      <AlertDialog open={verifyDialogOpen} onOpenChange={setVerifyDialogOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl p-5 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`${NS}.verifyTitle`)}</AlertDialogTitle>
            <AlertDialogDescription>{t(`${NS}.verifyDesc`)}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="verifyNotes" className="text-sm">{t(`${NS}.verifyNotes`)}</Label>
            <Textarea id="verifyNotes" value={verificationNotes} onChange={e => setVerificationNotes(e.target.value)} placeholder={t(`${NS}.verifyNotesPh`)} rows={3} className="rounded-xl border-border/25 bg-background/30 resize-none" />
          </div>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={isVerifying}
              className="form-btn-cancel rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground touch-manipulation mt-0"
            >
              {t(`${NS}.cancel`)}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleVerifyDonation}
              disabled={isVerifying}
              className="form-btn-primary rounded-xl border-0 touch-manipulation"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  {t(`${NS}.verifying`)}
                </>
              ) : (
                t(`${NS}.verifyDonationBtn`)
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject dialog */}
      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl p-5 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`${NS}.rejectTitle`)}</AlertDialogTitle>
            <AlertDialogDescription>{t(`${NS}.rejectDesc`)}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejectNotes" className="text-sm">{t(`${NS}.rejectReason`)} <span className="text-destructive">*</span></Label>
            <Textarea id="rejectNotes" value={verificationNotes} onChange={e => setVerificationNotes(e.target.value)} placeholder={t(`${NS}.rejectReasonPh`)} rows={3} required className="rounded-xl border-border/25 bg-background/30 resize-none" />
          </div>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={isVerifying}
              className="form-btn-cancel rounded-xl border border-border text-foreground hover:bg-muted hover:text-foreground touch-manipulation mt-0"
            >
              {t(`${NS}.cancel`)}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRejectVerification}
              disabled={isVerifying || !verificationNotes.trim()}
              className="form-btn-destructive rounded-xl border-0 touch-manipulation"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  {t(`${NS}.rejecting`)}
                </>
              ) : (
                t(`${NS}.rejectVerificationBtn`)
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border-border/25 bg-background/95 backdrop-blur-xl p-5 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`${NS}.deleteTitle`)}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans
                i18nKey={`${NS}.deleteDesc`}
                values={{
                  amount: isMoney
                    ? fmtCurrency(Number(donation.originalAmount ?? donation.amount) || 0, donation.originalCurrency ?? donation.currency)
                    : t("dashboard.donationsPage.typeInKind"),
                }}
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
              onClick={handleDeleteDonation}
              disabled={isDeleting}
              className="form-btn-destructive rounded-xl border-0 touch-manipulation"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  {t(`${NS}.deleting`)}
                </>
              ) : (
                t(`${NS}.deleteDonationBtn`)
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DonationProfile1;
