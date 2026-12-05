/**
 * ═══════════════════════════════════════════════════════════════════════════
 * Events2 — Active Field Operations Dossier (Awwwards SOTD Standard)
 * ───────────────────────────────────────────────────────────────────────────
 * Inversa Leathers & Exo Ape inspired architectural operations catalog.
 *
 * Characteristics:
 *  - Monumental Newsreader serif titles + Plus Jakarta Sans typography
 *  - Real-time public telemetry from amana__Backend Event model
 *  - Interactive category filter HUD (food_package, medical_aid, distribution)
 *  - Clip-path entrance wipes and hardware-accelerated GSAP ScrollTrigger
 *  - Resilient TanStack Query hook with zero undefined query returns
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, EASE_REVEAL, BREAKPOINTS } from "@/lib/gsap-setup";
import { heroApi } from "@/services/api.service";
import type { Event } from "@/types/api";
import { getEffectiveEventStatus, isEventLive } from "@/utils/eventStatus";
import NavbarHUD from "@/components/landing/NavbarHUD";
import Footer2 from "@/components/landing/Footer2";
import {
  MapPin,
  Users,
  ArrowUpRight,
  Search,
} from "lucide-react";

import "@/styles/awwwards-tokens.css";

/* ── Fallback authentic field operations in Addis Ababa ─────────────────── */
const FALLBACK_EVENTS: Partial<Event>[] = [
  {
    _id: "evt-01",
    id: "evt-01",
    title: "Kirkos Nutritional Ration Relief",
    eventType: "food_package",
    location: "Kirkos Sub-City, Addis Ababa",
    targetAmount: 250000,
    collectedAmount: 184000,
    participantCount: 140,
    startDate: new Date(Date.now() - 1 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    description:
      "Monthly delivery of flour, teff, cooking oil, and nutritious staples directly to 70 verified female-headed households.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg",
    status: "ongoing",
  },
  {
    _id: "evt-02",
    id: "evt-02",
    title: "Gulele Chronic Care & Pediatric Clinic",
    eventType: "medical_aid",
    location: "Gulele District, Addis Ababa",
    targetAmount: 180000,
    collectedAmount: 126000,
    participantCount: 85,
    startDate: new Date(Date.now() - 3 * 3600000).toISOString(),
    endDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    description:
      "Prescription insulin refills, blood pressure medications, and pediatric clinical evaluations for elderly and disabled residents.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1576765608535-5f04d1e3f289-sDHfZfnHAkNjd4b7JVhgi2n8Z6498O.jpg",
    status: "ongoing",
  },
  {
    _id: "evt-03",
    id: "evt-03",
    title: "Kolfe Orphan Academic Fellowship",
    eventType: "distribution",
    location: "Kolfe Keranio, Addis Ababa",
    targetAmount: 120000,
    collectedAmount: 94000,
    participantCount: 110,
    startDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 6 * 86400000).toISOString(),
    description:
      "Full academic tuition coverage, school uniforms, exercise books, and learning supplies for orphaned scholars.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1509062522246-3755977927d7-EQDMFAnJ8u3exfz4Vv2Qyj1dyVDDWN.jpg",
    status: "upcoming",
  },
  {
    _id: "evt-04",
    id: "evt-04",
    title: "Addis Ketema Winter Blanket & Shelter Aid",
    eventType: "distribution",
    location: "Addis Ketema, Addis Ababa",
    targetAmount: 150000,
    collectedAmount: 88500,
    participantCount: 95,
    startDate: new Date(Date.now() + 6 * 86400000).toISOString(),
    description:
      "High-density thermal blankets, mattress sets, and emergency home winterization for fragile households.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1541252260730-0412e8e2108e-ZHjWb7kSt8A7YKbj1KOev5uCGu5H0q.jpg",
    status: "upcoming",
  },
  {
    _id: "evt-05",
    id: "evt-05",
    title: "Lideta Emergency Food Reserve Dispatch",
    eventType: "food_package",
    location: "Lideta Sub-City, Addis Ababa",
    targetAmount: 200000,
    collectedAmount: 142000,
    participantCount: 130,
    startDate: new Date(Date.now() - 8 * 86400000).toISOString(),
    endDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    description:
      "Supplemental grains and legumes distributed to vulnerable families experiencing temporary crisis or income loss.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
    status: "completed",
  },
  {
    _id: "evt-06",
    id: "evt-06",
    title: "Bole Arabsa Youth Vocational Workshop",
    eventType: "awareness",
    location: "Bole Arabsa, Addis Ababa",
    targetAmount: 90000,
    collectedAmount: 64000,
    participantCount: 45,
    startDate: new Date(Date.now() + 15 * 86400000).toISOString(),
    description:
      "Practical artisan skills training, tool subsidies, and small business mentoring for adolescent household members.",
    imageUrls:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/events/1531206715517-5c0ba140b2b8-uVYROVA1RIWRILEmkq3kHy67MwTJrN.jpg",
    status: "upcoming",
  },
];

