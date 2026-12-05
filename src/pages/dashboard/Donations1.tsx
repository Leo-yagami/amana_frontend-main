import React, { useState, useMemo, useRef, useLayoutEffect, useEffect, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import {
  Search, Plus, Filter, MoreHorizontal, ChevronDown, ChevronUp, ArrowUpDown,
  Download, DollarSign, User, Clock, Trash2, Eye, Edit2, Calendar, CheckCircle2,
  AlertCircle, ShieldCheck, X, SlidersHorizontal, RotateCcw, Heart, Tag, Baby, Accessibility, Home, Layers, Globe, Activity, RotateCcw as RotateCcwIcon, Zap
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

import { donationApi, dashboardApi } from "@/services/api.service";
import { DonationFilters, Donation } from "@/types/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";
import { isChapaDonation } from "@/utils/donationReceipt";

gsap.registerPlugin(Flip);


type ChartTimeRange = '1M' | '3M' | '6M' | '1Y' | 'Total';

const rawChartDataSets = {
  '1M': [
    { name: 'Week 1', amount: 12000, inKind: 4500 },
    { name: 'Week 2', amount: 18000, inKind: 5200 },
    { name: 'Week 3', amount: 15500, inKind: 3800 },
    { name: 'Week 4', amount: 22400, inKind: 6100 },
  ],
  '3M': [
    { name: 'Month 1', amount: 48000, inKind: 18000 },
    { name: 'Month 2', amount: 62000, inKind: 21000 },
    { name: 'Month 3', amount: 75000, inKind: 24500 },
  ],
  '6M': [
    { name: 'M1', amount: 45000, inKind: 16000 },
    { name: 'M2', amount: 48000, inKind: 18000 },
    { name: 'M3', amount: 52000, inKind: 19500 },
    { name: 'M4', amount: 62000, inKind: 21000 },
    { name: 'M5', amount: 68000, inKind: 22000 },
    { name: 'M6', amount: 75000, inKind: 24500 },
  ],
  '1Y': [
    { name: 'Jan', amount: 42000, inKind: 15000 },
    { name: 'Feb', amount: 45000, inKind: 16000 },
    { name: 'Mar', amount: 48000, inKind: 18000 },
    { name: 'Apr', amount: 52000, inKind: 19500 },
    { name: 'May', amount: 58000, inKind: 20000 },
    { name: 'Jun', amount: 62000, inKind: 21000 },
    { name: 'Jul', amount: 68000, inKind: 22000 },
    { name: 'Aug', amount: 75000, inKind: 24500 },
    { name: 'Sep', amount: 82000, inKind: 26000 },
    { name: 'Oct', amount: 88000, inKind: 28000 },
    { name: 'Nov', amount: 95000, inKind: 31000 },
    { name: 'Dec', amount: 105000, inKind: 35000 },
  ],
  'Total': [
    { name: '2023 Q1', amount: 120000, inKind: 40000 },
    { name: '2023 Q2', amount: 155000, inKind: 48000 },
    { name: '2023 Q3', amount: 180000, inKind: 55000 },
    { name: '2023 Q4', amount: 210000, inKind: 62000 },
    { name: '2024 Q1', amount: 240000, inKind: 70000 },
    { name: '2024 Q2', amount: 290000, inKind: 85000 },
    { name: '2024 Q3', amount: 350000, inKind: 98000 },
    { name: '2024 Q4', amount: 420000, inKind: 110000 },
  ]
};

// const buildUniformDataset = (rawPoints: { name: string; amount: number; inKind: number }[], targetSlots = 2311) => {
//   const result = [];
//   const numRaw = rawPoints.length;

//   const realSlotMap = new Map<number, { name: string; amount: number; inKind: number }>();
//   for (let k = 0; k < numRaw; k++) {
//     const slotIdx = Math.round((k * (targetSlots - 1)) / (numRaw - 1));
//     realSlotMap.set(slotIdx, rawPoints[k]);
//   }

//   for (let i = 0; i < targetSlots; i++) {
//     const t = i / (targetSlots - 1);
//     const rawPos = t * (numRaw - 1);
//     const lowerIdx = Math.floor(rawPos);
//     const upperIdx = Math.min(numRaw - 1, Math.ceil(rawPos));
//     const fraction = rawPos - lowerIdx;

//     const realEntry = realSlotMap.get(i);
//     const isReal = !!realEntry;

//     const lower = rawPoints[lowerIdx];
//     const upper = rawPoints[upperIdx];

//     const amount = lower.amount + (upper.amount - lower.amount) * fraction;
//     const inKind = lower.inKind + (upper.inKind - lower.inKind) * fraction;

//     result.push({
//       name: isReal && realEntry ? realEntry.name : "",
//       amount,
//       inKind,
//       isReal,
//     });
//   }
//   return result;
// };
// const chartDataSets = {
//   '1M': buildUniformDataset(rawChartDataSets['1M']),
//   '3M': buildUniformDataset(rawChartDataSets['3M']),
//   '6M': buildUniformDataset(rawChartDataSets['6M']),
//   '1Y': buildUniformDataset(rawChartDataSets['1Y']),
//   'Total': buildUniformDataset(rawChartDataSets['Total']),
// };

// // fed up diff 1
// // Every range resamples onto this SAME slot count. That's what lets the
// // chart morph between ranges instead of remounting: Recharts diffs `data`
// // by array shape, and if slot i means "i/(SLOTS-1) of the way through the
// // active range" in every dataset, only the y-values change on switch, so
// // the path interpolates instead of replaying its entry animation.
// const SLOTS = 64;
// 
// const buildUniformDataset = (rawPoints: { name: string; amount: number; inKind: number }[]) => {
//   const result = [];
//   const numRaw = rawPoints.length;
// 
//   const realSlotMap = new Map<number, { name: string; amount: number; inKind: number }>();
//   for (let k = 0; k < numRaw; k++) {
//     const slotIdx = Math.round((k * (SLOTS - 1)) / (numRaw - 1));
//     realSlotMap.set(slotIdx, rawPoints[k]);
//   }
// 
//   for (let i = 0; i < SLOTS; i++) {
//     const t = i / (SLOTS - 1);
//     const rawPos = t * (numRaw - 1);
//     const lowerIdx = Math.floor(rawPos);
//     const upperIdx = Math.min(numRaw - 1, Math.ceil(rawPos));
//     const fraction = rawPos - lowerIdx;
// 
//     const realEntry = realSlotMap.get(i);
//     const isReal = !!realEntry;
// 
//     const lower = rawPoints[lowerIdx];
//     const upper = rawPoints[upperIdx];
// 
//     const amount = lower.amount + (upper.amount - lower.amount) * fraction;
//     const inKind = lower.inKind + (upper.inKind - lower.inKind) * fraction;
// 
//     result.push({
//       slot: i,
//       name: isReal && realEntry ? realEntry.name : "",
//       amount,
//       inKind,
//       isReal,
//     });
//   }
//   return result;
// };
// 
// const chartDataSets = {
//   '1M': buildUniformDataset(rawChartDataSets['1M']),
//   '3M': buildUniformDataset(rawChartDataSets['3M']),
//   '6M': buildUniformDataset(rawChartDataSets['6M']),
//   '1Y': buildUniformDataset(rawChartDataSets['1Y']),
//   'Total': buildUniformDataset(rawChartDataSets['Total']),
// };
// 

const chartDataSets = rawChartDataSets;

// Precomputed per-range: which real anchor index "owns" each slot.
// Zone for anchor k spans [anchor_k, anchor_{k+1}) — holds through the
// whole segment, only advances once the mouse reaches the next real point.
function buildZoneMap(data: { isReal: boolean }[]) {
  const realIndices: number[] = [];
  data.forEach((d, i) => { if (d.isReal) realIndices.push(i); });
  const zoneMap = new Array(data.length);
  let currentOwner = realIndices[0] ?? 0;
  for (let i = 0; i < data.length; i++) {
    const nextReal = realIndices.find((r) => r > currentOwner);
    if (nextReal !== undefined && i >= nextReal) currentOwner = nextReal;
    zoneMap[i] = currentOwner;
  }
  return zoneMap;
}

const zoneMaps = Object.fromEntries(
  Object.entries(chartDataSets).map(([range, data]) => [range, buildZoneMap(data)])
) as Record<ChartTimeRange, number[]>;

// The one number the "Total Raised" tile shows, in BOTH its closed and
// expanded state. Previously the expanded modal summed chartDataSets for
// whatever timeRange was active while the closed tile showed stats.totalAmount
// — two different metrics sharing one Flip target, so the number visibly
// swapped mid-animation. Now Flip only ever animates a value that doesn't
// change. The period-specific sum moved to its own independently-faded line.
const periodTotal = (range: ChartTimeRange) =>
  chartDataSets[range].filter((d) => d.isReal).reduce((sum, d) => sum + d.amount + d.inKind, 0);


// --- Custom Recharts Tooltip ---
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    // Hidden trick: If it's an interpolated data point, hide the tooltip!
    // if (!payload[0].payload.isReal) return null;
    
    return (
      <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">{label}</p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
                <span className="text-sm font-medium text-foreground">{entry.name === 'amount' ? 'Monetary' : 'In-Kind'}</span>
              </div>
              <span className="text-sm font-bold tabular-nums text-foreground ml-auto">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(entry.value)}
              </span>
            </div>
          ))}
        </div>
        <div className="h-px bg-border/40 w-full my-3" />
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Total</span>
          <span className="text-sm font-extrabold tabular-nums text-foreground">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(payload[0].value + (payload[1]?.value || 0))}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

