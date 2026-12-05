import { useMemo, useRef, useLayoutEffect, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  HandHeart,
  DollarSign,
  Megaphone,
  TrendingUp,
  Activity,
  CalendarDays,
  Crown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery } from "@tanstack/react-query";
import ExpandingViewAll from "@/components/ExpandingViewAll";
import { dashboardApi, eventApi } from "@/services/api.service";
import gsap from "gsap";
import type {
  DashboardOverview,
  TopDonor,
  RecentActivity,
  Event,
} from "@/types/api";
const staleConfig = {
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
};
/* ─── Stat Card (redesigned inline) ─── */ interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  icon: React.ElementType;
  accentFrom: string;
  accentTo: string;
  delay?: number;
}
function StatCard1({
  title,
  value,
  change,
  icon: Icon,
  accentFrom,
  accentTo,
  delay = 0,
}: StatCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          delay,
        },
      );
    });
    return () => ctx.revert();
  }, [delay]);
  const handleHoverIn = () => {
    gsap.to(cardRef.current, { y: -3, duration: 0.3, ease: "power2.out" });
  };
  const handleHoverOut = () => {
    gsap.to(cardRef.current, { y: 0, duration: 0.4, ease: "power2.out" });
  };
  return (
    <div
      ref={cardRef}
      onMouseEnter={handleHoverIn}
      onMouseLeave={handleHoverOut}
      className="bg-card rounded-2xl p-5 sm:p-6 border border-border/60 shadow-sm hover:shadow-lg transition-shadow duration-400 relative overflow-hidden group"
      style={{ willChange: "transform, opacity" }}
    >
      {" "}
      {/* Gradient accent stripe */}{" "}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, ${accentFrom}, ${accentTo})`,
        }}
      />{" "}
      {/* Decorative glow */}{" "}
      <div
        className="absolute -top-12 -right-12 w-28 h-28 rounded-full opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500"
        style={{ background: accentFrom }}
      />{" "}
      <div className="flex items-start justify-between mb-4">
        {" "}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${accentFrom}18, ${accentTo}12)`,
          }}
        >
          {" "}
          <Icon className="w-5 h-5" style={{ color: accentFrom }} />{" "}
        </div>{" "}
        {change && (
          <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-success/8 text-success">
            {" "}
            <TrendingUp className="w-3 h-3" /> {change}{" "}
          </div>
        )}{" "}
      </div>{" "}
      <h3
        ref={valueRef}
        className="text-2xl lg:text-[28px] font-bold text-foreground mb-1 tracking-tight"
      >
        {" "}
        {value}{" "}
      </h3>{" "}
      <p className="text-muted-foreground text-sm">{title}</p>{" "}
    </div>
  );
}
/* ─── Section Wrapper with animation ─── */ function AnimatedSection({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay },
      );
    });
    return () => ctx.revert();
  }, [delay]);
  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: "transform, opacity" }}
    >
      {children}
    </div>
  );
}
/* ─── Main Dashboard ─── */ const Dashboard1 = () => {
  const { t } = useTranslation();
  const {
    data: overview,
    isLoading: overviewLoading,
    error: overviewErr,
  } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const res = await dashboardApi.getOverview();
      return res.data;
    },
    ...staleConfig,
  });
  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ["events", { status: "Active", limit: 3 }],
    queryFn: async () => {
      const res = await eventApi.getAll({ status: "Active", limit: 3 });
      return res?.data[0]?.data || [];
    },
    ...staleConfig,
  });
  const { data: topDonors = [], isLoading: donorsLoading } = useQuery({
    queryKey: ["dashboard", "top-donors", { limit: 3 }],
    queryFn: async () => {
      const res = await dashboardApi.getTopDonors({ limit: 3 });
      return res.data || [];
    },
    ...staleConfig,
  });
  const { data: recentActivities = [], isLoading: activitiesLoading } =
    useQuery({
      queryKey: ["dashboard", "recent-activities", { limit: 9 }],
      queryFn: async () => {
        const res = await dashboardApi.getRecentActivities({ limit: 9 });
        return res.data || [];
      },
      ...staleConfig,
    });
  const { data: eventsExp = [], isLoading: eventsExpLoading } = useQuery({
    queryKey: ["events", { status: "Active", limit: 10 }],
    queryFn: async () => {
      const res = await eventApi.getAll({ status: "Active", limit: 10 });
      return res?.data[0]?.data || [];
    },
    ...staleConfig,
  });
  const { data: topDonorsExp = [], isLoading: donorsExpLoading } = useQuery({
    queryKey: ["dashboard", "top-donors", { limit: 10 }],
    queryFn: async () => {
      const res = await dashboardApi.getTopDonors({ limit: 10 });
      return res.data || [];
    },
    ...staleConfig,
  });
  const { data: recentActivitiesExp = [], isLoading: activitiesExpLoading } =
    useQuery({
      queryKey: ["dashboard", "recent-activities", { limit: 30 }],
      queryFn: async () => {
        const res = await dashboardApi.getRecentActivities({ limit: 30 });
        return res.data || [];
      },
      ...staleConfig,
    });
  const sortedActivities = useMemo(() => {
    return [...recentActivities].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [recentActivities]);
  const sortedActivitiesExp = useMemo(() => {
    return [...recentActivitiesExp].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [recentActivitiesExp]);
  const loading =
    overviewLoading ||
    eventsLoading ||
    donorsLoading ||
    activitiesLoading ||
    eventsExpLoading ||
    donorsExpLoading ||
    activitiesExpLoading;
  if (overviewErr) {
    return (
      <div className="space-y-8">
        {" "}
        <Alert variant="destructive">
          {" "}
          <AlertDescription>
            {t("dashboard.home.loadError")}
          </AlertDescription>{" "}
        </Alert>{" "}
      </div>
    );
  }
  return (
    <div className="space-y-7 sm:space-y-8">
      {" "}
      {/* ── Page Header ── */}{" "}
      <AnimatedSection delay={0}>
        {" "}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          {" "}
          <div>
            {" "}
            <div className="flex items-center gap-2 mb-1">
              {" "}
              <Sparkles className="w-4 h-4 text-accent" />{" "}
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                {" "}
                {t("dashboard.home.title") === "Dashboard Overview"
                  ? "Overview"
                  : t("dashboard.home.title")}{" "}
              </p>{" "}
            </div>{" "}
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
              {" "}
              {t("dashboard.home.title")}{" "}
            </h1>{" "}
            <p className="text-muted-foreground mt-1">
              {" "}
              {t("dashboard.home.subtitle")}{" "}
            </p>{" "}
          </div>{" "}
        </div>{" "}
      </AnimatedSection>{" "}
      {/* ── Stats Grid ── */}{" "}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {" "}
        {loading ? (
          <>
            {" "}
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-card rounded-2xl border border-border p-6"
              >
                {" "}
                <Skeleton className="h-4 w-24 mb-3" />{" "}
                <Skeleton className="h-8 w-20 mb-2" />{" "}
                <Skeleton className="h-3 w-16" />{" "}
              </div>
            ))}{" "}
          </>
        ) : overview ? (
          <>
            {" "}
            <StatCard1
              title={t("dashboard.home.activeDonors")}
              value={overview.donors.active.toLocaleString()}
              change={`${overview.donors.total} ${t("dashboard.home.totalSuffix")}`}
              icon={HandHeart}
              accentFrom="hsl(var(--success))"
              accentTo="hsl(168, 65%, 38%)"
              delay={0.1}
            />{" "}
            <StatCard1
              title={t("dashboard.home.fundsMtd")}
              value={`$${overview.donations.monthlyAmount.toLocaleString()}`}
              change={`${overview.donations.totalCount} ${t("dashboard.home.donationsSuffix")}`}
              icon={DollarSign}
              accentFrom="hsl(var(--warning))"
              accentTo="hsl(var(--accent))"
              delay={0.2}
            />{" "}
            <StatCard1
              title={t("dashboard.home.activeEvents")}
              value={overview?.events?.active?.toString()}
              change={`${overview?.events?.total} ${t("dashboard.home.totalSuffix")}`}
              icon={Megaphone}
              accentFrom="hsl(var(--primary))"
              accentTo="hsl(var(--info))"
              delay={0.3}
            />{" "}
          </>
        ) : null}{" "}
      </div>{" "}
      {/* ── Content Grid ── */}{" "}
      <div className="grid lg:grid-cols-3 gap-5">
        {" "}
        {/* Recent Activity */}{" "}
        <AnimatedSection className="lg:col-span-2" delay={0.35}>
          {" "}
          <div className="bg-card rounded-2xl border border-border/60 p-5 sm:p-6 shadow-sm relative overflow-hidden">
            {" "}
            {/* Decorative corner */}{" "}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/[0.03] to-transparent rounded-bl-[40px]" />{" "}
            <div className="flex items-center justify-between mb-5">
              {" "}
              <div className="flex items-center gap-2.5">
                {" "}
                <div className="w-8 h-8 rounded-lg bg-primary/8 flex items-center justify-center">
                  {" "}
                  <Activity className="w-4 h-4 text-primary" />{" "}
                </div>{" "}
                <h2 className="text-base font-semibold text-foreground">
                  {" "}
                  {t("dashboard.home.recentActivity")}{" "}
                </h2>{" "}
              </div>{" "}
              <ExpandingViewAll
                title={t("dashboard.home.allActivities")}
                description={t("dashboard.home.allActivitiesDesc")}
              >
                {" "}
                <div className="space-y-2">
                  {" "}
                  {sortedActivitiesExp.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50"
                    >
                      {" "}
                      <div className="w-2 h-2 rounded-full bg-primary mt-2" />{" "}
                      <div className="flex-1">
                        {" "}
                        <p className="text-foreground text-sm">
                          {activity.description}
                        </p>{" "}
                        <p className="text-muted-foreground text-xs mt-1">
                          {" "}
                          {new Date(activity.timestamp).toLocaleString()}{" "}
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}{" "}
                </div>{" "}
              </ExpandingViewAll>{" "}
            </div>{" "}
            <div
              className="space-y-1 max-h-[280px] overflow-y-auto pr-2"
              data-lenis-prevent
            >
              {" "}
              {loading ? (
                <>
                  {" "}
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-start gap-4 p-3">
                      {" "}
                      <Skeleton className="w-2 h-2 rounded-full mt-2" />{" "}
                      <div className="flex-1 space-y-2">
                        {" "}
                        <Skeleton className="h-4 w-full" />{" "}
                        <Skeleton className="h-3 w-20" />{" "}
                      </div>{" "}
                    </div>
                  ))}{" "}
                </>
              ) : sortedActivities.length > 0 ? (
                sortedActivities.map((activity, idx) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-muted/40 transition-colors duration-200 group"
                  >
                    {" "}
                    {/* Timeline dot */}{" "}
                    <div className="relative mt-1.5 flex-shrink-0">
                      {" "}
                      <div className="w-2 h-2 rounded-full bg-primary group-hover:scale-125 transition-transform duration-200" />{" "}
                      {idx < sortedActivities.length - 1 && (
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[1px] h-8 bg-border/50" />
                      )}{" "}
                    </div>{" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <p className="text-foreground text-sm leading-relaxed">
                        {" "}
                        {activity.description}{" "}
                      </p>{" "}
                      <p className="text-muted-foreground/70 text-xs mt-1">
                        {" "}
                        {new Date(activity.timestamp).toLocaleString()}{" "}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm text-center py-6">
                  {" "}
                  No recent activities{" "}
                </p>
              )}{" "}
            </div>{" "}
          </div>{" "}
        </AnimatedSection>{" "}
        {/* Upcoming Events */}{" "}
        <AnimatedSection delay={0.4}>
          {" "}
          <div className="bg-card rounded-2xl border border-border/60 p-5 sm:p-6 shadow-sm relative overflow-hidden">
            {" "}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-accent/[0.04] to-transparent rounded-bl-[32px]" />{" "}
            <div className="flex items-center justify-between mb-5">
              {" "}
              <div className="flex items-center gap-2.5">
                {" "}
                <div className="w-8 h-8 rounded-lg bg-accent/8 flex items-center justify-center">
                  {" "}
                  <CalendarDays className="w-4 h-4 text-accent" />{" "}
                </div>{" "}
                <h2 className="text-base font-semibold text-foreground">
                  {" "}
                  {t("dashboard.home.upcomingEvents")}{" "}
                </h2>{" "}
              </div>{" "}
              <ExpandingViewAll
                title={t("dashboard.home.allUpcomingEvents")}
                description={t("dashboard.home.allUpcomingEventsDesc")}
              >
                {" "}
                <div className="space-y-2">
                  {" "}
                  {eventsExp.length > 0 ? (
                    eventsExp.map((event) => (
                      <div
                        key={event._id}
                        className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        {" "}
                        <h3 className="font-medium text-foreground mb-1">
                          {event.title}
                        </h3>{" "}
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          {" "}
                          <span>
                            {event.startDate
                              ? new Date(event.startDate).toLocaleDateString()
                              : t("common.tbd")}
                          </span>{" "}
                          <span className="capitalize">{event.eventType}</span>{" "}
                        </div>{" "}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm text-center py-4">
                      {t("dashboard.home.noEvents")}
                    </p>
                  )}{" "}
                </div>{" "}
              </ExpandingViewAll>{" "}
            </div>{" "}
            <div className="space-y-3">
              {" "}
              {loading ? (
                <>
                  {" "}
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 rounded-xl bg-muted/30">
                      {" "}
                      <Skeleton className="h-4 w-3/4 mb-2" />{" "}
                      <Skeleton className="h-3 w-full" />{" "}
                    </div>
                  ))}{" "}
                </>
              ) : events?.length > 0 ? (
                events?.map((event) => (
                  <div
                    key={event._id}
                    className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors duration-200 border border-transparent hover:border-border/40 group"
                  >
                    {" "}
                    <h3 className="font-medium text-foreground mb-1.5 text-sm group-hover:text-primary transition-colors duration-200">
                      {" "}
                      {event.title}{" "}
                    </h3>{" "}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      {" "}
                      <span className="flex items-center gap-1.5">
                        {" "}
                        <CalendarDays className="w-3 h-3" />{" "}
                        {event.startDate
                          ? new Date(event.startDate).toLocaleDateString()
                          : t("common.tbd")}{" "}
                      </span>{" "}
                      <span className="capitalize px-2 py-0.5 rounded-full bg-primary/8 text-primary text-[10px] font-semibold">
                        {" "}
                        {event.eventType}{" "}
                      </span>{" "}
                    </div>{" "}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm text-center py-6">
                  {" "}
                  {t("dashboard.home.noEvents")}{" "}
                </p>
              )}{" "}
            </div>{" "}
          </div>{" "}
        </AnimatedSection>{" "}
      </div>{" "}
      {/* ── Top Donors ── */}{" "}
      <AnimatedSection delay={0.45}>
        {" "}
        <div className="bg-card rounded-2xl border border-border/60 p-5 sm:p-6 shadow-sm relative overflow-hidden">
          {" "}
          <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-warning/[0.03] to-transparent rounded-bl-[48px]" />{" "}
          <div className="flex items-center justify-between mb-5">
            {" "}
            <div className="flex items-center gap-2.5">
              {" "}
              <div className="w-8 h-8 rounded-lg bg-warning/8 flex items-center justify-center">
                {" "}
                <Crown className="w-4 h-4 text-warning" />{" "}
              </div>{" "}
              <h2 className="text-base font-semibold text-foreground">
                {" "}
                {t("dashboard.home.topDonors")}{" "}
              </h2>{" "}
            </div>{" "}
            <ExpandingViewAll
              title={t("dashboard.home.allTopDonors")}
              description={t("dashboard.home.allTopDonorsDesc")}
            >
              {" "}
              <div className="space-y-6">
                {" "}
                {topDonorsExp.map((donor) => (
                  <div key={donor.id}>
                    {" "}
                    <div className="flex items-center justify-between mb-2">
                      {" "}
                      <h3 className="font-medium text-foreground">
                        {donor.name}
                      </h3>{" "}
                      <span className="text-sm text-muted-foreground">
                        {" "}
                        {t("dashboard.home.donationCount", {
                          count: donor.donationCount,
                        })}{" "}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <Progress value={100} className="flex-1 h-2" />{" "}
                      <span className="text-sm font-semibold text-primary min-w-[100px] text-right">
                        {" "}
                        $
                        {(
                          donor.totalAmount ??
                          donor.totalDonated ??
                          0
                        ).toLocaleString()}{" "}
                      </span>{" "}
                    </div>{" "}
                  </div>
                ))}{" "}
              </div>{" "}
            </ExpandingViewAll>{" "}
          </div>{" "}
          <div className="space-y-5">
            {" "}
            {loading ? (
              <>
                {" "}
                {[...Array(3)].map((_, i) => (
                  <div key={i}>
                    {" "}
                    <div className="flex items-center justify-between mb-2">
                      {" "}
                      <Skeleton className="h-4 w-48" />{" "}
                      <Skeleton className="h-3 w-20" />{" "}
                    </div>{" "}
                    <Skeleton className="h-2 w-full" />{" "}
                  </div>
                ))}{" "}
              </>
            ) : topDonors.length > 0 ? (
              topDonors.map((donor, idx) => (
                <div key={donor.id} className="group">
                  {" "}
                  <div className="flex items-center justify-between mb-2">
                    {" "}
                    <div className="flex items-center gap-2.5">
                      {" "}
                      {/* Rank badge */}{" "}
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${idx === 0 ? "bg-warning/15 text-warning" : idx === 1 ? "bg-muted text-muted-foreground" : "bg-muted text-muted-foreground"}`}
                      >
                        {" "}
                        {idx + 1}{" "}
                      </div>{" "}
                      <h3 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors duration-200">
                        {" "}
                        {donor.name}{" "}
                      </h3>{" "}
                    </div>{" "}
                    <span className="text-xs text-muted-foreground">
                      {" "}
                      {t("dashboard.home.donationCount", {
                        count: donor.donationCount,
                      })}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-4">
                    {" "}
                    <Progress value={100} className="flex-1 h-1.5" />{" "}
                    <span className="text-sm font-bold text-primary min-w-[100px] text-right tracking-tight">
                      {" "}
                      $
                      {(
                        donor.totalAmount ??
                        donor.totalDonated ??
                        0
                      ).toLocaleString()}{" "}
                    </span>{" "}
                  </div>{" "}
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm text-center py-6">
                {" "}
                {t("dashboard.home.noDonors")}{" "}
              </p>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </AnimatedSection>{" "}
    </div>
  );
};
export default Dashboard1;
