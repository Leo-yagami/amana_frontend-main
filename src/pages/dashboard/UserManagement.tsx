import React, { useState, useMemo, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/services/api.service";
import type { AdminUser, AuditLogEntry, Role } from "@/types/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { PermissionGate, usePermission } from "@/components/PermissionGate";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Loader2,
  Users,
  FileSignature,
  AlertCircle,
  Filter,
  Search,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  History,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Sparkles,
  RotateCcw,
  PlusCircle,
  Trash2,
  Edit2,
  ArrowRight,
  Info,
} from "lucide-react";
import { format, subDays, subMonths, startOfDay, isAfter } from "date-fns";
import { useHaptics } from "@/hooks/use-haptics";
import { HoldToDeleteModal } from "@/pages/dashboard/components/HoldToDeleteModal";
import { cn } from "@/lib/utils";

// const USERS_CACHE_KEY = "amana_admin_users_cache_v1";
// const LOGS_CACHE_KEY = "amana_admin_logs_cache_v1";

const USERS_CACHE_KEY = "amana_admin_users_cache_v2";
const LOGS_CACHE_KEY = "amana_admin_logs_cache_v2";

interface CacheWrapper<T> {
  data: T;
  timestamp: number;
}

const toArray = <T,>(value: unknown, keys: string[] = []): T[] => {
  if (Array.isArray(value)) return value as T[];
  for (const k of keys) {
    const nested = (value as any)?.[k];
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
};

type RecordTransitionPhase = "pending" | "settling" | "leaving";
type RecordTransitionIntent = "disabling" | "enabling" | "deleting" | "restoring" | "purging" | "role";

interface RecordTransition {
  phase: RecordTransitionPhase;
  intent: RecordTransitionIntent;
  label: string;
}

const getUserRowKey = (user: AdminUser): string => (user as any)._id || user.id;

const getTransitionToneClass = (intent: RecordTransitionIntent): string => {
  switch (intent) {
    case "enabling":
    case "restoring":
      return "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/25";
    case "deleting":
    case "purging":
      return "bg-destructive/12 text-destructive border-destructive/25";
    case "disabling":
      return "bg-amber-500/12 text-amber-600 dark:text-amber-300 border-amber-500/25";
    case "role":
    default:
      return "bg-primary/12 text-primary border-primary/25";
  }
};

const getRowTransitionClasses = (transition?: RecordTransition): string => {
  if (!transition) return "";
  if (transition.phase === "pending") {
    return "opacity-75 pointer-events-none bg-muted/25 dark:bg-muted/15";
  }
  if (transition.phase === "leaving") {
    return "opacity-0 scale-[0.985] pointer-events-none motion-reduce:scale-100";
  }
  switch (transition.intent) {
    case "enabling":
    case "restoring":
      return "bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]";
    case "deleting":
    case "purging":
      return "bg-destructive/[0.05] dark:bg-destructive/[0.08]";
    case "disabling":
      return "bg-amber-500/[0.06] dark:bg-amber-500/[0.08]";
    case "role":
    default:
      return "bg-primary/[0.05] dark:bg-primary/[0.07]";
  }
};

const renderTransitionPill = (transition: RecordTransition) => (
  <span
    className={cn(
      "um-badge-settle inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap tabular-nums",
      getTransitionToneClass(transition.intent),
    )}
  >
    {transition.phase === "pending" ? (
      <Loader2 className="w-3 h-3 animate-spin shrink-0" style={{ animationDuration: "0.65s" }} />
    ) : (
      <CheckCircle2 className="w-3 h-3 shrink-0" />
    )}
    <span>{transition.label}</span>
  </span>
);

const readCachedUsers = (): CacheWrapper<AdminUser[]> | null => {
  try {
    const raw = localStorage.getItem(USERS_CACHE_KEY);
    // return raw ? JSON.parse(raw) : null;
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && Array.isArray(parsed.data) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCachedUsers = (data: AdminUser[]) => {
  try {
    localStorage.setItem(
      USERS_CACHE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {}
};

const readCachedLogs = (): CacheWrapper<AuditLogEntry[]> | null => {
  try {
    const raw = localStorage.getItem(LOGS_CACHE_KEY);
    // return raw ? JSON.parse(raw) : null;
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && Array.isArray(parsed.data) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCachedLogs = (data: AuditLogEntry[]) => {
  try {
    localStorage.setItem(
      LOGS_CACHE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {}
};

const UserManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const haptics = useHaptics();
  const { user: currentUser } = useAuth();
  const { isSuperAdmin, isAdmin, canEditUser } = usePermission();

  const pageRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const cachedUsersWrapper = useMemo(readCachedUsers, []);
  const cachedLogsWrapper = useMemo(readCachedLogs, []);

  // Unified 5-minute stale configuration for caching across page navigations and reloads
  const staleConfig = {
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  };

  // Queries with 5-minute cache and localStorage persistence across Ctrl+R
  const {
    data: users = [],
    isLoading: isLoadingUsers,
    isFetching: isFetchingUsers,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      try {
        const res = await adminApi.getUsers();
        // writeCachedUsers(res.data);
        // return res.data;
        const data = toArray<AdminUser>(res.data, ["users", "data", "items"]);
        writeCachedUsers(data);
        return data;
      } catch (error: any) {
        toast({
          title: "Error fetching users",
          description: error.response?.data?.message || "Something went wrong",
          variant: "destructive",
        });
        throw error;
      }
    },
    initialData: cachedUsersWrapper?.data,
    initialDataUpdatedAt: cachedUsersWrapper?.timestamp,
    ...staleConfig,
  });

  const {
    data: logs = [],
    isLoading: isLoadingLogs,
    isFetching: isFetchingLogs,
    refetch: refetchLogs,
  } = useQuery({
    queryKey: ["admin", "audit-logs"],
    queryFn: async () => {
      try {
        const res = await adminApi.getAuditLogs();
        // writeCachedLogs(res.data);
        // return res.data;
        const data = toArray<AuditLogEntry>(res.data, ["logs", "auditLogs", "data", "items"]);
        writeCachedLogs(data);
        return data;
      } catch (error: any) {
        toast({
          title: "Error fetching logs",
          description: error.response?.data?.message || "Something went wrong",
          variant: "destructive",
        });
        throw error;
      }
    },
    initialData: cachedLogsWrapper?.data,
    initialDataUpdatedAt: cachedLogsWrapper?.timestamp,
    ...staleConfig,
  });

  // User filters
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // User deletion, disable confirmation & record transition state
  const [permanentDeleteTargetUser, setPermanentDeleteTargetUser] = useState<AdminUser | null>(null);
  const [softDeleteTargetUser, setSoftDeleteTargetUser] = useState<AdminUser | null>(null);
  const [disableTargetUser, setDisableTargetUser] = useState<AdminUser | null>(null);
  const [isPermanentDeleting, setIsPermanentDeleting] = useState(false);
  const [isSoftDeleting, setIsSoftDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [recordTransitions, setRecordTransitions] = useState<Record<string, RecordTransition>>({});
  const transitionTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

  const scheduleTransitionStep = (cb: () => void, ms: number) => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(cb, reduced ? Math.min(ms, 130) : ms);
    transitionTimersRef.current.push(id);
  };

  const setRecordTransition = (userId: string, next: RecordTransition | null) => {
    setRecordTransitions((prev) => {
      if (!next) {
        if (!(userId in prev)) return prev;
        const copy = { ...prev };
        delete copy[userId];
        return copy;
      }
      return { ...prev, [userId]: next };
    });
  };

  // Audit Log filters
  const [logActionFilter, setLogActionFilter] = useState("ALL");
  const [logUserFilter, setLogUserFilter] = useState("ALL");
  const [logTimeFilter, setLogTimeFilter] = useState("ALL");
  const [logSearchQuery, setLogSearchQuery] = useState("");

  // Audit Log Reversal state
  const [revertTargetLog, setRevertTargetLog] = useState<AuditLogEntry | null>(null);
  const [reversalReason, setReversalReason] = useState("");
  const [isReverting, setIsReverting] = useState(false);

  const commitUserUpdate = (
    userId: string,
    updater: (prev: AdminUser[]) => AdminUser[],
    transition: { intent: RecordTransitionIntent; doneLabel: string; willLeave: boolean },
  ) => {
    if (transition.willLeave) {
      setRecordTransition(userId, {
        phase: "leaving",
        intent: transition.intent,
        label: transition.doneLabel,
      });
      scheduleTransitionStep(() => {
        queryClient.setQueryData<AdminUser[]>(["admin", "users"], (prev) => {
          const next = updater(prev || []);
          writeCachedUsers(next);
          return next;
        });
        setRecordTransition(userId, null);
      }, 220);
      return;
    }

    queryClient.setQueryData<AdminUser[]>(["admin", "users"], (prev) => {
      const next = updater(prev || []);
      writeCachedUsers(next);
      return next;
    });
    setRecordTransition(userId, {
      phase: "settling",
      intent: transition.intent,
      label: transition.doneLabel,
    });
    scheduleTransitionStep(() => setRecordTransition(userId, null), 520);
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    setRecordTransition(userId, { phase: "pending", intent: "role", label: "Updating..." });
    try {
      await adminApi.updateUserRole(userId, newRole);
      commitUserUpdate(
        userId,
        (prev) => prev.map((u) => (getUserRowKey(u) === userId ? { ...u, role: newRole } : u)),
        { intent: "role", doneLabel: "Role updated", willLeave: false },
      );
      haptics.success();
      toast({ title: "Role updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    } catch (error: any) {
      setRecordTransition(userId, null);
      haptics.error();
      toast({
        title: "Error updating role",
        description: error.response?.data?.message || "Failed to update role",
        variant: "destructive",
      });
    }
  };

  const performStatusChange = async (user: AdminUser, isActive: boolean) => {
    const userId = getUserRowKey(user);
    if (!userId) return;
    const intent: RecordTransitionIntent = isActive ? "enabling" : "disabling";
    setIsUpdatingStatus(true);
    setRecordTransition(userId, {
      phase: "pending",
      intent,
      label: isActive ? "Activating..." : "Disabling...",
    });

    try {
      await adminApi.updateUserStatus(userId, isActive);
      setDisableTargetUser(null);
      const willLeave =
        (statusFilter === "ACTIVE" && !isActive) ||
        (statusFilter === "DISABLED" && isActive);
      commitUserUpdate(
        userId,
        (prev) => prev.map((u) => (getUserRowKey(u) === userId ? { ...u, isActive } : u)),
        {
          intent,
          doneLabel: isActive ? "Activated" : "Disabled",
          willLeave,
        },
      );
      haptics.light();
      toast({
        title: isActive ? "User activated" : "User disabled",
        description: `Account has been ${isActive ? "activated" : "disabled"}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    } catch (error: any) {
      setRecordTransition(userId, null);
      haptics.error();
      toast({
        title: "Error updating status",
        description: error.response?.data?.message || "Failed to update user status",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!softDeleteTargetUser) return;
    const user = softDeleteTargetUser;
    const targetId = getUserRowKey(user);
    if (!targetId) return;

    setIsSoftDeleting(true);
    setRecordTransition(targetId, { phase: "pending", intent: "deleting", label: "Archiving..." });
    try {
      await adminApi.softDeleteUser(targetId);
      setSoftDeleteTargetUser(null);
      const willLeave = statusFilter === "ACTIVE" || statusFilter === "DISABLED";
      commitUserUpdate(
        targetId,
        (prev) =>
          prev.map((u) =>
            getUserRowKey(u) === targetId
              ? { ...u, isDeleted: true, deletedAt: new Date().toISOString() }
              : u
          ),
        { intent: "deleting", doneLabel: "Soft-deleted", willLeave },
      );
      haptics.medium?.();
      toast({
        title: "User soft-deleted",
        description: `${user.fullName || (user as any).name || user.email} and all linked records have been hidden from the system.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    } catch (error: any) {
      setRecordTransition(targetId, null);
      haptics.error();
      toast({
        title: "Error deleting user",
        description: error.response?.data?.message || error.message || "Failed to soft-delete user",
        variant: "destructive",
      });
    } finally {
      setIsSoftDeleting(false);
    }
  };

  const handleRestore = async (userId: string) => {
    if (!userId) return;
    setRecordTransition(userId, { phase: "pending", intent: "restoring", label: "Restoring..." });

    try {
      setIsRestoring(true);
      await adminApi.restoreUser(userId);
      commitUserUpdate(
        userId,
        (prev) =>
          prev.map((u) =>
            getUserRowKey(u) === userId
              ? { ...u, isDeleted: false, deletedAt: undefined }
              : u
          ),
        { intent: "restoring", doneLabel: "Restored", willLeave: statusFilter === "DELETED" },
      );
      haptics.success();
      toast({
        title: "User restored successfully",
        description: "Account and associated financial records are now restored and visible across the system.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    } catch (error: any) {
      setRecordTransition(userId, null);
      haptics.error();
      toast({
        title: "Error restoring user",
        description: error.response?.data?.message || error.message || "Failed to restore user",
        variant: "destructive",
      });
    } finally {
      setIsRestoring(false);
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!permanentDeleteTargetUser) return;
    const targetUser = permanentDeleteTargetUser;
    const targetId = getUserRowKey(targetUser);
    if (!targetId) return;

    try {
      setIsPermanentDeleting(true);
      setRecordTransition(targetId, { phase: "pending", intent: "purging", label: "Purging..." });
      await adminApi.permanentDeleteUser(targetId);
      setPermanentDeleteTargetUser(null);
      commitUserUpdate(
        targetId,
        (prev) => prev.filter((u) => getUserRowKey(u) !== targetId),
        { intent: "purging", doneLabel: "Purged", willLeave: true },
      );
      haptics.success();
      toast({
        title: "User permanently deleted",
        description: `${targetUser.fullName || (targetUser as any).name || targetUser.email} and all linked records were completely purged. A single bulk rollback snapshot was archived in audit logs.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    } catch (error: any) {
      setRecordTransition(targetId, null);
      haptics.error();
      toast({
        title: "Error permanently deleting user",
        description: error.response?.data?.message || error.message || "Failed to permanently delete user",
        variant: "destructive",
      });
    } finally {
      setIsPermanentDeleting(false);
    }
  };

  const handleConfirmRevert = async () => {
    if (!revertTargetLog) return;
    try {
      setIsReverting(true);
      const res = await adminApi.revertAuditLog(
        revertTargetLog._id,
        reversalReason.trim() || undefined
      );

      toast({
        title: "Action successfully reversed",
        description: res.data.message || "The audit action was rolled back.",
      });
      haptics.success();

      // Update logs in query cache and persistent cache
      queryClient.setQueryData<AuditLogEntry[]>(["admin", "audit-logs"], (prev) => {
        if (!prev) return [];
        const updated = prev.map((l) =>
          l._id === revertTargetLog._id ? res.data.log : l
        );
        const next = res.data.reversalLog ? [res.data.reversalLog, ...updated] : updated;
        writeCachedLogs(next);
        return next;
      });

      // If it was a user role, status change, soft-delete, or permanent delete, refresh user list
      if (
        revertTargetLog.action === "ROLE_CHANGE" ||
        revertTargetLog.action === "STATUS_CHANGE" ||
        revertTargetLog.action === "SOFT_DELETE_USER" ||
        revertTargetLog.action === "PERMANENT_USER_DELETE"
      ) {
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      }

      setRevertTargetLog(null);
      setReversalReason("");
    } catch (error: any) {
      haptics.error();
      toast({
        title: "Reversal Failed",
        description: error.response?.data?.message || "Failed to reverse action",
        variant: "destructive",
      });
    } finally {
      setIsReverting(false);
    }
  };

  // Hierarchy check for reversal permission
  const canRevertLog = (log: AuditLogEntry) => {
    if (log.isReversed) return false;
    if (log.isReversible === false || log.action === "REVERT_ACTION") return false;
    if (!isSuperAdmin && !isAdmin) return false;

    const performer = typeof log.performedBy === "object" ? log.performedBy : null;
    const currentUserId = (currentUser as any)?._id || currentUser?.id;

    if (isAdmin && !isSuperAdmin) {
      if (performer) {
        if (performer.role === "super_admin") return false;
        const performerId = performer._id || (performer as any).id;
        if (performer.role === "admin" && performerId !== currentUserId) {
          return false;
        }
      }
    }

    return true;
  };

  const getReversalDescription = (log: AuditLogEntry | null) => {
    if (!log) return "";
    const name = log.entityName || (typeof log.targetUserId === "object" ? (log.targetUserId as any)?.name : "") || "the target record";
    const type = log.entityType || "Record";

    if (log.action === "ROLE_CHANGE") {
      return `Restores the user's role back to "${log.previousValue}".`;
    }
    if (log.action === "STATUS_CHANGE") {
      return `Restores the user's account status back to "${log.previousValue ? "Active" : "Disabled"}".`;
    }
    if (log.action === "SOFT_DELETE_USER") {
      return `Restores the soft-deleted user and unhides all their associated donor and donation records.`;
    }
    if (log.action === "PERMANENT_USER_DELETE") {
      return `Atomically resurrects the permanently deleted user, their linked donor profile, and all associated donation records from the archived snapshot.`;
    }
    if (log.action.startsWith("CREATE_")) {
      return `Permanently deletes the created ${type} (${name}) from the database.`;
    }
    if (log.action.startsWith("DELETE_")) {
      return `Restores the deleted ${type} (${name}) back from the preserved snapshot.`;
    }
    if (log.action.startsWith("UPDATE_")) {
      return `Restores all attributes of ${type} (${name}) back to their state before this update.`;
    }
    return `Rolls back changes made during this action.`;
  };

  const renderTargetEntity = (log: AuditLogEntry) => {
    if (log.entityName) {
      return (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground truncate max-w-[170px]" title={log.entityName}>
            {log.entityName}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
            <span>{log.entityType || "Record"}</span>
            {log.entityId && (
              <>
                <span>•</span>
                <span title={log.entityId}>#{log.entityId.slice(-6)}</span>
              </>
            )}
          </div>
        </div>
      );
    }

    if (log.entityType) {
      return (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{log.entityType}</span>
          <span className="text-[10px] text-muted-foreground font-mono truncate max-w-[120px]">
            {log.entityId ? `#${log.entityId.slice(-6)}` : "System Entity"}
          </span>
        </div>
      );
    }

    if (log.targetUserId) {
      const target = typeof log.targetUserId === "object" ? log.targetUserId : null;
      return (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground truncate max-w-[160px]">
            {target?.name || target?.fullName || "User"}
          </span>
          <span className="text-[10px] text-muted-foreground truncate max-w-[160px]">
            {target?.email || (typeof log.targetUserId === "string" ? `#${log.targetUserId.slice(-6)}` : "")}
          </span>
        </div>
      );
    }

    return <span className="text-xs text-muted-foreground italic">System</span>;
  };

  const renderChanges = (log: AuditLogEntry) => {
    if (log.action === "ROLE_CHANGE") {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs font-medium">
          <span className="line-through text-muted-foreground">{log.previousValue || "None"}</span>
          <ArrowRight className="w-3 h-3 text-primary shrink-0" />
          <span className="text-foreground font-semibold">{log.newValue}</span>
        </div>
      );
    }

    if (log.action === "STATUS_CHANGE") {
      const prevText = log.previousValue ? "Active" : "Disabled";
      const nextText = log.newValue ? "Active" : "Disabled";
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs font-medium">
          <span className="line-through text-muted-foreground">{prevText}</span>
          <ArrowRight className="w-3 h-3 text-primary shrink-0" />
          <span className={log.newValue ? "text-emerald-500 font-semibold" : "text-destructive font-semibold"}>
            {nextText}
          </span>
        </div>
      );
    }

    if (log.action === "REVERT_ACTION") {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 text-xs font-medium">
          <RotateCcw className="w-3 h-3 text-purple-500 shrink-0" />
          <span className="truncate max-w-[180px]">{log.newValue || log.previousValue || "Rolled back action"}</span>
        </div>
      );
    }

    if (log.action === "SOFT_DELETE_USER") {
      return (
        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 text-[11px] gap-1 font-normal py-0.5">
          <UserX className="w-3 h-3 text-amber-500" />
          <span>User soft-deleted</span>
        </Badge>
      );
    }

    if (log.action === "RESTORE_USER") {
      return (
        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[11px] gap-1 font-normal py-0.5">
          <UserCheck className="w-3 h-3 text-emerald-500" />
          <span>User restored</span>
        </Badge>
      );
    }

    if (log.action === "PERMANENT_USER_DELETE") {
      const donoCount =
        (log.snapshot as any)?.donations?.length ??
        (log.previousValue as any)?.donationsCount ??
        0;
      return (
        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/25 text-[11px] gap-1 font-medium py-0.5">
          <Trash2 className="w-3 h-3" />
          <span>Purged (+{donoCount} records)</span>
        </Badge>
      );
    }

    if (log.action.startsWith("CREATE_")) {
      return (
        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[11px] gap-1 font-normal py-0.5">
          <PlusCircle className="w-3 h-3" />
          <span>New record created</span>
        </Badge>
      );
    }

    if (log.action.startsWith("DELETE_")) {
      return (
        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/25 text-[11px] gap-1 font-normal py-0.5">
          <Trash2 className="w-3 h-3" />
          <span>Record removed</span>
        </Badge>
      );
    }

    if (log.action.startsWith("UPDATE_")) {
      return (
        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25 text-[11px] gap-1 font-normal py-0.5">
          <Edit2 className="w-3 h-3" />
          <span>Fields updated</span>
        </Badge>
      );
    }

    if (log.previousValue !== undefined || log.newValue !== undefined) {
      return (
        <div className="font-mono text-[11px] text-muted-foreground bg-muted/40 px-2 py-1 rounded-md border border-border/40 inline-flex items-center gap-1">
          <span className="line-through opacity-70">{String(log.previousValue ?? "—")}</span>
          <span className="text-primary font-bold">→</span>
          <span className="text-foreground font-semibold">{String(log.newValue ?? "—")}</span>
        </div>
      );
    }

    return <span className="text-xs text-muted-foreground italic">No state diff</span>;
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      // Search
      if (userSearchQuery.trim()) {
        const query = userSearchQuery.toLowerCase();
        const nameMatch = (user.fullName || user.name || "").toLowerCase().includes(query);
        const emailMatch = (user.email || "").toLowerCase().includes(query);
        if (!nameMatch && !emailMatch) return false;
      }
      // Role Filter
      if (roleFilter !== "ALL" && user.role !== roleFilter) return false;
      // Status Filter
      if (statusFilter === "ACTIVE" && (!user.isActive || user.isDeleted)) return false;
      if (statusFilter === "DISABLED" && (user.isActive || user.isDeleted)) return false;
      if (statusFilter === "DELETED" && !user.isDeleted) return false;

      return true;
    });
  }, [users, userSearchQuery, roleFilter, statusFilter]);

  // Filtered Audit Logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Action Filter
      if (logActionFilter !== "ALL" && log.action !== logActionFilter) return false;

      // User Filter (Performed By)
      if (
        logUserFilter !== "ALL" &&
        (log.performedBy as any)?._id !== logUserFilter
      ) {
        return false;
      }

      // Time Filter
      if (logTimeFilter !== "ALL") {
        const logDate = new Date(log.createdAt);
        const today = startOfDay(new Date());
        if (logTimeFilter === "TODAY" && !isAfter(logDate, today)) return false;
        if (logTimeFilter === "PAST_WEEK" && !isAfter(logDate, subDays(today, 7))) return false;
        if (logTimeFilter === "PAST_MONTH" && !isAfter(logDate, subMonths(today, 1))) return false;
      }

      // Search Query
      if (logSearchQuery.trim()) {
        const query = logSearchQuery.toLowerCase();
        const actionMatch = (log.action || "").toLowerCase().includes(query);
        const entityMatch =
          (log.entityType || "").toLowerCase().includes(query) ||
          (log.entityName || "").toLowerCase().includes(query);
        const performerMatch =
          ((log.performedBy as any)?.name || (log.performedBy as any)?.email || "").toLowerCase().includes(query);
        const targetMatch =
          ((log.targetUserId as any)?.name || (log.targetUserId as any)?.email || "").toLowerCase().includes(query);
        if (!actionMatch && !entityMatch && !performerMatch && !targetMatch) return false;
      }

      return true;
    });
  }, [logs, logActionFilter, logUserFilter, logTimeFilter, logSearchQuery]);

  // Unique performers from logs
  const uniquePerformers = useMemo(() => {
    return Array.from(
      new Map(
        logs.map((log) => [(log.performedBy as any)?._id, log.performedBy])
      ).values()
    ).filter(Boolean) as any[];
  }, [logs]);

  // User stats counts
  const stats = useMemo(() => {
    const total = users.length;
    const superAdmins = users.filter((u) => u.role === "super_admin" && !u.isDeleted).length;
    const admins = users.filter((u) => u.role === "admin" && !u.isDeleted).length;
    const active = users.filter((u) => u.isActive && !u.isDeleted).length;
    const deleted = users.filter((u) => u.isDeleted).length;
    return { total, superAdmins, admins, active, deleted, logCount: logs.length };
  }, [users, logs]);

  // Helper for action badge colors
  const getActionBadgeClass = (action: string) => {
    if (action.includes("REVERT")) return "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30";
    if (action.includes("CREATE")) return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    if (action.includes("UPDATE") || action.includes("CHANGE")) return "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30";
    if (action.includes("DELETE")) return "bg-destructive/15 text-destructive border-destructive/30";
    return "bg-muted text-muted-foreground border-border";
  };

  const isLogFilterActive = useMemo(() => {
    return (
      logSearchQuery.trim() !== "" ||
      logActionFilter !== "ALL" ||
      logUserFilter !== "ALL" ||
      logTimeFilter !== "ALL"
    );
  }, [logSearchQuery, logActionFilter, logUserFilter, logTimeFilter]);

  const resetAllLogFilters = () => {
    setLogSearchQuery("");
    setLogActionFilter("ALL");
    setLogUserFilter("ALL");
    setLogTimeFilter("ALL");
    haptics.light();
  };

  const isUserFilterActive = useMemo(() => {
    return (
      userSearchQuery.trim() !== "" ||
      roleFilter !== "ALL" ||
      statusFilter !== "ALL"
    );
  }, [userSearchQuery, roleFilter, statusFilter]);

  const resetAllUserFilters = () => {
    setUserSearchQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    haptics.light();
  };

  useLayoutEffect(() => {
    if (hasAnimatedRef.current) return;
    const container = pageRef.current;
    if (!container) return;
    hasAnimatedRef.current = true;

    const targets = container.querySelectorAll(".um-anim");
    if (!targets.length) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        targets,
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
      gsap.fromTo(
        targets,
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
  }, []);

  const statCards = [
    {
      label: "Total Users",
      Icon: Users,
      iconCls: "text-primary",
      hoverCls: "[@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/30",
      topGlowCls: "via-white/20 dark:via-white/15",
      value: stats.total,
      valueCls: "text-foreground",
      sub: `${stats.active} active · ${stats.deleted} deleted`,
    },
    {
      label: "Super Admins",
      Icon: ShieldAlert,
      iconCls: "text-purple-500",
      hoverCls: "[@media(hover:hover)_and_(pointer:fine)]:hover:border-purple-500/30",
      topGlowCls: "via-white/20 dark:via-white/15",
      value: stats.superAdmins,
      valueCls: "text-purple-600 dark:text-purple-400",
      sub: "Full root authority",
    },
    {
      label: "Administrators",
      Icon: ShieldCheck,
      iconCls: "text-blue-500",
      hoverCls: "[@media(hover:hover)_and_(pointer:fine)]:hover:border-blue-500/30",
      topGlowCls: "via-white/20 dark:via-white/15",
      value: stats.admins,
      valueCls: "text-blue-600 dark:text-blue-400",
      sub: "Operational managers",
    },
    {
      label: "Audit Entries",
      Icon: History,
      iconCls: "text-amber-500",
      hoverCls: "[@media(hover:hover)_and_(pointer:fine)]:hover:border-amber-500/30",
      topGlowCls: "via-white/20 dark:via-white/15",
      value: stats.logCount,
      valueCls: "text-foreground",
      sub: "Recorded events",
    },
  ];

  const renderUserStatusControl = (
    user: AdminUser,
    rowTransition: RecordTransition | undefined,
    canEdit: boolean,
    compact: boolean,
  ) => {
    if (
      rowTransition &&
      (rowTransition.phase === "pending" || rowTransition.phase === "leaving")
    ) {
      return renderTransitionPill(rowTransition);
    }

    const settlingClass = rowTransition?.phase === "settling" ? "um-badge-settle" : "";

    if (user.isDeleted) {
      return compact ? (
        <span className={cn("text-destructive text-xs font-semibold flex items-center gap-1", settlingClass)}>
          <Trash2 className="w-3.5 h-3.5" />
          Soft-Deleted
        </span>
      ) : (
        <Badge
          variant="outline"
          className={cn(
            "bg-destructive/10 text-destructive border-destructive/25 text-xs gap-1 font-semibold py-0.5",
            settlingClass,
          )}
        >
          <Trash2 className="w-3 h-3" />
          <span>Deleted</span>
        </Badge>
      );
    }

    return (
      <div className={cn("flex items-center", compact ? "gap-2" : "gap-2.5")}>
        <Switch
          checked={user.isActive}
          onCheckedChange={(val) =>
            val ? performStatusChange(user, true) : setDisableTargetUser(user)
          }
          disabled={!canEdit}
          aria-label={`Toggle active status for ${user.fullName || user.name || user.email}`}
        />
        <span
          className={cn(
            settlingClass,
            compact
              ? user.isActive
                ? "text-emerald-500 font-medium"
                : "text-muted-foreground"
              : cn(
                  "text-xs font-medium px-2 py-0.5 rounded-full transition-colors duration-150",
                  user.isActive
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground",
                ),
          )}
        >
          {user.isActive ? "Active" : "Disabled"}
        </span>
      </div>
    );
  };

  const renderUserConfirmSummary = (
    target: AdminUser,
    tone: "amber" | "destructive",
  ) => (
    <div className="p-3.5 rounded-xl border border-border/60 bg-muted/30 dark:bg-muted/15 flex items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={cn(
            "w-9 h-9 rounded-full border flex items-center justify-center font-bold text-xs shrink-0",
            tone === "destructive"
              ? "bg-destructive/10 border-destructive/20 text-destructive"
              : "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
          )}
        >
          {(target.fullName || target.name || target.email || "?")
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm text-foreground truncate">
            {target.fullName || target.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{target.email}</p>
        </div>
      </div>
      <RoleBadge role={target.role} size="sm" />
    </div>
  );

  return (
    <PermissionGate
      requiredPermission="users:manage"
      fallback={
        <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
          <ShieldAlert className="h-8 w-8 text-destructive/70" />
          <p className="font-semibold text-foreground">Access Restricted</p>
          <p className="text-sm">You do not have permission to view or manage user accounts.</p>
        </div>
      }
    >
      <div className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden isolate">
        {/* Ambient background lighting & mesh gradients to accentuate glassmorphism */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none" aria-hidden="true">
          {/* Primary Teal/Emerald ambient glow */}
          <div className="absolute -top-32 -left-32 w-96 sm:w-[540px] h-96 sm:h-[540px] rounded-full bg-primary/10 dark:bg-primary/15 blur-[100px] sm:blur-[130px] transform-gpu" />
          
          {/* Soft Purple/Indigo ambient glow */}
          <div className="absolute top-1/4 -right-28 w-80 sm:w-[500px] h-80 sm:h-[500px] rounded-full bg-purple-500/8 dark:bg-purple-500/12 blur-[100px] sm:blur-[140px] transform-gpu" />
          
          {/* Cyan/Teal lower ambient glow */}
          <div className="absolute -bottom-24 left-1/3 w-72 sm:w-[460px] h-72 sm:h-[460px] rounded-full bg-cyan-500/6 dark:bg-cyan-500/10 blur-[110px] sm:blur-[150px] transform-gpu" />
          
          {/* Subtle radiant gradient overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,hsl(var(--primary)/0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,hsl(var(--primary)/0.12),transparent_70%)]" />
        </div>

        <div
          ref={pageRef}
          className="relative w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-6"
        >
          {/* Top Header Card with Refined Glassmorphic Backdrop */}
          <div className="um-anim relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 sm:p-6 rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-card/50 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 dark:via-white/20 to-transparent pointer-events-none" />
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
                <Users className="h-7 w-7 text-primary flex-shrink-0" />
                <span>System Configuration</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage system administrative roles, account authorizations, and security audit logs.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="plain"
                size="sm"
                onClick={() => {
                  refetchUsers();
                  refetchLogs();
                  haptics.light();
                }}
                disabled={isFetchingUsers || isFetchingLogs}
                className="form-btn-cancel group rounded-xl text-xs gap-1.5 h-9 px-3.5 backdrop-blur-sm touch-manipulation select-none"
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-45 motion-reduce:transition-none motion-reduce:transform-none shrink-0",
                    (isFetchingUsers || isFetchingLogs) && "animate-spin",
                  )}
                />
                <span className="font-medium">Refresh</span>
              </Button>
            </div>
          </div>

          {/* Quick Stats Grid with Glassmorphic Cards */}
          <div className="um-anim grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {statCards.map(({ label, Icon, iconCls, hoverCls, topGlowCls, value, valueCls, sub }) => (
              <div
                key={label}
                className={cn(
                  "relative overflow-hidden p-4 sm:p-5 rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-card/50 backdrop-blur-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-[border-color] duration-150",
                  hoverCls,
                )}
              >
                <div className={cn("absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent pointer-events-none", topGlowCls)} />
                <div className="flex items-center justify-between text-muted-foreground text-xs font-medium">
                  <span>{label}</span>
                  <Icon className={cn("h-4 w-4", iconCls)} />
                </div>
                <div className={cn("text-2xl font-bold mt-2 tabular-nums", valueCls)}>{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5 tabular-nums">{sub}</div>
              </div>
            ))}
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="users" className="um-anim space-y-4">
            <div className="flex items-center justify-between">
              <TabsList className="h-auto max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-card/70 dark:bg-card/50 backdrop-blur-2xl border border-border/70 dark:border-white/10 p-1 rounded-2xl shadow-sm">
                <TabsTrigger
                  value="users"
                  className="min-h-[34px] py-1.5 gap-2 rounded-xl text-xs sm:text-sm font-medium leading-none px-4 transition-[color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-none touch-manipulation select-none"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Users & Roles</span>
                  <span className="text-[11px] leading-none bg-muted/80 text-muted-foreground px-1.5 py-0.5 rounded-full tabular-nums">
                    {users.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="audit"
                  className="min-h-[34px] py-1.5 gap-2 rounded-xl text-xs sm:text-sm font-medium leading-none px-4 transition-[color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-none touch-manipulation select-none"
                >
                  <FileSignature className="w-4 h-4 shrink-0" />
                  <span>Audit Logs</span>
                  <span className="text-[11px] leading-none bg-muted/80 text-muted-foreground px-1.5 py-0.5 rounded-full tabular-nums">
                    {logs.length}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* TAB 1: USERS & ROLES */}
            <TabsContent value="users" className="space-y-4">
              <Card className="relative overflow-hidden rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-card/50 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 dark:via-white/15 to-transparent pointer-events-none" />
                <CardHeader className="pb-3 border-b border-border/40">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg font-bold">User Directory</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">
                        Assign access roles and toggle account authorization status.
                      </CardDescription>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs font-mono font-normal border-border/60 bg-background/50 backdrop-blur-sm tabular-nums">
                        Showing {filteredUsers.length} of {users.length} users
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                {/* User Directory Toolbar */}
                <div className="p-4 sm:p-5 border-b border-border/40 bg-muted/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  {/* Search */}
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      placeholder="Search name or email..."
                      className="h-9 pl-8 pr-8 text-xs rounded-xl bg-background/60 border-border/60 transition-[border-color,box-shadow] duration-150 focus-visible:ring-primary/30"
                    />
                    {userSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setUserSearchQuery("")}
                        className="absolute right-1 top-1 w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.95] motion-reduce:active:scale-100 transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                        aria-label="Clear user search"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Filter Selects & Reset */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <Select value={roleFilter} onValueChange={(val) => { setRoleFilter(val); haptics.light(); }}>
                      <SelectTrigger className="h-9 w-[130px] text-xs rounded-xl bg-background/60 border-border/60 transition-[border-color,background-color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:border-foreground/25 touch-manipulation">
                        <SelectValue placeholder="All Roles" />
                      </SelectTrigger>
                      <SelectContent data-lenis-prevent className="origin-[var(--radix-select-content-transform-origin)] duration-150">
                        <SelectItem value="ALL">All Roles</SelectItem>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="donor">Donor</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); haptics.light(); }}>
                      <SelectTrigger className="h-9 w-[130px] text-xs rounded-xl bg-background/60 border-border/60 transition-[border-color,background-color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:border-foreground/25 touch-manipulation">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent data-lenis-prevent className="origin-[var(--radix-select-content-transform-origin)] duration-150">
                        <SelectItem value="ALL">All Accounts</SelectItem>
                        <SelectItem value="ACTIVE">Active Only</SelectItem>
                        <SelectItem value="DISABLED">Disabled Only</SelectItem>
                        <SelectItem value="DELETED">Deleted Only</SelectItem>
                      </SelectContent>
                    </Select>

                    {isUserFilterActive && (
                      <Button
                        type="button"
                        variant="plain"
                        size="sm"
                        onClick={resetAllUserFilters}
                        className="form-btn-ghost h-9 px-3 text-xs rounded-xl shrink-0 gap-1 touch-manipulation select-none"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Reset</span>
                      </Button>
                    )}
                  </div>
                </div>

              <CardContent className="pt-4">
                {isLoadingUsers ? (
                  <div className="flex flex-col items-center justify-center p-12 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-xs text-muted-foreground">Loading users...</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table View */}
                    <div
                      className="hidden md:block rounded-xl border border-border/50 max-h-[500px] overflow-y-auto overflow-x-auto bg-background/40 backdrop-blur-sm relative"
                      data-lenis-prevent
                    >
                      <table className="w-full caption-bottom text-sm border-collapse">
                        <TableHeader className="sticky top-0 z-20 bg-card">
                          <TableRow className="hover:bg-transparent border-b border-border/70 bg-card">
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">User</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Role</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Status</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Registered</TableHead>
                            {isSuperAdmin && (
                              <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 text-right shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Actions</TableHead>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredUsers.map((user) => {
                            const rowKey = getUserRowKey(user);
                            const rowTransition = recordTransitions[rowKey];
                            const rowLocked = !!rowTransition;
                            const canEdit = canEditUser(user._id) && !user.isDeleted && !rowLocked;
                            const currentUserId = (currentUser as any)?._id || currentUser?.id;
                            const isSelf = user._id === currentUserId;
                            const isLastSuperAdmin = user.role === "super_admin" && stats.superAdmins <= 1;
                            const canDelete = isSuperAdmin && !isSelf && !isLastSuperAdmin;

                            return (
                              <TableRow
                                key={rowKey}
                                data-transition={rowTransition?.phase}
                                className={cn(
                                  "border-b border-border/40 transition-[background-color,opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[background-color,opacity]",
                                  user.isDeleted
                                    ? "opacity-60 bg-muted/20 dark:bg-muted/10 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85"
                                    : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/30",
                                  getRowTransitionClasses(rowTransition),
                                )}
                              >
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center font-semibold text-xs flex-shrink-0 transition-colors duration-150 ${
                                      user.isDeleted
                                        ? "bg-destructive/10 border-destructive/20 text-destructive"
                                        : "bg-primary/10 border-primary/20 text-primary"
                                    }`}>
                                      {(user.fullName || user.name || user.email || "?")
                                        .slice(0, 2)
                                        .toUpperCase()}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                      <span className={`font-semibold text-sm truncate transition-colors duration-150 ${user.isDeleted ? "text-muted-foreground line-through" : "text-foreground"}`}>
                                        {user.fullName || user.name}
                                      </span>
                                      <span className="text-xs text-muted-foreground truncate">
                                        {user.email}
                                      </span>
                                    </div>
                                  </div>
                                </TableCell>

                                <TableCell>
                                  {canEdit ? (
                                    <Select
                                      value={user.role}
                                      disabled={rowLocked}
                                      onValueChange={(val) => handleRoleChange(user._id, val as Role)}
                                    >
                                      <SelectTrigger className="w-[145px] h-8 text-xs rounded-xl bg-background/70 border-border/60 transition-[border-color,background-color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:border-foreground/25 touch-manipulation">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent data-lenis-prevent className="origin-[var(--radix-select-content-transform-origin)] duration-150">
                                        <SelectItem value="super_admin">Super Admin</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="staff">Staff</SelectItem>
                                        <SelectItem value="donor">Donor</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  ) : (
                                    <RoleBadge role={user.role} />
                                  )}
                                </TableCell>

                                <TableCell>
                                  {renderUserStatusControl(user, rowTransition, canEdit, false)}
                                </TableCell>

                                <TableCell className="text-xs text-muted-foreground tabular-nums">
                                  {user.createdAt
                                    ? format(new Date(user.createdAt), "MMM d, yyyy")
                                    : "Unknown"}
                                </TableCell>

                                {isSuperAdmin && (
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      {user.isDeleted ? (
                                        <>
                                          <Button
                                            type="button"
                                            variant="plain"
                                            size="sm"
                                            onClick={() => handleRestore(rowKey)}
                                            disabled={isRestoring || rowLocked}
                                            className="form-btn-secondary h-7 px-2.5 text-xs gap-1 rounded-lg font-medium touch-manipulation"
                                          >
                                            <RotateCcw className="w-3 h-3" />
                                            <span>Restore</span>
                                          </Button>
                                          <Button
                                            type="button"
                                            variant="plain"
                                            size="sm"
                                            disabled={rowLocked}
                                            onClick={() => setPermanentDeleteTargetUser(user)}
                                            className="form-btn-destructive h-7 px-2.5 text-xs gap-1 rounded-lg font-semibold touch-manipulation"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                            <span>Purge</span>
                                          </Button>
                                        </>
                                      ) : (
                                        canDelete && (
                                          <Button
                                            type="button"
                                            variant="plain"
                                            size="icon"
                                            onClick={() => setSoftDeleteTargetUser(user)}
                                            disabled={isSoftDeleting || rowLocked}
                                            aria-label={`Soft-delete ${user.fullName || user.name || user.email}`}
                                            title="Soft-delete user (hides user & financial records)"
                                            className="form-btn-destructive-ghost h-8 w-8 rounded-lg touch-manipulation"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </Button>
                                        )
                                      )}
                                    </div>
                                  </TableCell>
                                )}
                              </TableRow>
                            );
                          })}

                          {filteredUsers.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={isSuperAdmin ? 5 : 4} className="text-center p-8 text-muted-foreground">
                                <AlertCircle className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                                No users match your search query.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </table>
                    </div>

                    {/* Mobile Card-Based List */}
                    <div className="md:hidden space-y-3 max-h-[500px] overflow-y-auto pr-1" data-lenis-prevent>
                      {filteredUsers.map((user) => {
                        const rowKey = getUserRowKey(user);
                        const rowTransition = recordTransitions[rowKey];
                        const rowLocked = !!rowTransition;
                        const canEdit = canEditUser(user._id) && !user.isDeleted && !rowLocked;
                        const currentUserId = (currentUser as any)?._id || currentUser?.id;
                        const isSelf = user._id === currentUserId;
                        const isLastSuperAdmin = user.role === "super_admin" && stats.superAdmins <= 1;
                        const canDelete = isSuperAdmin && !isSelf && !isLastSuperAdmin;

                        return (
                          <div
                            key={rowKey}
                            data-transition={rowTransition?.phase}
                            className={cn(
                              "p-4 rounded-xl border border-border/60 space-y-3 transition-[background-color,border-color,opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[background-color,border-color,opacity]",
                              user.isDeleted ? "opacity-60 bg-muted/20" : "bg-background/50",
                              getRowTransitionClasses(rowTransition),
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors duration-150 ${
                                  user.isDeleted
                                    ? "bg-destructive/10 border-destructive/20 text-destructive"
                                    : "bg-primary/10 border-primary/20 text-primary"
                                }`}>
                                  {(user.fullName || user.name || "?").slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className={`font-semibold text-sm truncate transition-colors duration-150 ${user.isDeleted ? "text-muted-foreground line-through" : "text-foreground"}`}>
                                    {user.fullName || user.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {user.isDeleted && (
                                  <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/25 text-[10px] font-semibold py-0.5">
                                    Deleted
                                  </Badge>
                                )}
                                <RoleBadge role={user.role} size="sm" />
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                              {renderUserStatusControl(user, rowTransition, canEdit, true)}

                              <div className="flex items-center gap-2">
                                {canEdit && (
                                  <Select
                                    value={user.role}
                                    disabled={rowLocked}
                                    onValueChange={(val) => handleRoleChange(user._id, val as Role)}
                                  >
                                    <SelectTrigger className="h-8 w-[115px] text-xs rounded-lg transition-[border-color,background-color] duration-150 touch-manipulation">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent data-lenis-prevent className="origin-[var(--radix-select-content-transform-origin)] duration-150">
                                      <SelectItem value="super_admin">Super Admin</SelectItem>
                                      <SelectItem value="admin">Admin</SelectItem>
                                      <SelectItem value="staff">Staff</SelectItem>
                                      <SelectItem value="donor">Donor</SelectItem>
                                    </SelectContent>
                                  </Select>
                                )}

                                {isSuperAdmin && (
                                  user.isDeleted ? (
                                    <div className="flex items-center gap-1.5">
                                      <Button
                                        type="button"
                                        variant="plain"
                                        size="sm"
                                        onClick={() => handleRestore(rowKey)}
                                        disabled={isRestoring || rowLocked}
                                        className="form-btn-secondary h-8 px-2.5 text-xs rounded-lg gap-1 font-medium touch-manipulation"
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                        <span>Restore</span>
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="plain"
                                        size="sm"
                                        disabled={rowLocked}
                                        onClick={() => setPermanentDeleteTargetUser(user)}
                                        className="form-btn-destructive h-8 px-2.5 text-xs rounded-lg gap-1 font-semibold touch-manipulation"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        <span>Purge</span>
                                      </Button>
                                    </div>
                                  ) : (
                                    canDelete && (
                                      <Button
                                        type="button"
                                        variant="plain"
                                        size="icon"
                                        onClick={() => setSoftDeleteTargetUser(user)}
                                        disabled={isSoftDeleting || rowLocked}
                                        aria-label={`Soft-delete ${user.fullName || user.name || user.email}`}
                                        title="Soft-delete user (hides user & financial records)"
                                        className="form-btn-destructive-ghost h-8 w-8 rounded-lg touch-manipulation"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    )
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {filteredUsers.length === 0 && (
                        <div className="p-8 text-center text-muted-foreground text-xs">
                          No users found.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: AUDIT LOGS */}
          <TabsContent value="audit" className="space-y-4">
            <Card className="relative overflow-hidden rounded-2xl border border-border/70 dark:border-white/10 bg-card/70 dark:bg-card/50 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 dark:via-white/15 to-transparent pointer-events-none" />
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg font-bold">Access & Activity Logs</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Tamper-evident trail of authorization changes, record creations, and system actions.
                    </CardDescription>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-mono font-normal border-border/60 bg-background/50 backdrop-blur-sm tabular-nums">
                      Showing {filteredLogs.length} of {logs.length} events
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              {/* Dedicated Audit Logs Toolbar Strip */}
              <div className="p-4 sm:p-5 border-b border-border/40 bg-muted/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                {/* Left: Time Range Pills (Clean Segmented Control) */}
                <div className="flex items-center gap-2 min-w-0 py-0.5">
                  <span className="text-xs font-medium text-muted-foreground hidden sm:inline-flex items-center gap-1 shrink-0">
                    <History className="w-3.5 h-3.5" />
                    <span>Time:</span>
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-background/60 dark:bg-background/40 rounded-xl border border-border/50 backdrop-blur-md">
                    {[
                      { key: "ALL", label: "All Time" },
                      { key: "TODAY", label: "Today" },
                      { key: "PAST_WEEK", label: "7 Days" },
                      { key: "PAST_MONTH", label: "30 Days" },
                    ].map((item) => {
                      const isActive = logTimeFilter === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setLogTimeFilter(item.key);
                            haptics.light();
                          }}
                          data-active={isActive ? "true" : "false"}
                          aria-pressed={isActive}
                          className={cn(
                            "event-tab-pill px-3 min-h-[34px] py-1.5 text-xs font-medium rounded-lg border border-transparent whitespace-nowrap shrink-0 touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                            isActive
                              ? "bg-card text-foreground shadow-xs font-semibold ring-1 ring-border/60"
                              : "text-muted-foreground",
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Search, Filter Popover & Reset Actions */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  {/* Search Input with Clear Button */}
                  <div className="relative flex-1 sm:w-60 md:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      placeholder="Search action, entity, user..."
                      className="h-9 pl-8 pr-8 text-xs rounded-xl bg-background/60 border-border/60 transition-[border-color,box-shadow] duration-150 focus-visible:ring-primary/30"
                    />
                    {logSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setLogSearchQuery("")}
                        className="absolute right-1 top-1 w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground active:scale-[0.95] motion-reduce:active:scale-100 transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                        aria-label="Clear search"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Popover Filter */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="plain"
                        size="sm"
                        className={cn(
                          "group h-9 px-3 gap-1.5 rounded-xl text-xs shrink-0 touch-manipulation select-none",
                          logActionFilter !== "ALL" || logUserFilter !== "ALL"
                            ? "form-btn-secondary font-medium"
                            : "form-btn-cancel",
                        )}
                      >
                        <Filter className={cn(
                          "w-3.5 h-3.5 shrink-0 transition-colors duration-150",
                          logActionFilter !== "ALL" || logUserFilter !== "ALL"
                            ? "text-primary"
                            : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground",
                        )} />
                        <span className="font-medium">Filter Logs</span>
                        {(logActionFilter !== "ALL" || logUserFilter !== "ALL") && (
                          <Badge variant="secondary" className="ml-0.5 rounded-full px-1.5 py-0 font-semibold text-[10px] bg-primary/20 text-primary border-0 tabular-nums">
                            {(logActionFilter !== "ALL" ? 1 : 0) + (logUserFilter !== "ALL" ? 1 : 0)}
                          </Badge>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-80 p-4 rounded-2xl border border-border/60 bg-popover/95 dark:bg-popover/90 backdrop-blur-2xl shadow-2xl space-y-4 origin-[var(--radix-popover-content-transform-origin)] duration-150"
                      align="end"
                      data-lenis-prevent
                    >
                      <div className="flex items-center justify-between border-b pb-2">
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                          Filter Audit Trail
                        </h4>
                        {(logActionFilter !== "ALL" || logUserFilter !== "ALL") && (
                          <button
                            type="button"
                            onClick={() => {
                              setLogActionFilter("ALL");
                              setLogUserFilter("ALL");
                              haptics.light();
                            }}
                            className="text-[11px] text-primary rounded px-1.5 py-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:underline active:scale-[0.97] motion-reduce:active:scale-100 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none touch-manipulation font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                          >
                            Reset
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Action Type</label>
                        <Select value={logActionFilter} onValueChange={(val) => { setLogActionFilter(val); haptics.light(); }}>
                          <SelectTrigger className="w-full text-xs rounded-xl h-9 transition-[border-color,background-color] duration-150 touch-manipulation">
                            <SelectValue placeholder="Action Type" />
                          </SelectTrigger>
                          <SelectContent data-lenis-prevent className="max-h-60 origin-[var(--radix-select-content-transform-origin)] duration-150">
                            <SelectItem value="ALL">All Actions</SelectItem>
                            <SelectItem value="ROLE_CHANGE">Role Change</SelectItem>
                            <SelectItem value="STATUS_CHANGE">Status Change</SelectItem>
                            <SelectItem value="REVERT_ACTION">Rollback / Reversal</SelectItem>
                            <SelectItem value="CREATE_FAMILY">Create Family</SelectItem>
                            <SelectItem value="UPDATE_FAMILY">Update Family</SelectItem>
                            <SelectItem value="DELETE_FAMILY">Delete Family</SelectItem>
                            <SelectItem value="CREATE_DONATION">Create Donation</SelectItem>
                            <SelectItem value="UPDATE_DONATION">Update Donation</SelectItem>
                            <SelectItem value="DELETE_DONATION">Delete Donation</SelectItem>
                            <SelectItem value="CREATE_DONOR">Create Donor</SelectItem>
                            <SelectItem value="UPDATE_DONOR">Update Donor</SelectItem>
                            <SelectItem value="DELETE_DONOR">Delete Donor</SelectItem>
                            <SelectItem value="CREATE_EVENT">Create Event</SelectItem>
                            <SelectItem value="UPDATE_EVENT">Update Event</SelectItem>
                            <SelectItem value="DELETE_EVENT">Delete Event</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Performed By</label>
                        <Select value={logUserFilter} onValueChange={(val) => { setLogUserFilter(val); haptics.light(); }}>
                          <SelectTrigger className="w-full text-xs rounded-xl h-9 transition-[border-color,background-color] duration-150 touch-manipulation">
                            <SelectValue placeholder="Performed By" />
                          </SelectTrigger>
                          <SelectContent data-lenis-prevent className="max-h-60 origin-[var(--radix-select-content-transform-origin)] duration-150">
                            <SelectItem value="ALL">All Users</SelectItem>
                            {uniquePerformers.map((performer) => (
                              <SelectItem key={performer._id} value={performer._id}>
                                {performer.name || performer.fullName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Reset all button if any filter is applied */}
                  {isLogFilterActive && (
                    <Button
                      type="button"
                      variant="plain"
                      size="sm"
                      onClick={resetAllLogFilters}
                      className="form-btn-ghost h-9 px-3 text-xs rounded-xl shrink-0 gap-1 touch-manipulation select-none"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Reset</span>
                    </Button>
                  )}
                </div>
              </div>

              <CardContent className="pt-4">
                {isLoadingLogs ? (
                  <div className="flex flex-col items-center justify-center p-12 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-xs text-muted-foreground">Loading audit history...</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table View */}
                    <div
                      className="hidden md:block rounded-xl border border-border/50 max-h-[500px] overflow-y-auto overflow-x-auto bg-background/50 dark:bg-background/30 backdrop-blur-md relative"
                      data-lenis-prevent
                    >
                      <table className="w-full caption-bottom text-sm border-collapse">
                        <TableHeader className="sticky top-0 z-20 bg-card">
                          <TableRow className="hover:bg-transparent border-b border-border/70 bg-card">
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Timestamp</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Action</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Target Entity</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Performed By</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Changes</TableHead>
                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-card border-b border-border/70 text-right shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.25)]">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredLogs.map((log) => (
                            <TableRow
                              key={log._id}
                              className={cn(
                                "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/30 border-b border-border/40 transition-[background-color,opacity] duration-150 text-xs",
                                log.isReversed && "bg-muted/15 opacity-80",
                              )}
                            >
                              <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground tabular-nums">
                                {log.createdAt
                                  ? format(new Date(log.createdAt), "MMM d, yyyy HH:mm")
                                  : "Unknown"}
                              </TableCell>

                              <TableCell>
                                <span
                                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold border ${getActionBadgeClass(
                                    log.action
                                  )}`}
                                >
                                  {log.action}
                                </span>
                              </TableCell>

                              <TableCell>
                                {renderTargetEntity(log)}
                              </TableCell>

                              <TableCell>
                                <span className="font-medium text-foreground">
                                  {(log.performedBy as any)?.name || (log.performedBy as any)?.email || "System"}
                                </span>
                              </TableCell>

                              <TableCell>
                                {renderChanges(log)}
                              </TableCell>

                              <TableCell className="text-right whitespace-nowrap">
                                {log.isReversed ? (
                                  <div className="inline-flex flex-col items-end gap-0.5">
                                    <Badge
                                      variant="outline"
                                      className="bg-muted/80 text-muted-foreground border-border/70 text-[10px] font-medium gap-1 py-0.5"
                                    >
                                      <RotateCcw className="w-3 h-3 text-muted-foreground" />
                                      <span>Reversed</span>
                                    </Badge>
                                    {log.reversedBy && (
                                      <span
                                        className="text-[10px] text-muted-foreground/80 font-mono"
                                        title={log.reversalReason || undefined}
                                      >
                                        by {typeof log.reversedBy === "object" ? (log.reversedBy as any).name || (log.reversedBy as any).email : "Admin"}
                                      </span>
                                    )}
                                  </div>
                                ) : log.action === "REVERT_ACTION" ? (
                                  <Badge
                                    variant="outline"
                                    className="bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/25 text-[10px] py-0.5 font-normal"
                                  >
                                    Rollback Log
                                  </Badge>
                                ) : canRevertLog(log) ? (
                                  <Button
                                    type="button"
                                    variant="plain"
                                    size="sm"
                                    onClick={() => {
                                      setRevertTargetLog(log);
                                      setReversalReason("");
                                      haptics.light();
                                    }}
                                    className="form-btn-cancel h-7 px-2.5 text-xs rounded-lg gap-1.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-amber-500/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-500/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-amber-600 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:text-amber-400 touch-manipulation"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Revert</span>
                                  </Button>
                                ) : (
                                  <span className="text-[11px] text-muted-foreground/50 italic select-none">
                                    {log.isReversible === false ? "Irreversible" : "Protected"}
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}

                          {filteredLogs.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={6}
                                className="text-center p-12 text-muted-foreground"
                              >
                                <AlertCircle className="w-6 h-6 mx-auto mb-2 text-muted-foreground opacity-60" />
                                <p className="font-medium text-foreground text-sm">No audit logs found</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Try resetting filters or searching with a different term.
                                </p>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </table>
                    </div>

                    {/* Mobile Card-Based Audit Trail */}
                    <div className="md:hidden space-y-3 max-h-[520px] overflow-y-auto pr-1" data-lenis-prevent>
                      {filteredLogs.map((log) => {
                        const performerName =
                          (log.performedBy as any)?.name || (log.performedBy as any)?.email || "System";

                        return (
                          <div
                            key={log._id}
                            className={cn(
                              "p-4 rounded-xl border border-border/60 space-y-3 transition-[background-color,border-color,opacity] duration-150",
                              log.isReversed ? "bg-muted/15 opacity-80" : "bg-background/60 dark:bg-background/40",
                            )}
                          >
                            {/* Card Top: Action Badge & Timestamp */}
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${getActionBadgeClass(log.action)}`}
                              >
                                {log.action}
                              </span>
                              <span className="text-[11px] font-mono text-muted-foreground whitespace-nowrap tabular-nums">
                                {log.createdAt ? format(new Date(log.createdAt), "MMM d, yyyy HH:mm") : "Unknown"}
                              </span>
                            </div>

                            {/* Card Body: Target Entity & Performed By */}
                            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border/30">
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider block mb-1">
                                  Target Entity
                                </span>
                                {renderTargetEntity(log)}
                              </div>
                              <div className="min-w-0 text-right">
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider block mb-1">
                                  Performed By
                                </span>
                                <span className="font-semibold text-foreground text-xs block truncate" title={performerName}>
                                  {performerName}
                                </span>
                              </div>
                            </div>

                            {/* Changes Diff Strip */}
                            <div className="rounded-lg bg-muted/30 p-2.5 space-y-1">
                              <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider block">
                                Changes Diff
                              </span>
                              <div className="text-xs">
                                {renderChanges(log)}
                              </div>
                            </div>

                            {/* Card Footer: Reversal Status or Revert Button */}
                            <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                              {log.isReversed ? (
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className="bg-muted/80 text-muted-foreground border-border/70 text-[10px] font-medium gap-1 py-0.5"
                                  >
                                    <RotateCcw className="w-3 h-3 text-muted-foreground" />
                                    <span>Reversed</span>
                                  </Badge>
                                  {log.reversedBy && (
                                    <span
                                      className="text-[10px] text-muted-foreground/80 font-mono truncate max-w-[150px]"
                                      title={log.reversalReason || undefined}
                                    >
                                      by {typeof log.reversedBy === "object" ? (log.reversedBy as any).name || (log.reversedBy as any).email : "Admin"}
                                    </span>
                                  )}
                                </div>
                              ) : log.action === "REVERT_ACTION" ? (
                                <Badge
                                  variant="outline"
                                  className="bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/25 text-[10px] py-0.5 font-normal"
                                >
                                  Rollback Log
                                </Badge>
                              ) : canRevertLog(log) ? (
                                <Button
                                  type="button"
                                  variant="plain"
                                  size="sm"
                                  onClick={() => {
                                    setRevertTargetLog(log);
                                    setReversalReason("");
                                    haptics.light();
                                  }}
                                  className="form-btn-cancel w-full h-9 sm:h-8 text-xs rounded-lg gap-1.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-amber-500/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-500/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-amber-600 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:text-amber-400 font-medium touch-manipulation"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Revert Action</span>
                                </Button>
                              ) : (
                                <span className="text-[11px] text-muted-foreground/50 italic select-none">
                                  {log.isReversible === false ? "Irreversible record" : "Protected audit state"}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {filteredLogs.length === 0 && (
                        <div className="p-8 text-center rounded-xl border border-dashed border-border/60 bg-muted/5">
                          <AlertCircle className="w-6 h-6 mx-auto mb-2 text-muted-foreground opacity-60" />
                          <p className="font-medium text-foreground text-sm">No audit logs found</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Try resetting filters or searching with a different term.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Reversal Confirmation Dialog */}
        <Dialog
          open={!!revertTargetLog}
          onOpenChange={(open) => !open && !isReverting && setRevertTargetLog(null)}
        >
          <DialogContent
            data-lenis-prevent
            style={{ transformOrigin: "center" }}
            className="w-[calc(100%-2rem)] max-w-md sm:w-full p-5 sm:p-6 rounded-2xl border border-border/70 bg-card/95 dark:bg-card/90 backdrop-blur-2xl shadow-2xl duration-200"
          >
            <DialogHeader className="pb-3 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-bold text-foreground">Reverse Audit Action</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Roll back this action to restore the previous state.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {revertTargetLog && (
              <div className="space-y-4 pt-3 pb-1">
                <div className="p-4 rounded-xl border border-border/60 bg-muted/30 dark:bg-muted/15 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Action:</span>
                    <Badge variant="outline" className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getActionBadgeClass(revertTargetLog.action)}`}>
                      {revertTargetLog.action}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Target:</span>
                    <span className="font-semibold text-foreground truncate max-w-[200px]" title={revertTargetLog.entityName || (revertTargetLog.targetUserId as any)?.name}>
                      {revertTargetLog.entityName || (revertTargetLog.targetUserId as any)?.name || revertTargetLog.entityType || "Record"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Performed by:</span>
                    <span className="text-foreground font-medium">
                      {(revertTargetLog.performedBy as any)?.name || (revertTargetLog.performedBy as any)?.email || "System"}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-border/40 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2 text-foreground/90 font-medium">
                      <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{getReversalDescription(revertTargetLog)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground/90 block">
                    Reason for Reversal <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <Input
                    placeholder="e.g. Accidental input / unauthorized change"
                    value={reversalReason}
                    onChange={(e) => setReversalReason(e.target.value)}
                    className="h-10 text-xs rounded-xl bg-background/60 border-border/60 px-3.5 focus-visible:ring-primary/30"
                    disabled={isReverting}
                  />
                </div>
              </div>
            )}

            <DialogFooter className="mt-5 pt-3 border-t border-border/40 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-2">
              <Button
                type="button"
                variant="plain"
                onClick={() => setRevertTargetLog(null)}
                disabled={isReverting}
                className="form-btn-cancel w-full sm:w-auto rounded-xl text-xs h-10 px-4 font-medium touch-manipulation"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="plain"
                onClick={handleConfirmRevert}
                disabled={isReverting}
                className="w-full sm:w-auto rounded-xl text-xs h-10 px-5 gap-2 bg-amber-600 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-700 active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-none text-white border-0 shadow-sm transition-[background-color,box-shadow,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] font-semibold touch-manipulation disabled:opacity-50"
              >
                {isReverting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Reversing...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Confirm & Revert</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Disable User Confirmation Dialog */}
        <Dialog
          open={!!disableTargetUser}
          onOpenChange={(open) => !open && !isUpdatingStatus && setDisableTargetUser(null)}
        >
          <DialogContent
            data-lenis-prevent
            style={{ transformOrigin: "center" }}
            className="w-[calc(100%-2rem)] max-w-md sm:w-full p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] rounded-2xl border border-border/70 bg-card/95 dark:bg-card/90 backdrop-blur-2xl shadow-2xl duration-200"
          >
            <DialogHeader className="pb-3 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <UserX className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-bold text-foreground">Disable User Account</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Confirm revoking active login and dashboard access.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {disableTargetUser && (
              <div className="space-y-3 pt-3 pb-1">
                {renderUserConfirmSummary(disableTargetUser, "amber")}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Disabling this user immediately prevents them from signing in or performing actions until re-enabled. Financial records and audit logs remain intact.
                </p>
              </div>
            )}

            <DialogFooter className="mt-5 pt-3 border-t border-border/40 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-2">
              <Button
                type="button"
                variant="plain"
                onClick={() => setDisableTargetUser(null)}
                disabled={isUpdatingStatus}
                className="form-btn-cancel w-full sm:w-auto rounded-xl text-xs h-10 px-4 font-medium touch-manipulation select-none"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="plain"
                onClick={() => disableTargetUser && performStatusChange(disableTargetUser, false)}
                disabled={isUpdatingStatus}
                className="w-full sm:w-auto rounded-xl text-xs h-10 px-5 gap-2 bg-amber-600 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-amber-700 active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:transition-none text-white border-0 shadow-sm transition-[background-color,box-shadow,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] font-semibold touch-manipulation select-none disabled:opacity-50"
              >
                {isUpdatingStatus ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "0.65s" }} />
                    <span>Disabling...</span>
                  </>
                ) : (
                  <>
                    <UserX className="w-3.5 h-3.5" />
                    <span>Disable User</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Soft-Delete User Confirmation Dialog */}
        <Dialog
          open={!!softDeleteTargetUser}
          onOpenChange={(open) => !open && !isSoftDeleting && setSoftDeleteTargetUser(null)}
        >
          <DialogContent
            data-lenis-prevent
            style={{ transformOrigin: "center" }}
            className="w-[calc(100%-2rem)] max-w-md sm:w-full p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] rounded-2xl border border-destructive/30 bg-card/95 dark:bg-card/90 backdrop-blur-2xl shadow-2xl duration-200"
          >
            <DialogHeader className="pb-3 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/15 border border-destructive/25 flex items-center justify-center text-destructive shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-bold text-foreground">Soft-Delete User</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Hide this account and associated donor activity from active views.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {softDeleteTargetUser && (
              <div className="space-y-3 pt-3 pb-1">
                {renderUserConfirmSummary(softDeleteTargetUser, "destructive")}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Soft-deleting archives the account and hides linked donor and donation records. A Super Admin can still restore this user from the Deleted filter or Audit Logs.
                </p>
              </div>
            )}

            <DialogFooter className="mt-5 pt-3 border-t border-border/40 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-2">
              <Button
                type="button"
                variant="plain"
                onClick={() => setSoftDeleteTargetUser(null)}
                disabled={isSoftDeleting}
                className="form-btn-cancel w-full sm:w-auto rounded-xl text-xs h-10 px-4 font-medium touch-manipulation select-none"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="plain"
                onClick={handleConfirmSoftDelete}
                disabled={isSoftDeleting}
                className="form-btn-destructive w-full sm:w-auto rounded-xl text-xs h-10 px-5 gap-2 font-semibold touch-manipulation select-none"
              >
                {isSoftDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "0.65s" }} />
                    <span>Soft-Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Soft-Delete User</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Emil Kowalski Hold-to-Delete Confirmation Modal */}
        <HoldToDeleteModal
          isOpen={!!permanentDeleteTargetUser}
          onClose={() => !isPermanentDeleting && setPermanentDeleteTargetUser(null)}
          onConfirm={handleConfirmPermanentDelete}
          user={permanentDeleteTargetUser}
          isDeleting={isPermanentDeleting}
        />
      </div>
    </div>
  </PermissionGate>
  );
};

export default UserManagement;