// Reads OUR sticky zone state (not Recharts' raw nearest-slot payload) so
// the tooltip text holds for a real point's whole segment instead of
// flickering between real/interpolated slots as the mouse moves.
// const CustomTooltip = ({ active, stickyPoint }: any) => {
//   if (!active || !stickyPoint) return null;
// 
//   const entries = [
//     { key: 'inKind', name: 'In-Kind', color: '#8b5cf6', value: stickyPoint.inKind },
//     { key: 'amount', name: 'Monetary', color: '#10b981', value: stickyPoint.amount },
//   ];
// 
//   return (
//     <div className="bg-background/80 backdrop-blur-xl border border-border/60 p-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
//       <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">{stickyPoint.name}</p>
//       <div className="space-y-2">
//         {entries.map((entry) => (
//           <div key={entry.key} className="flex items-center gap-4">
//             <div className="flex items-center gap-2">
//               <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
//               <span className="text-sm font-medium text-foreground">{entry.name}</span>
//             </div>
//             <span className="text-sm font-bold tabular-nums text-foreground ml-auto">
//               {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(entry.value)}
//             </span>
//           </div>
//         ))}
//       </div>
//       <div className="h-px bg-border/40 w-full my-3" />
//       <div className="flex items-center justify-between">
//         <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Total</span>
//         <span className="text-sm font-extrabold tabular-nums text-foreground">
//           {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(stickyPoint.amount + stickyPoint.inKind)}
//         </span>
//       </div>
//     </div>
//   );
// };
// 


// --- Custom Cursor (Hides vertical line on phantom interpolated points) ---
// // const CustomCursor = (props: any) => {
// //   const { points, height, payload } = props;
// //   if (!payload || !payload[0]?.payload?.isReal || !points || !points[0]) return null;
// const CustomCursor = (props: any) => {
//   const { points, height } = props;
//   if (!points || !points[0]) return null;
//   const { x, y } = points[0];
//   return (
//     <line
//       x1={x}
//       y1={y}
//       x2={x}
//       y2={y + height}
//       stroke="rgba(255,255,255,0.15)"
//       strokeWidth={1}
//       strokeDasharray="4 4"
//     />
//   );
// };
// 

// --- Custom Recharts Active Dot (hides phantom interpolated points) ---
// const CustomActiveDot = (props: any) => {
//   // const { cx, cy, payload, stroke } = props;
//   // if (!payload || !payload.isReal) return null;
//   // return (
//   //   <circle cx={cx} cy={cy} r={5} fill="#fff" strokeWidth={3} stroke={stroke} style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.4))' }} />
//   // );
// 
//   const { cx, cy, payload, stroke, stickySlot } = props;
//   if (!payload || payload.slot !== stickySlot) return null;
//   return (
//     <circle cx={cx} cy={cy} r={5} fill="#fff" strokeWidth={3} stroke={stroke} style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.4))' }} />
//   );
// 
// };
// 

