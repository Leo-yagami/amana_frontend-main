import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import {
  User,
  Shield,
  Bell,
  KeyRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Camera,
  AlertCircle,
  Loader2,
  Save,
  Check,
  Users,
  Info,
  LogOut,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import type { Role } from "@/types/api";
import { playSignOut } from "@/lib/authTransition";
import { playFadeTransition } from "@/components/ViewTransition";
import {
  shouldPlayNoveltyOnLogout,
  markLogoutTransitionSeen,
} from "@/lib/noveltyTransitions";
import {
  SignOutDialog,
  pauseForSignOutFeedback,
} from "@/components/dashboard/SignOutDialog";

type SettingsTab = "profile" | "security" | "permissions" | "notifications";

const PROFILE_CACHE_KEY = "amana_profile_cache_v1";

const readProfileCache = (): { data: any; timestamp: number } | null => {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeProfileCache = (data: any) => {
  try {
    localStorage.setItem(
      PROFILE_CACHE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {}
};

const Settings1: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, updateUser, hasPermission, logout } = useAuth();
  const queryClient = useQueryClient();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDirtyRef = useRef(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  const cachedProfileWrapper = useMemo(readProfileCache, []);

  // Profile data query with 5-minute cache and localStorage persistence across Ctrl+R
  const {
    data: fetchedProfile,
    isLoading: profileQueryLoading,
  } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      writeProfileCache(response.data);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    initialData: cachedProfileWrapper?.data || (user
      ? {
          fullName: user.fullName || (user as any).name || "",
          email: user.email || "",
          phoneNumber: (user as any).phoneNumber || "",
          role: (user.role || "staff") as Role,
          authType: (user as any).authType || "local",
          avatar: user.avatar || "",
        }
      : undefined),
    initialDataUpdatedAt: cachedProfileWrapper?.timestamp,
  });

  // Profile loading state: only true if query is loading AND there is no initial user data or cached profile
  const profileLoading = profileQueryLoading && !user && !fetchedProfile && !cachedProfileWrapper?.data;
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Logout modal state & animation
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutModalMode, setLogoutModalMode] = useState<"signout" | "revoke">("signout");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Profile data (initialized synchronously from user/cache to prevent empty-state flashes on reload)
  const initialProfile = cachedProfileWrapper?.data;
  const [profileData, setProfileData] = useState(() => ({
    fullName: initialProfile?.fullName || initialProfile?.name || user?.fullName || (user as any)?.name || "",
    email: initialProfile?.email || user?.email || "",
    phone: initialProfile?.phoneNumber || (user as any)?.phoneNumber || "",
    role: (initialProfile?.role || user?.role || "staff") as Role,
    authType: (initialProfile?.authType || (user as any)?.authType || "local") as string,
    avatar: initialProfile?.avatar || user?.avatar || "",
  }));

  const [profileErrors, setProfileErrors] = useState({
    email: "",
    phone: "",
  });

  // Password data & visibility toggles
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Notifications preferences (strictly for admins)
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    donationAlerts: true,
    familyUpdates: true,
    eventReminders: true,
    weeklyReports: false,
    auditAlerts: true,
    systemUpdates: true,
  });

  const isSuperOrAdmin = useMemo(() => {
    return ["super_admin", "admin"].includes(profileData.role);
  }, [profileData.role]);

  // Guard: Donors cannot view permissions tab
  useEffect(() => {
    if (profileData.role === "donor" && activeTab === "permissions") {
      setActiveTab("profile");
    }
  }, [profileData.role, activeTab]);

  // Synchronize profileData when query returns fresh data and form isn't dirty
  useEffect(() => {
    if (fetchedProfile && !isDirtyRef.current) {
      setProfileData({
        fullName: fetchedProfile.fullName || fetchedProfile.name || user?.fullName || "",
        email: fetchedProfile.email || user?.email || "",
        phone: fetchedProfile.phoneNumber || (user as any)?.phoneNumber || "",
        role: (fetchedProfile.role || user?.role || "staff") as Role,
        authType: fetchedProfile.authType || (user as any)?.authType || "local",
        avatar: fetchedProfile.avatar || user?.avatar || "",
      });
    }
  }, [fetchedProfile, user]);

  // Avatar upload
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error(t("dashboard.settingsScreen.photoHint") || "Avatar size must be under 2MB");
      return;
    }

    try {
      setSavingProfile(true);
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await api.post("/upload/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const baseUrl = import.meta.env.VITE_API_URL || "";
      const avatarUrl = response.data.url.startsWith("http")
        ? response.data.url
        : `${baseUrl}${response.data.url}`;

      setProfileData((prev) => ({ ...prev, avatar: avatarUrl }));
      updateUser({ avatar: avatarUrl });
      writeProfileCache({
        ...(cachedProfileWrapper?.data || {}),
        avatar: avatarUrl,
      });
      queryClient.setQueryData(["auth", "me"], (old: any) => ({
        ...old,
        avatar: avatarUrl,
      }));
      toast.success("Profile photo updated successfully");
    } catch (error: any) {
      console.error("Avatar upload failed:", error);
      toast.error(error?.response?.data?.error || "Failed to upload avatar");
    } finally {
      setSavingProfile(false);
    }
  };

  // Profile update
  const handleProfileUpdate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setProfileErrors({ email: "", phone: "" });

    try {
      setSavingProfile(true);
      const response = await api.put("/auth/me", {
        name: profileData.fullName,
        email: profileData.email,
        phoneNumber: profileData.phone,
        avatar: profileData.avatar,
      });

      const updatedUser = {
        fullName: response.data.fullName || profileData.fullName,
        email: response.data.email || profileData.email,
        phoneNumber: response.data.phoneNumber || profileData.phone,
        avatar: response.data.avatar || profileData.avatar,
      };

      updateUser(updatedUser);
      writeProfileCache({
        ...(cachedProfileWrapper?.data || {}),
        ...response.data,
        ...updatedUser,
      });
      queryClient.setQueryData(["auth", "me"], (old: any) => ({
        ...old,
        ...response.data,
        ...updatedUser,
      }));
      isDirtyRef.current = false;

      toast.success(t("dashboard.settingsScreen.toastProfileOk") || "Profile updated successfully");
    } catch (error: any) {
      const serverMsg = error?.response?.data?.message || "";
      const newErrors = { email: "", phone: "" };
      if (serverMsg.toLowerCase().includes("email")) {
        newErrors.email = serverMsg;
      }
      if (serverMsg.toLowerCase().includes("phone")) {
        newErrors.phone = serverMsg;
      }
      setProfileErrors(newErrors);
      if (!newErrors.email && !newErrors.phone) {
        toast.error(serverMsg || t("dashboard.settingsScreen.toastProfileErr") || "Failed to update profile");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    const pwd = passwordData.newPassword;
    if (!pwd) return { score: 0, text: "Not entered", color: "bg-muted" };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 20, text: "Weak", color: "bg-destructive" };
    if (score <= 3) return { score: 60, text: "Medium", color: "bg-amber-500" };
    return { score: 100, text: "Strong", color: "bg-emerald-500" };
  }, [passwordData.newPassword]);

  // Handle password update
  const handlePasswordChange = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error(t("dashboard.settingsScreen.toastPwdMismatch") || "Passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error(t("dashboard.settingsScreen.toastPwdShort") || "Password must be at least 6 characters long");
      return;
    }

    try {
      setSavingPassword(true);
      await api.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      toast.success(t("dashboard.settingsScreen.toastPwdOk") || "Password changed successfully");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          t("dashboard.settingsScreen.toastPwdErr") ||
          "Failed to change password"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await pauseForSignOutFeedback();
      setShowLogoutModal(false);
      await new Promise((resolve) => window.setTimeout(resolve, 140));

      const leave = async () => {
        localStorage.removeItem(PROFILE_CACHE_KEY);
        queryClient.removeQueries({ queryKey: ["auth", "me"] });
        await logout();
        navigate("/login", { replace: true });
      };

      if (shouldPlayNoveltyOnLogout()) {
        markLogoutTransitionSeen();
        await playSignOut(leave);
      } else {
        await playFadeTransition(leave);
      }
    } catch {
      setIsLoggingOut(false);
    }
  };

  const isGoogleUser = profileData.authType === "google";
  const userInitials = profileData.fullName
    ? profileData.fullName
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "AM";

  const navigationTabs = useMemo(() => {
    const baseTabs = [
      { id: "profile" as SettingsTab, label: t("dashboard.settingsScreen.tabProfile") || "Profile & Info", icon: User },
      { id: "security" as SettingsTab, label: t("dashboard.settingsScreen.tabSecurity") || "Security & Auth", icon: KeyRound },
    ];

    // Hide Roles & Permissions from Donors to avoid exposing system functionalities
    if (profileData.role !== "donor") {
      baseTabs.push({
        id: "permissions" as SettingsTab,
        label: "Roles & Permissions",
        icon: Shield,
      });
    }

    if (isSuperOrAdmin) {
      baseTabs.push({
        id: "notifications" as SettingsTab,
        label: "Notification Settings",
        icon: Bell,
      });
    }

    return baseTabs;
  }, [profileData.role, isSuperOrAdmin, t]);

  return (
    <div className="flex-1 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 lg:pt-10 pb-8 sm:pb-12 space-y-6">
      {/* ── Top Hero Banner / Account Identity ── */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-xl p-6 sm:p-8 shadow-sm overflow-hidden">
        {/* Subtle accent glows */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-32 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Avatar & User Details */}
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="relative group cursor-pointer" onClick={!isGoogleUser ? handleAvatarClick : undefined}>
              <Avatar className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-primary/20 shadow-md transition-all duration-300 group-hover:border-primary/50 group-hover:shadow-glow">
                <AvatarImage src={profileData.avatar || undefined} alt={profileData.fullName} className="object-cover" />
                <AvatarFallback className="rounded-2xl text-xl sm:text-2xl font-bold bg-primary/15 text-primary">
                  {userInitials}
                </AvatarFallback>
              </Avatar>

              {!isGoogleUser && (
                <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                  <Camera className="w-6 h-6 text-white drop-shadow" />
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                className="hidden"
                accept="image/*"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  {profileData.fullName || "User Profile"}
                </h1>
                <RoleBadge role={profileData.role} size="md" />
                {isGoogleUser && (
                  <Badge variant="outline" className="text-[10px] font-mono border-blue-500/30 text-blue-500 bg-blue-500/10">
                    Google OAuth
                  </Badge>
                )}
              </div>

              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-muted-foreground/70" />
                {profileData.email}
              </p>

              <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground/80">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Account Active
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline font-mono">
                  ID: {user?.id ? `${user.id.slice(0, 8)}...` : "System User"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            {hasPermission("users:manage") && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="group rounded-xl border-border/60 hover:border-primary gap-2 transition-all shadow-2xs active:scale-[0.97]"
              >
                <Link to="/dashboard/users">
                  <Users className="w-4 h-4 text-primary group-hover:text-primary-foreground transition-colors shrink-0" />
                  <span className="group-hover:text-primary-foreground transition-colors">Manage System Users</span>
                </Link>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLogoutModalMode("signout");
                setShowLogoutModal(true);
              }}
              className="rounded-xl text-muted-foreground hover:text-destructive gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </div>

      {/* ── Segmented Navigation Controls ── */}
      <div className="flex items-center gap-1.5 p-1.5 bg-muted/40 backdrop-blur-md rounded-2xl border border-border/40 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {navigationTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl whitespace-nowrap transition-all duration-300 ${
                isActive
                  ? "bg-background text-foreground shadow-sm ring-1 ring-border/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Tab 1: Profile & Identity ── */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2.5">
                  <User className="w-5 h-5 text-primary shrink-0" />
                  <span>{t("dashboard.settingsScreen.profileCardTitle") || "Profile Information"}</span>
                </CardTitle>
                <CardDescription>
                  {t("dashboard.settingsScreen.profileCardDesc") || "Update your identity details, phone number and email address"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profileLoading ? (
                  <div className="flex items-center justify-center p-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <form onSubmit={handleProfileUpdate} className="space-y-5">
                    {/* Full Name */}
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("auth.fullName") || "Full Name"}
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="fullName"
                          value={profileData.fullName}
                          onChange={(e) => {
                            isDirtyRef.current = true;
                            setProfileData({ ...profileData, fullName: e.target.value });
                          }}
                          disabled={isGoogleUser || savingProfile}
                          className="pl-10 rounded-xl"
                          placeholder="Your official full name"
                        />
                      </div>
                      {isGoogleUser && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-blue-500" />
                          Full name is synchronized from your Google profile
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("auth.email") || "Email Address"}
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) => {
                            isDirtyRef.current = true;
                            setProfileData({ ...profileData, email: e.target.value });
                            if (profileErrors.email) setProfileErrors({ ...profileErrors, email: "" });
                          }}
                          disabled={isGoogleUser || savingProfile}
                          className={`pl-10 rounded-xl ${profileErrors.email ? "border-destructive ring-1 ring-destructive" : ""}`}
                          placeholder="name@charity.org"
                        />
                      </div>
                      {profileErrors.email && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {profileErrors.email}
                        </p>
                      )}
                      {isGoogleUser && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 text-blue-500" />
                          Email address is managed by your Google Workspace
                        </p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("common.phone") || "Phone Number"}
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="phone"
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => {
                            isDirtyRef.current = true;
                            setProfileData({ ...profileData, phone: e.target.value });
                            if (profileErrors.phone) setProfileErrors({ ...profileErrors, phone: "" });
                          }}
                          disabled={savingProfile}
                          placeholder={t("dashboard.settingsScreen.phonePh") || "+251 9xx xxx xxx"}
                          className={`pl-10 rounded-xl ${profileErrors.phone ? "border-destructive ring-1 ring-destructive" : ""}`}
                        />
                      </div>
                      {profileErrors.phone && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {profileErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end pt-3">
                      <Button type="submit" disabled={savingProfile} className="rounded-xl gap-2 shadow-sm min-w-32">
                        {savingProfile ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t("common.saving") || "Saving..."}</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>{t("dashboard.settingsScreen.saveChanges") || "Save Changes"}</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Side card: Role & Identity summary */}
          <div className="space-y-6">
            <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-primary shrink-0" />
                  <span>Role & Access Level</span>
                </CardTitle>
                <CardDescription>System access permissions associated with your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl border border-border/40 bg-muted/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground uppercase">Current Role</span>
                    <RoleBadge role={profileData.role} size="md" />
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">
                    {profileData.role === "super_admin"
                      ? "Full unrestricted administrative access across users, logs, financial data, and configurations."
                      : profileData.role === "admin"
                      ? "Administrative control over families, donations, donors, reports, and staff account provisioning."
                      : profileData.role === "staff"
                      ? "Standard staff privileges. Can create records and strictly modify records authored by themselves."
                      : "Donor access. Dashboard limited to your personal contributions and public events."}
                  </p>
                </div>

                {profileData.role !== "donor" && (
                  <>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-muted-foreground uppercase">Assigned Permissions</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(user?.permissions || []).slice(0, 6).map((perm) => (
                          <Badge key={perm} variant="secondary" className="text-[10px] font-mono rounded-lg">
                            {perm}
                          </Badge>
                        ))}
                        {(user?.permissions || []).length > 6 && (
                          <Badge variant="outline" className="text-[10px] font-mono rounded-lg">
                            +{(user?.permissions || []).length - 6} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs rounded-xl"
                      onClick={() => setActiveTab("permissions")}
                    >
                      View Full Permissions Matrix
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-primary shrink-0" />
                  <span>Sign-In Method</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl border border-border/40 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {isGoogleUser ? "G" : "P"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{isGoogleUser ? "Google Single Sign-On" : "Standard Email & Password"}</p>
                      <p className="text-xs text-muted-foreground">{isGoogleUser ? "OAuth 2.0 Provider" : "Encrypted bcrypt credential"}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">Active</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ── Tab 2: Security & Password ── */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {isGoogleUser ? (
              <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2.5">
                    <Shield className="w-5 h-5 text-blue-500 shrink-0" />
                    <span>Google OAuth Security</span>
                  </CardTitle>
                  <CardDescription>Your authentication is handled securely by Google</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-5 border border-blue-500/20 rounded-2xl bg-blue-500/5 flex items-start gap-3.5">
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-foreground">Managed Authentication</p>
                      <p className="text-muted-foreground leading-relaxed text-xs">
                        Because you signed in using Google OAuth, your password, two-factor authentication,
                        and account verification are managed directly inside your Google Account settings.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2.5">
                    <KeyRound className="w-5 h-5 text-primary shrink-0" />
                    <span>{t("dashboard.settingsScreen.securityTitle") || "Change Password"}</span>
                  </CardTitle>
                  <CardDescription>
                    {t("dashboard.settingsScreen.securityDesc") || "Keep your account safe with a strong, distinct password"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    {/* Current Password */}
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("dashboard.settingsScreen.currentPassword") || "Current Password"}
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="currentPassword"
                          type={showCurrentPassword ? "text" : "password"}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          className="pl-10 pr-10 rounded-xl"
                          placeholder="••••••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-3.5 top-3 text-muted-foreground hover:text-foreground"
                        >
                          {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("dashboard.settingsScreen.newPassword") || "New Password"}
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          className="pl-10 pr-10 rounded-xl"
                          placeholder="At least 6 characters"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3.5 top-3 text-muted-foreground hover:text-foreground"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Password strength meter */}
                      {passwordData.newPassword && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Strength:</span>
                            <span className="font-semibold">{passwordStrength.text}</span>
                          </div>
                          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                              style={{ width: `${passwordStrength.score}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("dashboard.settingsScreen.confirmNewPassword") || "Confirm New Password"}
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          className="pl-10 pr-10 rounded-xl"
                          placeholder="Re-type new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-3 text-muted-foreground hover:text-foreground"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-3">
                      <Button type="submit" disabled={savingPassword} className="rounded-xl gap-2 shadow-sm min-w-36">
                        {savingPassword ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Updating...</span>
                          </>
                        ) : (
                          <>
                            <Shield className="w-4 h-4" />
                            <span>Update Password</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Session Security Overview */}
            <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2.5">
                  <Shield className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span>Active Device & Session</span>
                </CardTitle>
                <CardDescription>Details regarding the current browser session</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border/40 bg-muted/20">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold flex items-center gap-2">
                      Current Browser Session
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      User-Agent: {navigator.userAgent.slice(0, 48)}...
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    Online
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Side card: Actions & Danger Zone */}
          <div className="space-y-6">
            <Card className="rounded-2xl border-destructive/30 shadow-sm bg-destructive/5 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-base text-destructive flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Danger Zone</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Account session and authentication termination
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Terminating all active browser tokens will invalidate current authentication credentials and require signing in again.
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full rounded-xl text-xs gap-1.5"
                  onClick={() => {
                    setLogoutModalMode("revoke");
                    setShowLogoutModal(true);
                  }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Revoke & Sign Out Everywhere</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ── Tab 3: Roles & Permissions Matrix (Hidden from Donors) ── */}
      {activeTab === "permissions" && profileData.role !== "donor" && (
        <div className="space-y-6">
          <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="space-y-1 min-w-0">
                <CardTitle className="text-base sm:text-lg font-bold flex items-start gap-3 leading-snug">
                  <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="min-w-0">Role-Based Access Control (RBAC) Architecture</span>
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Comprehensive matrix detailing privileges across each role tier
                </CardDescription>
              </div>

              {hasPermission("users:manage") && (
                <Button asChild size="sm" className="rounded-xl gap-2 shrink-0 self-start sm:self-auto active:scale-[0.97] transition-all">
                  <Link to="/dashboard/users">
                    <Users className="w-4 h-4" />
                    <span>Manage Roles</span>
                  </Link>
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Role Tier Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    role: "super_admin" as Role,
                    title: "Super Admin",
                    desc: "Supreme access. Governs administrative roles, system configuration, destructive deletes, and audit logs.",
                    isCurrent: profileData.role === "super_admin",
                  },
                  {
                    role: "admin" as Role,
                    title: "Admin",
                    desc: "Executive management of families, donors, donations, reports, and staff account provisioning.",
                    isCurrent: profileData.role === "admin",
                  },
                  {
                    role: "staff" as Role,
                    title: "Staff",
                    desc: "Day-to-day operations. Can create records and strictly modify records authored by themselves.",
                    isCurrent: profileData.role === "staff",
                  },
                  {
                    role: "donor" as Role,
                    title: "Donor",
                    desc: "Public and self-service access. Tracks personal donations, receipts, and public community events.",
                    isCurrent: profileData.role === "donor",
                  },
                ].map((tier) => (
                  <div
                    key={tier.role}
                    className={`p-4 rounded-xl border transition-all duration-300 relative ${
                      tier.isCurrent
                        ? "border-primary/60 bg-primary/5 shadow-sm"
                        : "border-border/40 bg-muted/20"
                    }`}
                  >
                    {tier.isCurrent && (
                      <Badge className="absolute top-3 right-3 text-[10px] bg-primary text-primary-foreground">
                        Your Role
                      </Badge>
                    )}
                    <RoleBadge role={tier.role} size="md" />
                    <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                      {tier.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Capabilities Breakdown */}
              <div className="border border-border/40 rounded-xl overflow-hidden">
                <div className="grid grid-cols-5 bg-muted/50 p-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider border-b border-border/40">
                  <div className="col-span-2">Resource & Scope</div>
                  <div className="text-center">Super Admin</div>
                  <div className="text-center">Admin</div>
                  <div className="text-center">Staff</div>
                </div>

                <div className="divide-y divide-border/20 text-xs">
                  {[
                    { scope: "Families (Create, Read)", sa: true, admin: true, staff: true },
                    { scope: "Families (Update)", sa: true, admin: true, staff: "Own records" },
                    { scope: "Families (Delete)", sa: true, admin: false, staff: false },
                    { scope: "Donations (Create, Read)", sa: true, admin: true, staff: true },
                    { scope: "Donations (Update)", sa: true, admin: true, staff: "Own records" },
                    { scope: "Donations (Delete)", sa: true, admin: false, staff: false },
                    { scope: "Donors & Partners", sa: true, admin: true, staff: "Read/Create" },
                    { scope: "Reports & Analytics", sa: true, admin: true, staff: false },
                    { scope: "Users & Role Assignments", sa: true, admin: "Non-Super", staff: false },
                    { scope: "Global Audit Trail", sa: true, admin: true, staff: false },
                  ].map((row, idx) => (
                    <div key={idx} className="grid grid-cols-5 p-3 items-center hover:bg-muted/30 transition-colors">
                      <div className="col-span-2 font-medium text-foreground">{row.scope}</div>
                      <div className="text-center">
                        <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                      </div>
                      <div className="text-center">
                        {row.admin === true ? (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : typeof row.admin === "string" ? (
                          <span className="text-[10px] text-muted-foreground font-mono">{row.admin}</span>
                        ) : (
                          <span className="text-muted-foreground/40">—</span>
                        )}
                      </div>
                      <div className="text-center">
                        {row.staff === true ? (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : typeof row.staff === "string" ? (
                          <span className="text-[10px] text-amber-500 font-mono font-medium">{row.staff}</span>
                        ) : (
                          <span className="text-muted-foreground/40">—</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab 4: Notifications (Super Admin & Admin Only) ── */}
      {activeTab === "notifications" && isSuperOrAdmin && (
        <Card className="rounded-2xl border-border/50 shadow-sm bg-card/75 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2.5">
              <Bell className="w-5 h-5 text-primary shrink-0" />
              <span>Administrative Notification Alerts</span>
            </CardTitle>
            <CardDescription>Configure notifications for platform operations and security alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4 divide-y divide-border/30">
              <div className="flex items-center justify-between pt-3">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold">Email Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive critical platform updates via verified email</p>
                </div>
                <Switch
                  checked={notifications.emailNotifications}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, emailNotifications: checked })}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold">New Donation Alerts</Label>
                  <p className="text-xs text-muted-foreground">Instant alerts when monetary or in-kind donations are logged</p>
                </div>
                <Switch
                  checked={notifications.donationAlerts}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, donationAlerts: checked })}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold">Urgent Family Updates</Label>
                  <p className="text-xs text-muted-foreground">Alerts for critical beneficiary status modifications</p>
                </div>
                <Switch
                  checked={notifications.familyUpdates}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, familyUpdates: checked })}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold">Campaign & Event Reminders</Label>
                  <p className="text-xs text-muted-foreground">Automated schedule notifications for upcoming distribution campaigns</p>
                </div>
                <Switch
                  checked={notifications.eventReminders}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, eventReminders: checked })}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold">Audit Trail Notifications (Admin)</Label>
                  <p className="text-xs text-muted-foreground">Security alerts when user permissions or administrative roles change</p>
                </div>
                <Switch
                  checked={notifications.auditAlerts}
                  onCheckedChange={(checked) => setNotifications({ ...notifications, auditAlerts: checked })}
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button onClick={() => toast.success("Notification preferences updated")} className="rounded-xl gap-2 shadow-sm min-w-36">
                <Save className="w-4 h-4" />
                <span>Save Preferences</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <SignOutDialog
        open={showLogoutModal}
        busy={isLoggingOut}
        title={logoutModalMode === "revoke" ? "Revoke & Sign Out Everywhere" : "Confirm Sign Out"}
        description={
          logoutModalMode === "revoke"
            ? "Are you sure you want to terminate all active sessions across all devices and browsers? You will be signed out immediately and required to authenticate again with your credentials."
            : "Are you sure you want to log out of your account? Any unsaved changes in your active session will be saved automatically."
        }
        cancelLabel="Cancel"
        confirmLabel={logoutModalMode === "revoke" ? "Revoke All & Sign Out" : "Log Out"}
        onCancel={() => !isLoggingOut && setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
};

export default Settings1;