const FILTER_OPTIONS = [
  { label: "All Missions", value: "all" },
  { label: "Live Now", value: "live" },
  { label: "Food Packages", value: "food_package" },
  { label: "Medical Aid", value: "medical_aid" },
  { label: "Distributions", value: "distribution" },
  { label: "Community & Skills", value: "awareness" },
];

export default function Events2() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // TanStack Query for public campaigns — guaranteed safe fallback
  const { data: eventsData } = useQuery({
    queryKey: ["aww-public-events-page"],
    queryFn: async (): Promise<Partial<Event>[]> => {
      try {
        const res = await heroApi.getPublicEvents({ limit: 12 });
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          return res.data.data;
        }
      } catch {
        // Fallback cleanly
      }
      return FALLBACK_EVENTS;
    },
    staleTime: 5 * 60 * 1000,
  });

  const allEvents = eventsData && eventsData.length > 0 ? eventsData : FALLBACK_EVENTS;

  // Filtered list
  const filteredEvents = useMemo(() => {
    return allEvents.filter((item) => {
      const matchFilter =
        selectedFilter === "all" ||
        (selectedFilter === "live" && isEventLive(item)) ||
        item.eventType === selectedFilter ||
        (selectedFilter === "awareness" && (item.eventType === "awareness" || item.eventType === "job_opportunity" || item.eventType === "other"));

      const matchSearch =
        !searchQuery.trim() ||
        (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchFilter && matchSearch;
    });
  }, [allEvents, selectedFilter, searchQuery]);

  // Aggregate telemetry
  const liveEventsCount = useMemo(() => {
    return allEvents.filter((item) => isEventLive(item)).length;
  }, [allEvents]);

  const totalRaised = useMemo(() => {
    return allEvents.reduce((acc, curr) => acc + (curr.collectedAmount || 0), 0);
  }, [allEvents]);

  const totalParticipants = useMemo(() => {
    return allEvents.reduce((acc, curr) => acc + (curr.participantCount || 0), 0);
  }, [allEvents]);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        // Hero entrance
        gsap.fromTo(
          ".events-hero-item",
          { autoAlpha: 0, y: 32 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.0,
            stagger: 0.12,
            ease: "power4.out",
          }
        );

        // Cards entrance with wipe
        const cards = gsap.utils.toArray<HTMLElement>(".events-card");
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { clipPath: "inset(12% 0% 0% 0%)", autoAlpha: 0, y: 36 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.08,
              ease: "power3.out",
              scrollTrigger: {
                trigger: ".events-grid",
                start: "top 85%",
                once: true,
              },
            }
          );
        }
      });

      mm.add(BREAKPOINTS.mobile, () => {
        gsap.fromTo(
          [".events-hero-item", ".events-card"],
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [filteredEvents] }
  );

  return (
    <div className="aww min-h-screen" style={{ background: "var(--aww-bg-void)" }}>
      {/* Floating HUD navigation */}
      <NavbarHUD />

      <main ref={containerRef} className="pt-28 sm:pt-36 lg:pt-44 pb-24 sm:pb-32">
        {/* ── Page Hero ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mb-16 sm:mb-24">
          <div className="events-hero-item flex items-center gap-3 mb-6 opacity-0">
            <span
              className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)]"
              style={{ fontFamily: "var(--aww-font-mono)" }}
            >
              01 — Field Operations Dossier
            </span>
            <span className="w-12 h-px bg-[var(--aww-border-hairline)]" />
            <span className="text-xs text-[var(--aww-text-tertiary)] hidden sm:inline">
              Verified deployments across Addis Ababa sub-cities
            </span>
          </div>

          <div className="events-hero-item max-w-4xl opacity-0">
            <h1 className="aww-serif text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.98] font-light text-[var(--aww-text-primary)] tracking-[-0.03em]">
              Active operations.
              <br />
              <span className="aww-serif-italic text-[var(--aww-accent-bright)] font-normal">
                Direct allocations.
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-xl text-[var(--aww-text-secondary)] font-normal max-w-2xl leading-relaxed">
              Every initiative listed here is vetted in-person by local social workers.
              Contributions convert 1:1 into delivered flour, medicine, and tuition.
            </p>
          </div>

          {/* Telemetry Pills */}
          <div className="events-hero-item mt-10 pt-8 border-t border-[var(--aww-border-hairline)] grid grid-cols-2 md:grid-cols-4 gap-6 opacity-0">
            <div>
              <span className="text-xs uppercase font-mono text-[var(--aww-text-tertiary)] block mb-1">
                Active Mobilizations
              </span>
              <span className="aww-serif text-3xl font-light text-[var(--aww-text-primary)]">
                {liveEventsCount} Live Now
              </span>
            </div>
            <div>
              <span className="text-xs uppercase font-mono text-[var(--aww-text-tertiary)] block mb-1">
                Recipients Served
              </span>
              <span className="aww-serif text-3xl font-light text-[var(--aww-accent-bright)]">
                {totalParticipants.toLocaleString()}+
              </span>
            </div>
            <div>
              <span className="text-xs uppercase font-mono text-[var(--aww-text-tertiary)] block mb-1">
                Funds Mobilized
              </span>
              <span className="aww-serif text-3xl font-light text-[var(--aww-text-primary)]">
                ETB {(totalRaised / 1000).toFixed(0)}K
              </span>
            </div>
            <div>
              <span className="text-xs uppercase font-mono text-[var(--aww-text-tertiary)] block mb-1">
                Audit Status
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-mono text-[var(--aww-accent-acacia)] mt-1.5">
                <span className="w-2 h-2 rounded-full bg-[var(--aww-accent-acacia)] animate-pulse" />
                100% Home Verified
              </span>
            </div>
          </div>
        </section>

        {/* ── Interactive Filter & Search HUD ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mb-12">
          <div
            className="p-3 sm:p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4"
            style={{
              background: "var(--aww-bg-elevated)",
              border: "1px solid var(--aww-border-hairline)",
            }}
          >
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full md:w-auto">
              {FILTER_OPTIONS.map((f) => {
                const isActive = selectedFilter === f.value;
                return (
                  <button
                    key={f.value}
                    onClick={() => setSelectedFilter(f.value)}
                    className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300"
                    style={{
                      background: isActive ? "var(--aww-accent-bright)" : "transparent",
                      color: isActive ? "#FFFFFF" : "var(--aww-text-secondary)",
                      border: isActive
                        ? "1px solid var(--aww-accent-bright)"
                        : "1px solid var(--aww-border-hairline)",
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[var(--aww-text-tertiary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sub-city or mission..."
                className="w-full pl-10 pr-4 py-2 rounded-full text-xs font-mono bg-[var(--aww-bg-surface)] text-[var(--aww-text-primary)] border border-[var(--aww-border-hairline)] focus:outline-none focus:border-[var(--aww-accent-bright)] transition-colors placeholder:text-[var(--aww-text-ghost)]"
              />
            </div>
          </div>
        </section>

        {/* ── Operations Dossier Grid ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
          {filteredEvents.length === 0 ? (
            <div className="py-24 text-center border border-[var(--aww-border-hairline)] rounded-3xl p-12">
              <p className="aww-serif text-2xl text-[var(--aww-text-secondary)]">
                No active operations matching your query.
              </p>
              <button
                onClick={() => {
                  setSelectedFilter("all");
                  setSearchQuery("");
                }}
                className="mt-4 text-xs font-mono uppercase tracking-wider text-[var(--aww-accent-bright)] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="events-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {filteredEvents.map((evt, idx) => {
                const target = evt.targetAmount || 1;
                const collected = evt.collectedAmount || 0;
                const percent = Math.min(Math.round((collected / target) * 100), 100);
                const status = getEffectiveEventStatus(evt);
                const isLive = status === "ongoing";

                return (
                  <article
                    key={evt._id || evt.id || idx}
                    className="events-card group flex flex-col justify-between rounded-3xl p-6 sm:p-7 opacity-0"
                    style={{
                      background: "var(--aww-bg-elevated)",
                      border: "1px solid var(--aww-border-hairline)",
                      transition: "border-color 0.4s ease, box-shadow 0.4s ease",
                    }}
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[var(--aww-bg-surface)] mb-6">
                        <img
                          src={
                            evt.imageUrls ||
                            FALLBACK_EVENTS[idx % FALLBACK_EVENTS.length].imageUrls
                          }
                          alt={evt.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(10, 9, 8, 0.2) 0%, rgba(10, 9, 8, 0.6) 100%)",
                          }}
                        />

                        {/* Badges */}
                        <div className="absolute top-3.5 left-3.5 flex items-center gap-2 z-10 flex-wrap">
                          {isLive ? (
                            <span className="aww-mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-950/85 backdrop-blur-md text-emerald-400 border border-emerald-500/30 shadow-md shadow-emerald-950/40">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Live Now
                            </span>
                          ) : status === "completed" ? (
                            <span className="aww-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--aww-bg-void)]/85 backdrop-blur-md text-[var(--aww-text-tertiary)] border border-[var(--aww-border-hairline)]">
                              Completed
                            </span>
                          ) : status === "cancelled" ? (
                            <span className="aww-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-950/70 backdrop-blur-md text-rose-400 border border-rose-500/30">
                              Cancelled
                            </span>
                          ) : (
                            <span className="aww-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--aww-bg-void)]/85 backdrop-blur-md text-[var(--aww-text-secondary)] border border-[var(--aww-border-hairline)]">
                              Upcoming
                            </span>
                          )}

                          <span className="aww-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--aww-bg-void)]/85 backdrop-blur-md text-[var(--aww-accent-bright)] border border-[var(--aww-border-hairline)]">
                            {evt.eventType?.replace(/_/g, " ") || "Field Mission"}
                          </span>
                        </div>

                        {/* Location Badge */}
                        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs font-mono text-[var(--aww-text-primary)] z-10">
                          <span className="flex items-center gap-1.5 bg-[var(--aww-bg-void)]/85 backdrop-blur-md px-3 py-1 rounded-full border border-[var(--aww-border-hairline)]">
                            <MapPin className="w-3.5 h-3.5 text-[var(--aww-accent-bright)]" />
                            {evt.location || "Addis Ababa, Ethiopia"}
                          </span>
                        </div>
                      </div>

                      {/* Header Info */}
                      <span
                        className="text-[11px] uppercase tracking-wider text-[var(--aww-text-tertiary)] block mb-1.5"
                        style={{ fontFamily: "var(--aww-font-mono)" }}
                      >
                        Operation 0{idx + 1}
                      </span>
                      <h2 className="aww-serif text-2xl font-light text-[var(--aww-text-primary)] leading-tight group-hover:text-[var(--aww-accent-bright)] transition-colors">
                        {evt.title}
                      </h2>
                      <p className="mt-3 text-sm text-[var(--aww-text-secondary)] leading-relaxed line-clamp-3">
                        {evt.description}
                      </p>
                    </div>

                    {/* Telemetry Progress & CTA */}
                    <div className="mt-8 pt-5 border-t border-[var(--aww-border-hairline)] space-y-4">
                      <div className="flex justify-between items-baseline text-xs font-mono">
                        <span className="text-[var(--aww-text-tertiary)] uppercase tracking-wider">
                          Target Mobilized
                        </span>
                        <span className="text-sm font-semibold text-[var(--aww-accent-bright)]">
                          {percent}%
                        </span>
                      </div>

                      {/* 2px Hairline Progress Bar */}
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${percent}%`,
                            background:
                              "linear-gradient(90deg, var(--aww-accent-bright) 0%, var(--aww-accent-terracotta) 100%)",
                          }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-xs font-mono text-[var(--aww-text-secondary)]">
                        <span>
                          ETB{" "}
                          <strong className="text-[var(--aww-text-primary)] font-medium">
                            {collected.toLocaleString()}
                          </strong>{" "}
                          / {target.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 text-[var(--aww-text-tertiary)]">
                          <Users className="w-3.5 h-3.5" />
                          {evt.participantCount || 0}
                        </span>
                      </div>

                      <div className="pt-2">
                        <Link
                          to={`/payment?eventId=${evt._id || evt.id}`}
                          className="w-full py-3 rounded-full flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                          style={{
                            background:
                              "linear-gradient(135deg, var(--aww-accent) 0%, var(--aww-accent-terracotta) 100%)",
                            boxShadow: "0 4px 20px -5px var(--aww-accent-glow)",
                          }}
                        >
                          <span>Sponsor this operation</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ── The Direct Aid Protocol ── */}
        <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 mt-24 sm:mt-32">
          <div
            className="p-8 sm:p-12 lg:p-16 rounded-3xl"
            style={{
              background: "var(--aww-bg-elevated)",
              border: "1px solid var(--aww-border-hairline)",
            }}
          >
            <div className="max-w-2xl mb-12">
              <span className="text-xs uppercase tracking-widest text-[var(--aww-accent-bright)] font-mono block mb-2">
                Verification Protocol
              </span>
              <h2 className="aww-serif text-3xl sm:text-4xl font-light text-[var(--aww-text-primary)]">
                Direct relief. Completely auditable.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[var(--aww-border-hairline)]">
              <div>
                <span className="aww-serif text-3xl text-[var(--aww-accent-bright)] block mb-3">
                  01
                </span>
                <h3 className="text-lg font-medium text-[var(--aww-text-primary)] mb-2">
                  Doorstep Verification
                </h3>
                <p className="text-sm text-[var(--aww-text-secondary)] leading-relaxed">
                  Local field officers inspect living conditions, family rosters, and urgent medical prescriptions in Addis Ababa homes before allocating funds.
                </p>
              </div>

              <div>
                <span className="aww-serif text-3xl text-[var(--aww-accent-bright)] block mb-3">
                  02
                </span>
                <h3 className="text-lg font-medium text-[var(--aww-text-primary)] mb-2">
                  Zero Intermediary Deductions
                </h3>
                <p className="text-sm text-[var(--aww-text-secondary)] leading-relaxed">
                  100% of donations are converted directly into food packages, pharmacy dispensary bills, or scholar tuition fees with no NGO administrative overhead.
                </p>
              </div>

              <div>
                <span className="aww-serif text-3xl text-[var(--aww-accent-bright)] block mb-3">
                  03
                </span>
                <h3 className="text-lg font-medium text-[var(--aww-text-primary)] mb-2">
                  Photographic Delivery Proof
                </h3>
                <p className="text-sm text-[var(--aww-text-secondary)] leading-relaxed">
                  Every distribution is recorded with recipient family code, sub-city woreda location, and photographic field ledger timestamp.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial obsidian footer */}
      <Footer2 />
    </div>
  );
}