// --- Inline Sparkline Component ---
const DonationSparkline = ({ data = [10, 25, 15, 40, 30, 60, 45, 80, 70, 95] }) => {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min;
  const width = 120;
  const height = 30;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className="relative w-[120px] h-[30px] flex items-center justify-center opacity-80 group-hover/segment:opacity-100 transition-opacity">
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id="spark-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <polygon points={areaPoints} fill="url(#spark-gradient)" />
        <polyline
          points={points}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />
        <circle cx={width} cy={height - ((data[data.length - 1] - min) / range) * height} r="3" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

const Donations1 = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const tableBodyRef = useRef<HTMLDivElement>(null);
  const emptyStateRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);

  const [showInsights, setShowInsights] = useState(true);
  const [isInsightsMounted, setIsInsightsMounted] = useState(true);

  // GSAP Flip State
  const [isChartExpanded, setIsChartExpanded] = useState(false);
  const chartBoxRef = useRef<HTMLDivElement>(null);
  const chartContentRef = useRef<HTMLDivElement>(null);
  const sparklineWrapperRef = useRef<HTMLDivElement>(null);
  const expandedOverlayRef = useRef<HTMLDivElement>(null);
  // fed up DIFF 2
  const periodSumRef = useRef<HTMLDivElement>(null);

  const [timeRange, setTimeRange] = useState<ChartTimeRange>('Total');
  const triggerContentRef = useRef<HTMLDivElement>(null);
  // Which real-anchor index currently "owns" the hover, per zoneMaps.
  const [stickySlot, setStickySlot] = useState<number | null>(null);
  const activeZoneMap = zoneMaps[timeRange];

  const handleChartMouseMove = (state: any) => {
    if (state && typeof state.activeTooltipIndex === 'number') {
      setStickySlot(activeZoneMap[state.activeTooltipIndex]);
    }
  };

  const handleChartMouseLeave = () => {
    setStickySlot(null);
  };

  const stickyPoint = stickySlot !== null ? chartDataSets[timeRange][stickySlot] : null;
  const isTooltipActive = stickyPoint !== null;



  const toggleChartExpansion = () => {
    if (!isChartExpanded) {
      // OPENING: Unmount trigger, mount modal, Flip.from
      if (triggerContentRef.current) {
        gsap.to(triggerContentRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
          onComplete: () => {
            const state = Flip.getState('[data-flip-id="total-raised-flip"]');
            setIsChartExpanded(true);
            
            requestAnimationFrame(() => {
              Flip.from(state, {
                targets: '[data-flip-id="total-raised-flip"]',
                duration: 0.5,
                ease: "power3.inOut",
                absolute: true,
                zIndex: 200,
                // onStart: () => {
                //   gsap.to(expandedOverlayRef.current, { autoAlpha: 1, duration: 0.4 });
                //   gsap.fromTo(chartContentRef.current, 
                //     { autoAlpha: 0, y: 15 }, 
                //     { autoAlpha: 1, y: 0, duration: 0.35, delay: 0.2, ease: "power2.out" }
                //   );
                // }

                // fed up DIFF 3
                onStart: () => {
                  gsap.to(expandedOverlayRef.current, { autoAlpha: 1, duration: 0.4 });
                  gsap.fromTo(chartContentRef.current, 
                    { autoAlpha: 0, y: 15 }, 
                    { autoAlpha: 1, y: 0, duration: 0.35, delay: 0.2, ease: "power2.out" }
                  );
                  gsap.fromTo(periodSumRef.current,
                    { autoAlpha: 0, y: 6 },
                    { autoAlpha: 1, y: 0, duration: 0.3, delay: 0.45, ease: "power2.out" }
                  );
                }
              });
            });
          }
        });
      }
    } else {
      // CLOSING: Fade out content, then Flip.fit the modal to the placeholder before unmounting
      gsap.to(chartContentRef.current, {
        autoAlpha: 0,
        duration: 0.15,
        ease: "power2.in",
        onComplete: () => {
          gsap.to(expandedOverlayRef.current, { autoAlpha: 0, duration: 0.4 });
          
          const modalNode = document.querySelector('.expanded-modal-flip');
          const placeholderNode = document.querySelector('.ribbon-placeholder-flip');
          
          if (modalNode && placeholderNode) {
            Flip.fit(modalNode, placeholderNode, {
              duration: 0.5,
              ease: "power3.inOut",
              absolute: true,
              onComplete: () => {
                setIsChartExpanded(false);
                
                requestAnimationFrame(() => {
                  if (triggerContentRef.current) {
                    gsap.fromTo(triggerContentRef.current,
                      { y: -15, opacity: 0 },
                      { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", clearProps: "all" }
                    );
                  }
                });
              }
            });
          } else {
            setIsChartExpanded(false);
          }
        }
      });
    }
  };

  const toggleInsights = () => {
    if (!showInsights) {
      setIsInsightsMounted(true);
      setShowInsights(true);
    } else {
      setShowInsights(false);
      setIsChartExpanded(false); // Close chart if open
    }
  };

  const [filters, setFilters] = useState<DonationFilters & { classification?: string }>({
    page: 1,
    limit: 50,
    search: "",
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [contextMenuDonation, setContextMenuDonation] = useState<any | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [sortField, setSortField] = useState<"date" | "donor">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const isSidebarCollapsed = useSyncExternalStore(
    sidebarCollapsedStore.subscribe,
    sidebarCollapsedStore.getSnapshot
  );
  
  const tableCols = isSidebarCollapsed
    ? "grid-cols-[40px_1.2fr_1.5fr_1fr_1fr_1fr_1.5fr_1fr_80px]"
    : "grid-cols-[40px_1.2fr_1.5fr_1fr_1fr_1fr_1.5fr_80px]";

  const bulkDockRef = useRef<HTMLDivElement>(null);
  const bulkPillRef = useRef<HTMLDivElement>(null);
  const contextDockRef = useRef<HTMLDivElement>(null);
  const contextPillRef = useRef<HTMLDivElement>(null);

  const showBulkDock = selectedIds.size > 0 && !contextMenuDonation;
  const showContextDock = Boolean(contextMenuDonation);
  const [isBulkDockMounted, setIsBulkDockMounted] = useState(false);
  const [isContextDockMounted, setIsContextDockMounted] = useState(false);

  const lastContextDonationRef = useRef<any | null>(null);
  if (contextMenuDonation) {
    lastContextDonationRef.current = contextMenuDonation;
  }
  const displayContextDonation = contextMenuDonation || lastContextDonationRef.current;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        (bulkDockRef.current && bulkDockRef.current.contains(target)) ||
        (contextDockRef.current && contextDockRef.current.contains(target))
      ) {
        return;
      }
      setContextMenuDonation(null);
    };

    const handleGlobalContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".donation-row")) {
        setContextMenuDonation(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("contextmenu", handleGlobalContextMenu);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("contextmenu", handleGlobalContextMenu);
    };
  }, []);

  const handleTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 5);
  };

  const handleDockItemHover = (
    e: React.MouseEvent<HTMLElement>,
    containerRef: React.RefObject<HTMLDivElement>,
    pillRef: React.RefObject<HTMLDivElement>
  ) => {
    if (!containerRef.current || !pillRef.current) return;
    const targetRect = e.currentTarget.getBoundingClientRect();
    const parentRect = containerRef.current.getBoundingClientRect();
    const left = targetRect.left - parentRect.left;
    const top = targetRect.top - parentRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    gsap.to(pillRef.current, {
      left,
      top,
      width,
      height,
      opacity: 1,
      scale: 1,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleDockMouseLeave = (pillRef: React.RefObject<HTMLDivElement>) => {
    if (!pillRef.current) return;
    gsap.to(pillRef.current, {
      opacity: 0,
      scale: 0.95,
      duration: 0.18,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const { data: donationsData, isLoading } = useQuery({
    queryKey: ["donations", filters],
    queryFn: async () => {
      const response = await donationApi.getAll(filters);
      return response?.data[0];
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: overview } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: async () => {
      const response = await dashboardApi.getOverview();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const donations = donationsData?.data || [];
  const totalCount = donationsData?.pagination?.total || 0;

  const sortedDonations = useMemo(() => {
    if (!donations || donations.length === 0) return [];
    return [...donations].sort((a: any, b: any) => {
      if (sortField === "donor") {
        const nameA = a.donorName || "Anonymous";
        const nameB = b.donorName || "Anonymous";
        if (sortOrder === "desc") return nameB.localeCompare(nameA);
        return nameA.localeCompare(nameB);
      } else {
        const dateA = new Date(a.receivedAt || 0).getTime();
        const dateB = new Date(b.receivedAt || 0).getTime();
        if (sortOrder === "desc") return dateB - dateA;
        return dateA - dateB;
      }
    });
  }, [donations, sortField, sortOrder]);

  const stats = useMemo(() => {
    return {
      totalAmount: overview?.donations?.totalAmount || 1245000,
      monthlyAmount: overview?.donations?.monthlyAmount || 85000,
      totalCount: overview?.donations?.totalCount || totalCount || 0,
      recurringCount: overview?.donations?.recurringCount || 142,
    };
  }, [overview, totalCount]);

  useLayoutEffect(() => {
    if (!isLoading && donations.length > 0 && tableBodyRef.current) {
      const rows = tableBodyRef.current.querySelectorAll(".donation-row");
      gsap.fromTo(
        rows,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: "power2.out", overwrite: "auto" }
      );
    } else if (!isLoading && donations.length === 0 && emptyStateRef.current) {
      const icon = emptyStateRef.current.querySelector(".empty-icon");
      const text = emptyStateRef.current.querySelectorAll("p");
      gsap.fromTo(icon, { scale: 0.8, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", overwrite: "auto" });
      gsap.fromTo(text, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, delay: 0.1, ease: "power2.out", overwrite: "auto" });
    }
  }, [donations, isLoading]);

  useLayoutEffect(() => {
    if (!ribbonRef.current) return;
    const container = ribbonRef.current;
    const segments = container.querySelectorAll(".ribbon-segment:not(.exclude-stagger)");

    if (showInsights) {
      gsap.set(container, { opacity: 0, scale: 0.98 });
      if (segments.length > 0) gsap.set(segments, { opacity: 0, y: 16, filter: "blur(6px)" });

      const tl = gsap.timeline({ overwrite: "auto" });
      tl.to(container, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" });
      if (segments.length > 0) {
        tl.to(segments, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.08, ease: "back.out(1.2)" }, "-=0.15");
      }
    } else {
      const tl = gsap.timeline({ overwrite: "auto", onComplete: () => setIsInsightsMounted(false) });
      if (segments.length > 0) {
        const reversedSegments = Array.from(segments).reverse();
        tl.to(reversedSegments, { opacity: 0, y: 16, filter: "blur(6px)", duration: 0.35, stagger: 0.06, ease: "power2.in" });
      }
      tl.to(container, { opacity: 0, scale: 0.98, duration: 0.25, ease: "power2.in" }, "-=0.15");
    }
  }, [showInsights]);

  // Rest of effects for Docks (same as before)
  useLayoutEffect(() => {
    if (showBulkDock) {
      setIsBulkDockMounted(true);
    } else if (bulkDockRef.current) {
      gsap.to(bulkDockRef.current, { opacity: 0, y: 20, scale: 0.95, xPercent: -50, duration: 0.25, ease: "power2.in", overwrite: "auto", onComplete: () => setIsBulkDockMounted(false) });
    } else {
      setIsBulkDockMounted(false);
    }
  }, [showBulkDock]);

  useLayoutEffect(() => {
    if (isBulkDockMounted && bulkDockRef.current && showBulkDock) {
      gsap.fromTo(bulkDockRef.current, { opacity: 0, y: 24, scale: 0.95, xPercent: -50 }, { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" });
    }
  }, [isBulkDockMounted, showBulkDock]);

  useLayoutEffect(() => {
    if (showContextDock) {
      setIsContextDockMounted(true);
    } else if (contextDockRef.current) {
      gsap.to(contextDockRef.current, { opacity: 0, y: 20, scale: 0.95, xPercent: -50, duration: 0.25, ease: "power2.in", overwrite: "auto", onComplete: () => setIsContextDockMounted(false) });
    } else {
      setIsContextDockMounted(false);
    }
  }, [showContextDock]);

  useLayoutEffect(() => {
    if (isContextDockMounted && contextDockRef.current && showContextDock) {
      gsap.fromTo(contextDockRef.current, { opacity: 0, y: 24, scale: 0.95, xPercent: -50 }, { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: 0.35, ease: "back.out(1.4)", overwrite: "auto" });
    }
  }, [isContextDockMounted, showContextDock]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (key: keyof DonationFilters | "classification", value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? undefined : value, page: 1 }));
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === donations.length && donations.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(donations.map((d: any) => d._id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleDelete = async (id: string) => {
    try {
      await donationApi.delete(id);
      toast({ title: t("common.deleted"), description: "Donation removed successfully." });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setContextMenuDonation(null);
    } catch (error) {
      toast({ title: "Error", description: "Could not delete donation", variant: "destructive" });
    }
  };

  const updateClassification = async (id: string, cls: string) => {
    try {
      await donationApi.update(id, { familyClassification: cls === 'general' ? null : [cls] });
      toast({ title: "Success", description: "Classification updated." });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      setContextMenuDonation(null);
    } catch (error) {
      toast({ title: "Error", description: "Could not update classification", variant: "destructive" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "received": return <Badge className="bg-success/10 text-success border-none shadow-none text-xs px-2 py-0.5 rounded-sm">Received</Badge>;
      case "pledged": return <Badge className="bg-warning/10 text-warning border-none shadow-none text-xs px-2 py-0.5 rounded-sm">Pledged</Badge>;
      case "processing": return <Badge className="bg-info/10 text-info border-none shadow-none text-xs px-2 py-0.5 rounded-sm">Processing</Badge>;
      default: return <Badge className="bg-muted text-muted-foreground border-none shadow-none text-xs px-2 py-0.5 rounded-sm capitalize">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    if (type === "monetary") return <Badge className="bg-primary/10 text-primary border-none shadow-none text-[10px] uppercase tracking-wider px-1.5 py-0 rounded-sm">Money</Badge>;
    if (type === "in_kind") return <Badge className="bg-accent/10 text-accent border-none shadow-none text-[10px] uppercase tracking-wider px-1.5 py-0 rounded-sm">In-Kind</Badge>;
    return null;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 }).format(amount);
  };

  const getReferenceLabel = (donation: any) => {
    const isChapa = isChapaDonation(donation);
    if (isChapa) return `DON-${String(donation?._id || "").slice(0, 8).toUpperCase()}`;
    return (donation?.donationReference || "").substring(0, 10).toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] max-w-[1600px] mx-auto bg-background selection:bg-primary/20 relative">
      
      {/* ── EXPANDED OVERLAY BACKDROP & MODAL ── */}
      <div 
        ref={expandedOverlayRef}
        className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-[150] opacity-0 invisible ${isChartExpanded ? '!visible pointer-events-auto' : 'pointer-events-none'}`}
        onClick={toggleChartExpansion}
      />

      {/* ── EXPANDED MODAL (Root Level to escape backdrop-filter) ── */}
      {isChartExpanded && (
        <div 
          data-flip-id="total-raised-flip"
          className="expanded-modal-flip fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-5xl h-[70vh] bg-card border border-border/50 rounded-3xl shadow-2xl flex flex-col z-[200] overflow-hidden"
        >
          <div ref={chartContentRef} className="flex flex-col w-full h-full opacity-0">
            <div className="relative z-10 p-8 pb-4 flex justify-between items-start border-b border-border/40 shrink-0 bg-card">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Total Raised
                </div>
                {/* <div className="flex items-baseline gap-1">
                  <span className="font-extrabold tabular-nums text-white leading-none tracking-tight text-4xl transition-all duration-300">
                    {formatCurrency(chartDataSets[timeRange].reduce((sum, item) => sum + item.amount + item.inKind, 0))}
                  </span>
                  <span className="text-sm text-muted-foreground font-semibold ml-2">in selected period</span>
                  </div> */}
                  {/* </div> */}
                {/* fed up DIFF 4 */}
              <div className="flex items-baseline gap-1">
                  <span className="font-extrabold tabular-nums text-white leading-none tracking-tight text-4xl">
                    {formatCurrency(stats.totalAmount)}
                  </span>
                  <span className="text-sm text-muted-foreground font-semibold ml-2">all time</span>
                </div>
                <div ref={periodSumRef} className="text-xs text-muted-foreground font-medium mt-2 opacity-0">
                  <span className="text-foreground/80 font-bold">{formatCurrency(periodTotal(timeRange))}</span> raised in {timeRange === 'Total' ? 'all recorded periods' : `the last ${timeRange}`}
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="flex bg-muted/40 p-1 rounded-xl border border-border/40">
                  {['1M', '3M', '6M', '1Y', 'Total'].map((range) => (
                    <button
                      key={range}
                      // onClick={(e) => { e.stopPropagation(); setTimeRange(range as ChartTimeRange); }}
                      onClick={(e) => { e.stopPropagation(); setTimeRange(range as ChartTimeRange); (null); }}
                      className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${timeRange === range ? 'bg-background text-foreground shadow-sm ring-1 ring-border/50' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
                <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleChartExpansion(); }} className="rounded-full hover:bg-muted text-muted-foreground bg-background/50 border border-border/30">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="flex-1 min-h-0 relative block p-8 bg-card">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/50 pointer-events-none" />
              <ResponsiveContainer width="100%" height="100%">
                {/* <AreaChart data={chartDataSets[timeRange]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}> */}
                {/* REVERTED TO BASIC RECHARTS GAP-FILLING ANIMATION AS REQUESTED */}
                {/* <AreaChart
                  data={chartDataSets[timeRange]}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  onMouseMove={handleChartMouseMove}
                  onMouseLeave={handleChartMouseLeave}
                > */}
                <AreaChart data={chartDataSets[timeRange]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorInKind" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <Tooltip 
                    content={<CustomTooltip />}
                    cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }}
                  />
                  {/* <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={1200} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#8b5cf6" />} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={1200} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#10b981" />} /> */}
                  {/* fed up DIFF 5 */}
                  {/* <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={500} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#8b5cf6" />} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={500} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#10b981" />} /> */}
                  {/* <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={500} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#8b5cf6" stickySlot={stickySlot} />} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={500} animationEasing="ease-in-out" activeDot={<CustomActiveDot stroke="#10b981" stickySlot={stickySlot} />} /> */}
                  <Area type="monotone" dataKey="inKind" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorInKind)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" isAnimationActive={true} animationDuration={800} animationEasing="ease-in-out" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}


      {/* ── HEADER ── */}
      <div className="flex-none px-8 pt-6 pb-4 space-y-5 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              Donations
              <Badge variant="secondary" className="font-mono text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-md">
                {totalCount} total
              </Badge>
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">Track monetary and in-kind contributions.</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleInsights} className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground">
              {showInsights ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />}
              {showInsights ? "Hide Metrics" : "Show Metrics"}
            </Button>
            <Button variant="outline" size="sm" className="h-9 px-3 rounded-lg border-border hover:bg-muted/50 text-xs font-medium">
              <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              Export
            </Button>
            <Button onClick={() => navigate("/dashboard/donations/new")} className="h-9 px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium shadow-sm">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Record Donation
            </Button>
          </div>
        </div>

        {/* ── IMPACT RIBBON (Donations Pulse) ── */}
        {isInsightsMounted && (
          <div className="pt-2 relative">
            <div ref={ribbonRef} className="flex overflow-visible items-stretch rounded-2xl border border-white/20 dark:border-white/10 bg-[#090d16]/95 backdrop-blur-xl shadow-[0_15px_40px_-10px_rgba(0,0,0,0.5)] w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              
              {/* FLIP TRIGGER ELEMENT: Total Raised */}
              <div className="relative group/segment flex items-center justify-between min-w-[280px] shrink-0 xl:shrink xl:flex-1 rounded-l-2xl exclude-stagger">
                
                {/* 1. CLOSED STATE (The Trigger) */}
                {!isChartExpanded && (
                  <div 
                    data-flip-id="total-raised-flip"
                    onClick={toggleChartExpansion}
                    className="absolute inset-0 z-10 flex items-center justify-between px-6 py-4 overflow-hidden cursor-pointer transition-colors hover:bg-white/5 rounded-l-2xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover/segment:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    
                    <div ref={triggerContentRef} className="relative z-10 w-full flex items-center justify-between">
                      <div className="transition-transform duration-500 ease-out group-hover/segment:translate-x-1">
                        <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold mb-1.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse group-hover/segment:shadow-[0_0_8px_2px_rgba(16,185,129,0.5)] transition-shadow" />
                          Total Raised
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="font-extrabold tabular-nums text-white leading-none tracking-tight transition-all duration-500 ease-out group-hover/segment:drop-shadow-[0_0_12px_rgba(255,255,255,0.3)] text-2xl">
                            {formatCurrency(stats.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 shrink-0 ml-4">
                        <DonationSparkline />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. PLACEHOLDER (Target for Flip.fit during close, and layout maintainer) */}
                <div className="ribbon-placeholder-flip w-full flex items-center justify-between px-6 py-4 opacity-0 pointer-events-none">
                  <div>
                    <div className="text-[10px] font-bold mb-1.5">Total Raised</div>
                    <div className="text-2xl font-extrabold">{formatCurrency(stats.totalAmount)}</div>
                  </div>
                  <div className="w-[120px] h-[30px]" />
                </div>
              </div>
<div className="w-px bg-white/10 my-3 shrink-0" />

              <div className="ribbon-segment group/segment relative flex flex-col justify-center px-6 py-4 min-w-[220px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-white/5">
                <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold mb-1.5">Monthly Velocity</div>
                <div className="flex items-end gap-2.5">
                  <span className="text-xl font-bold tabular-nums text-white leading-none">
                    {formatCurrency(stats.monthlyAmount)}
                  </span>
                  <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded flex items-center mb-0.5 border border-emerald-500/20">
                    <ChevronUp className="w-3 h-3 mr-0.5" /> 12.4%
                  </span>
                </div>
              </div>

              <div className="w-px bg-white/10 my-3 shrink-0" />

              <div className="ribbon-segment group/segment relative flex items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-white/5">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 group-hover/segment:text-white transition-colors shadow-sm">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-white/50 font-semibold mb-1">Transactions</div>
                  <div className="text-lg font-bold tabular-nums text-white leading-none">{stats.totalCount}</div>
                </div>
              </div>

              <div className="w-px bg-white/10 my-3 shrink-0" />

              <div className="ribbon-segment group/segment relative flex items-center gap-4 px-6 py-4 min-w-[200px] shrink-0 xl:shrink xl:flex-1 transition-colors hover:bg-white/5 rounded-r-2xl">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover/segment:scale-110 transition-transform duration-500 shadow-sm">
                  <RotateCcwIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-purple-400/70 font-semibold mb-1">Recurring Active</div>
                  <div className="text-lg font-bold tabular-nums text-white leading-none">{stats.recurringCount}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TOOLBAR (Notion Style) ── */}
        <div className="flex flex-wrap items-center gap-3 pt-2 pb-2 border-b border-border/40 relative z-10">
          <div className="relative group max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Filter by reference, donor..." 
              value={filters.search}
              onChange={handleSearch}
              className="pl-9 h-9 bg-transparent border-transparent hover:bg-muted/40 focus:bg-background focus:border-primary/30 focus:ring-4 focus:ring-primary/10 shadow-none rounded-lg text-sm transition-all"
            />
          </div>

          <div className="h-4 w-px bg-border mx-1" />

          <Select value={filters.status || "all"} onValueChange={(val) => handleFilterChange("status", val)}>
            <SelectTrigger className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 opacity-70" />
                <span>Status</span>
              </div>
            </SelectTrigger>
            <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
              <SelectItem value="all" className="rounded-lg cursor-pointer">All Statuses</SelectItem>
              <SelectItem value="received" className="rounded-lg cursor-pointer text-success focus:text-success">Received</SelectItem>
              <SelectItem value="pledged" className="rounded-lg cursor-pointer text-warning focus:text-warning">Pledged</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.donationType || "all"} onValueChange={(val) => handleFilterChange("donationType", val)}>
            <SelectTrigger className="h-9 w-auto gap-2 border-transparent hover:bg-muted/40 bg-transparent shadow-none px-3 focus:ring-0 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 opacity-70" />
                <span>Type</span>
              </div>
            </SelectTrigger>
            <SelectContent align="start" className="rounded-xl shadow-lg border-border/40">
              <SelectItem value="all" className="rounded-lg cursor-pointer">All Types</SelectItem>
              <SelectItem value="monetary" className="rounded-lg cursor-pointer">Monetary</SelectItem>
              <SelectItem value="in_kind" className="rounded-lg cursor-pointer">In-Kind</SelectItem>
            </SelectContent>
          </Select>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg ml-auto text-sm font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 mr-2" />
                More Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-4 rounded-2xl shadow-xl border-border/60">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-border/40">
                  <h4 className="text-sm font-semibold">Extended Filters</h4>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setFilters({ page: 1, limit: 50, search: "" })}
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" /> Reset
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Classification</label>
                  <Select value={filters.classification || "all"} onValueChange={(val) => handleFilterChange("classification", val)}>
                    <SelectTrigger className="h-8 text-xs rounded-lg border-border/40">
                      <SelectValue placeholder="Select classification" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40">
                      <SelectItem value="all">All Classifications</SelectItem>
                      <SelectItem value="orphan">Orphan</SelectItem>
                      <SelectItem value="disabled_disease">Disabled / Disease</SelectItem>
                      <SelectItem value="old_age">Old Age</SelectItem>
                      <SelectItem value="single_mother">Single Mother</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* ── TABLE VIEW ── */}
      <div className="px-8 pb-8 flex flex-col relative z-0" onClick={() => setContextMenuDonation(null)}>
        <div className={`min-w-[1000px] flex flex-col border border-border/40 rounded-2xl bg-card/30 shadow-sm overflow-hidden relative z-0 transition-all duration-300 ${showInsights ? "h-[360px]" : "h-[470px]"}`}>
          
          <div className={`absolute top-0 left-0 right-0 grid ${tableCols} items-center gap-4 py-3.5 px-4 text-[13px] font-semibold text-muted-foreground uppercase tracking-wider select-none z-20 transition-all duration-300 [clip-path:inset(0)] rounded-t-2xl ${
            isScrolled 
              ? "bg-background/60 backdrop-blur-xl border-b border-border/60 shadow-sm" 
              : "bg-card/25 backdrop-blur-md border-b border-transparent shadow-none"
          }`}>
            <div className="flex items-center justify-center">
              <Checkbox 
                checked={sortedDonations.length > 0 && selectedIds.size === sortedDonations.length} 
                onCheckedChange={toggleSelectAll}
                className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
            </div>
            <div>Reference</div>
            <div 
              onClick={() => { setSortField("donor"); setSortOrder(prev => sortField === "donor" && prev === "asc" ? "desc" : "asc"); }}
              className="flex items-center gap-1.5 group cursor-pointer hover:text-foreground transition-colors select-none"
            >
              <span>Donor</span>
              <div className="flex flex-col ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronUp className={`w-3 h-3 -mb-1 transition-opacity ${sortField === "donor" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
                <ChevronDown className={`w-3 h-3 transition-opacity ${sortField === "donor" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
              </div>
            </div>
            <div>Amount</div>
            <div>Type & Status</div>
            <div 
              onClick={() => { setSortField("date"); setSortOrder(prev => sortField === "date" && prev === "asc" ? "desc" : "asc"); }}
              className="flex items-center gap-1.5 group cursor-pointer hover:text-foreground transition-colors select-none"
            >
              <span>Date</span>
              <div className="flex flex-col ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronUp className={`w-3 h-3 -mb-1 transition-opacity ${sortField === "date" && sortOrder === "asc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
                <ChevronDown className={`w-3 h-3 transition-opacity ${sortField === "date" && sortOrder === "desc" ? "opacity-100 text-primary font-bold" : "opacity-30"}`} />
              </div>
            </div>
            <div>Classification</div>
            {isSidebarCollapsed && <div>Allocated To</div>}
            <div className="text-right">Actions</div>
          </div>

          <div 
            className="flex-1 h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-[48px] relative z-0 [mask-image:linear-gradient(to_bottom,transparent_0px,transparent_6px,black_42px)]" 
            data-lenis-prevent 
            ref={tableBodyRef} 
            onScroll={handleTableScroll}
          >
            <div className="flex flex-col relative z-0">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className={`grid ${tableCols} gap-4 py-3 px-4 border-b border-border/10`}>
                  <Skeleton className="w-4 h-4 rounded" />
                  <Skeleton className="h-4 w-24" />
                  <div className="flex items-center gap-2"><Skeleton className="w-6 h-6 rounded-full" /><Skeleton className="h-4 w-32" /></div>
                  <Skeleton className="h-4 w-20" />
                  <div className="flex flex-col gap-1"><Skeleton className="h-4 w-16 rounded-full" /><Skeleton className="h-4 w-20 rounded-full" /></div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-3/4" />
                  {isSidebarCollapsed && <Skeleton className="h-4 w-3/4" />}
                  <Skeleton className="h-8 w-8 rounded-md justify-self-end" />
                </div>
              ))
            ) : sortedDonations.length === 0 ? (
              <div className="py-20 text-center" ref={emptyStateRef}>
                <div className="empty-icon w-14 h-14 rounded-2xl bg-muted/50 border border-border/40 flex items-center justify-center mx-auto mb-5 shadow-sm">
                  <Search className="w-6 h-6 text-muted-foreground/60" />
                </div>
                <p className="text-sm font-semibold text-foreground">No donations found</p>
                <p className="text-xs text-muted-foreground mt-1.5 max-w-[250px] mx-auto">Try adjusting your filters, searching for a different term, or clearing existing filters.</p>
              </div>
            ) : (
              sortedDonations.map((donation: any) => (
                <div 
                  key={donation._id} 
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenuDonation(donation); setSelectedIds(new Set()); }}
                  className={`donation-row group grid ${tableCols} items-center gap-4 py-2.5 px-4 border-b border-border/20 hover:bg-card hover:-translate-y-[2px] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:z-10 relative z-0 transition-all duration-300 ease-out cursor-pointer text-sm ${(selectedIds.has(donation._id) || contextMenuDonation?._id === donation._id) ? "bg-primary/5 hover:bg-primary/10 border-primary/30" : ""}`}
                  onClick={() => { setContextMenuDonation(null); navigate(`/dashboard/donations/${donation._id}`); }}
                >
                  <div className="flex items-center justify-center" onClick={e => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.has(donation._id)}
                      onCheckedChange={() => toggleSelect(donation._id)}
                      className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary opacity-0 group-hover:opacity-100 data-[state=checked]:opacity-100 transition-opacity"
                    />
                  </div>
                  
                  <div className="font-mono text-xs font-semibold text-muted-foreground">
                    {getReferenceLabel(donation)}
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0 pr-4">
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border/40">
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <span className="font-medium text-foreground truncate block">{donation.donorName || "Anonymous"}</span>
                  </div>

                  <div className="font-bold text-foreground">
                    {donation.donationType === "monetary" ? formatCurrency(Number(donation.amount || 0)) : "—"}
                  </div>

                  <div className="flex flex-col gap-1.5 items-start">
                    {getTypeBadge(donation.donationType)}
                    {getStatusBadge(donation.status)}
                  </div>

                  <div className="text-muted-foreground text-xs flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 opacity-50" />
                    {new Date(donation.receivedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {donation.familyClassification ? (
                      <FamilyClassificationBadge classification={donation.familyClassification} t={t} short />
                    ) : (
                      <span className="text-xs text-muted-foreground italic opacity-70">None</span>
                    )}
                  </div>

                  {isSidebarCollapsed && (
                    <div className="truncate text-xs text-muted-foreground pr-2">
                      {donation.family ? <span className="font-medium text-foreground">{donation.family.familyName} (Family)</span> :
                       donation.event ? <span className="font-medium text-foreground">{donation.event.title} (Campaign)</span> :
                       donation.beneficiary ? <span className="font-medium text-foreground">{donation.beneficiary.fullName} (Beneficiary)</span> :
                       <span className="italic opacity-70">General Fund</span>}
                    </div>
                  )}

                  <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-md hover:bg-background shadow-sm border border-transparent hover:border-border transition-all">
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border-border/40 p-1">
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/donations/${donation._id}`)} className="rounded-lg cursor-pointer py-2">
                          <Eye className="mr-2 h-4 w-4 opacity-70" /> View Receipt
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/donations/edit/${donation._id}`)} className="rounded-lg cursor-pointer py-2">
                          <Edit2 className="mr-2 h-4 w-4 opacity-70" /> Edit Record
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border/40 my-1" />
                        <DropdownMenuItem onClick={() => handleDelete(donation._id)} className="rounded-lg cursor-pointer py-2 text-destructive focus:text-destructive focus:bg-destructive/10">
                          <Trash2 className="mr-2 h-4 w-4 opacity-70" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            )}
            </div>
          </div>
        </div>
      </div>

      {/* ── FLOATING BULK DOCK ── */}
      {isBulkDockMounted && (
        <div 
          ref={bulkDockRef}
          onMouseLeave={() => handleDockMouseLeave(bulkPillRef)}
          className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[90vw]"
        >
          <div ref={bulkPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />

          <span 
            onMouseEnter={() => handleDockMouseLeave(bulkPillRef)}
            className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 cursor-default select-none"
          >
            {selectedIds.size} selected
          </span>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button 
            size="sm" 
            variant="ghost" 
            onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" /> Export Selected
          </Button>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setSelectedIds(new Set())} 
            onMouseEnter={(e) => handleDockItemHover(e, bulkDockRef, bulkPillRef)}
            className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* ── RIGHT-CLICK CONTEXT DOCK (Single Donation) ── */}
      {isContextDockMounted && displayContextDonation && (
        <div 
          ref={contextDockRef}
          onMouseLeave={() => handleDockMouseLeave(contextPillRef)}
          className="fixed bottom-6 left-1/2 z-[100] bg-background/75 text-foreground px-4 py-2 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex items-center gap-2.5 border border-border/60 backdrop-blur-xl ring-1 ring-white/10 w-max max-w-[90vw]"
        >
          <div ref={contextPillRef} className="absolute bg-muted/80 backdrop-blur-md rounded-full pointer-events-none opacity-0 z-0 shadow-sm border border-border/40" />

          <span 
            onMouseEnter={() => handleDockMouseLeave(contextPillRef)}
            className="relative z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 flex items-center max-w-[160px] truncate cursor-default select-none"
          >
            {getReferenceLabel(displayContextDonation)}
          </span>
          <div className="h-4 w-px bg-border/60 relative z-10" />
          
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => navigate(`/dashboard/donations/${displayContextDonation._id}`)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Eye className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> View Receipt
          </Button>
          
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => navigate(`/dashboard/donations/edit/${displayContextDonation._id}`)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
          >
            <Edit2 className="w-3.5 h-3.5 mr-1.5 text-orange-500" /> Edit
          </Button>

          {/* Classification Action with Sub-Menu */}
          <div className="relative group/class-btn">
            <Button 
              size="sm" 
              variant="ghost" 
              onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
              className="relative z-10 h-8 text-xs text-foreground hover:bg-transparent rounded-full font-medium"
            >
              <Tag className="w-3.5 h-3.5 mr-1.5 text-indigo-500" /> Classify
            </Button>
            
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-[150px] opacity-0 invisible group-hover/class-btn:opacity-100 group-hover/class-btn:visible transition-all duration-300 translate-y-2 group-hover/class-btn:translate-y-0 bg-background/95 backdrop-blur-xl border border-border/60 shadow-xl rounded-2xl p-1.5 flex flex-col z-[101]">
              <Button variant="ghost" size="sm" onClick={() => updateClassification(displayContextDonation._id, 'orphan')} className="h-8 justify-start text-xs rounded-xl hover:bg-blue-500/10 hover:text-blue-500"><Baby className="w-3.5 h-3.5 mr-2" /> Orphan</Button>
              <Button variant="ghost" size="sm" onClick={() => updateClassification(displayContextDonation._id, 'disabled_disease')} className="h-8 justify-start text-xs rounded-xl hover:bg-pink-500/10 hover:text-pink-500"><Heart className="w-3.5 h-3.5 mr-2" /> Disabled</Button>
              <Button variant="ghost" size="sm" onClick={() => updateClassification(displayContextDonation._id, 'old_age')} className="h-8 justify-start text-xs rounded-xl hover:bg-purple-500/10 hover:text-purple-500"><Accessibility className="w-3.5 h-3.5 mr-2" /> Elderly</Button>
              <Button variant="ghost" size="sm" onClick={() => updateClassification(displayContextDonation._id, 'single_mother')} className="h-8 justify-start text-xs rounded-xl hover:bg-amber-500/10 hover:text-amber-500"><Home className="w-3.5 h-3.5 mr-2" /> Single Mother</Button>
              <Button variant="ghost" size="sm" onClick={() => updateClassification(displayContextDonation._id, 'general')} className="h-8 justify-start text-xs rounded-xl hover:bg-slate-500/10 hover:text-slate-500"><Globe className="w-3.5 h-3.5 mr-2" /> General</Button>
            </div>
          </div>
          
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => handleDelete(displayContextDonation._id)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 text-xs text-destructive hover:bg-transparent hover:text-destructive rounded-full font-medium"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
          </Button>

          <div className="h-4 w-px bg-border/60 relative z-10" />
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setContextMenuDonation(null)} 
            onMouseEnter={(e) => handleDockItemHover(e, contextDockRef, contextPillRef)}
            className="relative z-10 h-8 w-8 p-0 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

    </div>
  );
};

export default Donations1;
