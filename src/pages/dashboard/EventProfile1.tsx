import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import gsap from "gsap";
import {
  ArrowLeft, Calendar, MapPin, Users, DollarSign,
  TrendingUp, Edit, Trash2, BarChart3, Clock,
  Target, AlertCircle, Heart, Baby, Accessibility, Home, MoreHorizontal, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { eventApi } from "@/services/api.service";
import { Event } from "@/types/api";
import { getEffectiveEventStatus } from "@/utils/eventStatus";
import EventFormModal from "./components/EventFormModal";
import RecordEventSupportModal from "./components/RecordEventSupportModal";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NS = "dashboard.eventProfile";

const getEventTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    fundraising: "text-amber-500",
    distribution: "text-emerald-500",
    awareness: "text-sky-500",
    food_package: "text-fuchsia-500",
    medical_aid: "text-rose-500",
    job_opportunity: "text-blue-500",
    other: "text-muted-foreground",
  };
  return colors[type] || colors.other;
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    draft: "text-zinc-400 bg-zinc-400/10 border-zinc-400/20",
    upcoming: "text-sky-500 bg-sky-500/10 border-sky-500/20",
    ongoing: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    completed: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    cancelled: "text-rose-500 bg-rose-500/10 border-rose-500/20",
  };
  return colors[status] || colors.draft;
};

