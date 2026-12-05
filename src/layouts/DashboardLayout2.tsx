/**
 * DashboardLayout2 — "Seamless Boundary Layout"
 *
 * Architecture:
 * · Master Frame (.dash2-frame): Fixed viewport obsidian chassis (#07080b)
 * · Left Rail (.dash2-rail): 56px slim icon-only column with transparent background
 * · Content Screen (.dash2-screen): Floating rounded card with uniform 24px
 *   border radius on all 4 corners, bordered with subtle specular sheen and
 *   inset by 8px bezel so the chassis wraps seamlessly around top and bottom!
 * · Breakpoint: Desktop icon rail active on >= 768px (tablets & desktops),
 *   mobile slide-in drawer on < 768px.
 */

import { Outlet } from "react-router-dom";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar2";
import DashboardHeader  from "@/components/dashboard/DashboardHeader2";
import { useState, useEffect, Suspense } from "react";
import { cn } from "@/lib/utils";
import { mobileSidebarStore } from "@/lib/sidebarStore";
import "@/components/dashboard/dashboard-seamless.css";

const DashboardLayout2 = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* Sync mobile state to store so other components (e.g. KineticDialBead) react */
  useEffect(() => {
    mobileSidebarStore.setOpen(sidebarOpen);
    return () => { mobileSidebarStore.setOpen(false); };
  }, [sidebarOpen]);

  /* Auto-close on breakpoint flip to desktop (>= 768px) */
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches && sidebarOpen) setSidebarOpen(false);
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [sidebarOpen]);

  return (
    <div className="dash2-frame h-svh flex overflow-hidden max-w-full">
      {/* Mobile scrim (< 768px) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[45] md:hidden animate-in fade-in-0 duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Rail / sidebar: always visible on >= 768px */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 md:static md:h-full md:z-40 transition-transform duration-300 ease-out shrink-0",
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0",
        )}
      >
        <DashboardSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/*
        dash2-screen: Floating rounded content card.
        Uniform 24px border radius on ALL 4 corners.
        Surrounded seamlessly by the dark lacquer frame.
      */}
      <div className="dash2-screen flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        <DashboardHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main
          data-lenis-prevent
          className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 [scrollbar-gutter:stable]"
        >
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

const PageSkeleton = () => (
  <div className="h-full w-full flex items-center justify-center min-h-[60svh]">
    <div className="flex flex-col items-center gap-2 text-muted-foreground">
      <div className="w-8 h-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  </div>
);

export default DashboardLayout2;