const EventProfile1 = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRecordSupportModal, setShowRecordSupportModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"donations" | "support" | "outcome">("donations");

  const containerRef = useRef<HTMLDivElement>(null);
  const animatedIdRef = useRef<string | null>(null);

  // Queries
  const { data: event, isLoading: eventLoading, error: eventError } = useQuery({
    queryKey: ["event", id],
    queryFn: async () => {
      const response = await eventApi.getById(id!);
      return response.data;
    },
    enabled: !!id,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["event-stats", id],
    queryFn: async () => {
      const response = await eventApi.getStats(id!);
      return response.data;
    },
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => eventApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success(t(`${NS}.deleteSuccess`, "Event deleted successfully"));
      navigate("/dashboard/events");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || t(`${NS}.deleteErr`, "Failed to delete event"));
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  // Entrance animation (runs once per event ID; crisp <300ms ease-out with reduced-motion fallback)
  useLayoutEffect(() => {
    if (eventLoading || !event || !containerRef.current) return;
    const eventKey = event._id || id || "__event__";
    if (animatedIdRef.current === eventKey) return;
    animatedIdRef.current = eventKey;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const els = containerRef.current?.querySelectorAll(".anim-in");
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
        }
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const els = containerRef.current?.querySelectorAll(".anim-in");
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
        }
      );
    });

    return () => mm.revert();
  }, [eventLoading, event, id]);

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? "Invalid Date" : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  const calculateProgress = (collected: number, target?: number) => {
    if (!target || target === 0) return 0;
    return Math.min(Math.round((collected / target) * 100), 100);
  };

  if (eventLoading) {
    return (
      <div className="flex flex-col w-full h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] p-4 sm:p-6 lg:p-8 overflow-hidden">
        <Skeleton className="h-10 w-24 rounded-full mb-6" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-6 w-1/2 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (eventError || !event) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Failed to load event</h2>
        <Button
          type="button"
          variant="plain"
          className="form-btn-cancel rounded-full h-10 px-5 text-sm font-medium touch-manipulation mt-2"
          onClick={() => navigate("/dashboard/events")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  const progress = calculateProgress(Number(stats?.totalAmount || 0), event.targetAmount ? Number(event.targetAmount) : undefined);

  const tabItems: Array<{ id: "donations" | "support" | "outcome"; label: string; count?: number }> = [
    { id: "donations", label: "Donations", count: event?._count?.donations || 0 },
    { id: "support", label: "Support History", count: event._count?.supportHistory || 0 },
    ...(event.outcomeSummary ? [{ id: "outcome" as const, label: "Outcome" }] : []),
  ];

  return (
    <div className="flex flex-col w-full min-w-0 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-5rem)] max-w-[1600px] mx-auto bg-transparent relative overflow-hidden" ref={containerRef}>
      
      {/* ── Background ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] bg-[#FF3366]/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7C3AED]/15 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] right-[10%] w-[30%] h-[30%] bg-[#06B6D4]/10 blur-[100px] rounded-full mix-blend-screen" />
        <div className="absolute top-[35%] left-[-10%] w-[120%] h-[1.5px] bg-gradient-to-r from-transparent via-[#FF3366]/20 to-transparent rotate-[-12deg]" />
        <div className="absolute top-[70%] right-[-20%] w-[100%] h-[1.5px] bg-gradient-to-l from-transparent via-[#06B6D4]/20 to-transparent rotate-[8deg]" />
      </div>

      {/* ── Scrollable Content ── */}
      <div className="flex-1 overflow-y-auto relative z-10 px-4 sm:px-6 lg:px-10 py-6 pb-28 lg:pb-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]" data-lenis-prevent>
        
        {/* Navigation & Actions (Desktop) */}
        <div className="anim-in flex items-center justify-between mb-6 lg:mb-10">
          <Button
            type="button"
            variant="plain"
            onClick={() => navigate("/dashboard/events")}
            className="form-btn-ghost rounded-full h-10 px-4 text-sm font-medium touch-manipulation -ml-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          
          <div className="hidden lg:flex items-center gap-3">
            <Button
              type="button"
              variant="plain"
              className="form-btn-secondary rounded-full h-10 px-4 text-sm font-semibold touch-manipulation"
              onClick={() => setShowRecordSupportModal(true)}
            >
              <Heart className="w-4 h-4 mr-2 text-rose-500" /> Record Support
            </Button>
            <Button
              type="button"
              variant="plain"
              className="form-btn-cancel rounded-full h-10 px-4 text-sm font-medium touch-manipulation"
              onClick={() => setShowEditModal(true)}
            >
              <Edit className="w-4 h-4 mr-2" /> Edit
            </Button>
            <Button
              type="button"
              variant="plain"
              className="form-btn-destructive-outline rounded-full h-10 px-4 text-sm font-medium touch-manipulation"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </Button>
          </div>
        </div>

        {/* Hero Info */}
        <div className="anim-in mb-8 lg:mb-12">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Badge variant="outline" className={cn("text-xs font-medium px-3 py-1 bg-background/40 backdrop-blur-md rounded-full border border-border/50 uppercase tracking-wider", getEventTypeColor(event.eventType))}>
              {event.eventType}
            </Badge>
            {(() => {
              const effStatus = getEffectiveEventStatus(event);
              return (
                <span className={cn("text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border backdrop-blur-md", getStatusColor(effStatus))}>
                  {effStatus}
                </span>
              );
            })()}
            <span className="text-xs font-mono text-muted-foreground bg-muted/20 px-3 py-1 rounded-full border border-border/30">
              {event.campaignCode || event._id.slice(0, 8)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-tight mb-4 max-w-4xl">
            {event.title}
          </h1>

          {event.description && (
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-6">
              {event.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-1.5 bg-background/30 px-3 py-1.5 rounded-lg border border-border/30 backdrop-blur-sm">
              <Calendar className="w-4 h-4" /> {formatDate(event.eventDate || event.startDate)}
            </div>
            {event.location && (
              <div className="flex items-center gap-1.5 bg-background/30 px-3 py-1.5 rounded-lg border border-border/30 backdrop-blur-sm">
                <MapPin className="w-4 h-4" /> {event.location}
              </div>
            )}
            {event.organizedBy && (
              <div className="flex items-center gap-1.5 bg-background/30 px-3 py-1.5 rounded-lg border border-border/30 backdrop-blur-sm">
                <Users className="w-4 h-4" /> {event.organizedBy}
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="anim-in grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 lg:mb-12">
          {[
            { label: "Donations", val: stats?.totalDonations || event._count?.donations || 0, icon: DollarSign, color: "text-[#FF3366]" },
            { label: "Donors", val: stats?.uniqueDonors || 0, icon: Users, color: "text-[#06B6D4]" },
            { label: "Families", val: stats?.familiesSupported || 0, icon: Home, color: "text-[#7C3AED]" },
            { label: "Participants", val: event.participantCount || 0, icon: Target, color: "text-amber-500" },
          ].map((stat, i) => (
            <div key={i} className="bg-background/40 backdrop-blur-md border border-border/40 rounded-2xl p-4 sm:p-5 flex flex-col justify-between [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background/55 transition-colors duration-150">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                <stat.icon className={cn("w-4 h-4 sm:w-5 sm:h-5 opacity-80", stat.color)} />
              </div>
              <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums">{stat.val}</span>
            </div>
          ))}
        </div>

        {/* Fundraising Progress */}
        {event.targetAmount && Number(event.targetAmount) > 0 && (
          <div className="anim-in mb-10 bg-background/40 backdrop-blur-md border border-border/40 rounded-3xl p-6 sm:p-8 relative overflow-hidden group">
            {/* Subtle glow behind progress */}
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[#06B6D4]/10 blur-[80px] rounded-full mix-blend-screen pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 motion-reduce:transition-none" />
            
            <div className="flex items-center gap-2 mb-6 text-foreground font-semibold tracking-wide">
              <Target className="w-5 h-5 text-[#06B6D4]" />
              FUNDRAISING TARGET
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4 relative z-10">
              <div>
                <p className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter text-foreground mb-1 tabular-nums">
                  ETB {Number(stats?.totalAmount || 0).toLocaleString()}
                </p>
                <p className="text-sm font-medium text-muted-foreground tabular-nums">
                  raised of ETB {Number(event.targetAmount).toLocaleString()} goal
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl sm:text-4xl font-black text-[#06B6D4] tracking-tighter tabular-nums">{progress}%</p>
              </div>
            </div>
            
            <div className="h-3 rounded-full bg-muted/40 overflow-hidden relative z-10">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-[#06B6D4]/80 to-[#7C3AED] transition-[width] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" 
                style={{ width: `${progress}%` }} 
              />
            </div>
          </div>
        )}

        {/* Tabs & Content */}
        <div className="anim-in mb-6">
          <div
            role="tablist"
            aria-label="Event records"
            className="flex items-center gap-2 mb-6 border-b border-border/30 pb-4 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-active={isActive ? "true" : "false"}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "event-tab-pill px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap border cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    isActive
                      ? "bg-foreground text-background border-foreground shadow-sm"
                      : "bg-background/40 backdrop-blur-sm text-muted-foreground border-border/40"
                  )}
                >
                  {tab.label}
                  {typeof tab.count === "number" && (
                    <span className={cn("ml-1.5 opacity-60 text-xs tabular-nums", isActive ? "text-background" : "")}>
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="min-h-[300px]">
            {activeTab === "donations" && (
              <div className="space-y-3 animate-in fade-in-0 duration-150">
                {event.donations?.length > 0 ? (
                  event.donations.map((d: any) => (
                    <div
                      key={d._id}
                      role="button"
                      tabIndex={0}
                      data-clickable="true"
                      onClick={() => navigate(`/dashboard/donations/${d._id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/dashboard/donations/${d._id}`);
                        }
                      }}
                      className="event-interactive-row bg-background/40 backdrop-blur-sm border border-border/40 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-bold text-foreground [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary transition-colors duration-150">
                            {d.donorName || "Anonymous"}
                          </span>
                          <span className={cn("text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full", d.status === 'received' ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground")}>{d.status}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5"><Clock className="w-3 h-3"/> {formatDate(d.receivedAt)}</span>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="font-bold text-lg tracking-tight tabular-nums mb-0.5">ETB {Number(d.amount).toLocaleString()}</div>
                        <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">via {d.paymentMethod || 'cash'}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground/50">
                    <DollarSign className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm font-medium">No donations yet.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "support" && (
              <div className="space-y-4 animate-in fade-in-0 duration-150">
                {event.supportHistory?.length > 0 ? (
                  <div className="text-sm text-muted-foreground">Support history records appear here...</div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground/50">
                    <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm font-medium">No support records.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "outcome" && event.outcomeSummary && (
              <div className="bg-background/40 backdrop-blur-sm border border-border/40 p-6 rounded-3xl animate-in fade-in-0 duration-150">
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-wrap">{event.outcomeSummary}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile Action Row ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[44] px-4 pt-3 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] bg-background/85 backdrop-blur-xl border-t border-border/30 flex items-center gap-3">
        <Button
          type="button"
          variant="plain"
          className="form-btn-primary flex-1 rounded-full h-11 font-semibold text-sm tracking-wide touch-manipulation"
          onClick={() => setShowRecordSupportModal(true)}
        >
          <Heart className="w-4 h-4 mr-2 text-current" /> Record Support
        </Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="plain"
              size="icon"
              aria-label="More event actions"
              className="form-btn-cancel h-11 w-11 rounded-full shrink-0 touch-manipulation select-none focus:ring-0 focus-visible:ring-0"
            >
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            sideOffset={8}
            data-lenis-prevent
            className="w-48 rounded-xl border-border/40 bg-background/95 backdrop-blur-xl origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150"
          >
            <DropdownMenuItem onClick={() => setShowEditModal(true)} className="py-3 font-medium cursor-pointer touch-manipulation">
              <Edit className="w-4 h-4 mr-2" /> Edit Event
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="py-3 font-medium text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer touch-manipulation">
              <Trash2 className="w-4 h-4 mr-2" /> Delete Event
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Modals */}
      <RecordEventSupportModal open={showRecordSupportModal} onClose={() => setShowRecordSupportModal(false)} eventId={id!} eventName={event.title} onSuccess={() => { setShowRecordSupportModal(false); queryClient.invalidateQueries({ queryKey: ['event', id] }); }} />
      <EventFormModal open={showEditModal} onClose={() => setShowEditModal(false)} event={event} />
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-2xl border-border/40">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete "{event.title}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel
              disabled={deleteMutation.isPending}
              className="form-btn-cancel rounded-full border border-border text-foreground hover:bg-muted hover:text-foreground touch-manipulation mt-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
              className="form-btn-destructive rounded-full border-0 touch-manipulation"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EventProfile1;
