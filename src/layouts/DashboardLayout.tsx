// import { Outlet } from "react-router-dom";
// import DashboardSidebar from "@/components/dashboard/DashboardSidebar2";
// import DashboardHeader from "@/components/dashboard/DashboardHeader2";
// import { useState, useEffect, Suspense } from "react";
// import { cn } from "@/lib/utils";
// import { Skeleton } from "@/components/ui/skeleton";
// import { mobileSidebarStore } from "@/lib/sidebarStore";

// const DashboardLayout = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   // Sync mobile open state to mobileSidebarStore so components like KineticDialBead can react
//   useEffect(() => {
//     mobileSidebarStore.setOpen(sidebarOpen);
//     return () => {
//       mobileSidebarStore.setOpen(false);
//     };
//   }, [sidebarOpen]);

//   // Automatically close mobile sidebar on breakpoint change to desktop (>= 1024px)
//   useEffect(() => {
//     const mql = window.matchMedia("(min-width: 1024px)");
//     const handleMediaChange = (e: MediaQueryListEvent | MediaQueryList) => {
//       if (e.matches && sidebarOpen) {
//         setSidebarOpen(false);
//       }
//     };
//     mql.addEventListener("change", handleMediaChange);
//     return () => mql.removeEventListener("change", handleMediaChange);
//   }, [sidebarOpen]);

//   return (
//     <div className="h-svh bg-background flex overflow-hidden max-w-full">
//       {/* Mobile Overlay */}
//       {sidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black/60 backdrop-blur-md z-[45] lg:hidden animate-in fade-in-0 duration-300"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       {/* Sidebar */}
//       <div
//         className={cn(
//           "fixed inset-y-0 left-0 z-50 lg:static lg:h-full lg:z-40 transition-transform duration-300 ease-out shrink-0",
//           sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
//         )}
//       >
//         <DashboardSidebar onClose={() => setSidebarOpen(false)} />
//       </div>

//       {/* Main Content */}
//       <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
//         <DashboardHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
//         <main
//           data-lenis-prevent
//           className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 [scrollbar-gutter:stable]"
//         >
//           <Suspense fallback={<PageSkeleton />}>
//             <Outlet />
//           </Suspense>
//         </main>
//       </div>
//     </div>
//   );
// };

// const PageSkeleton = () => (
//   <div className="h-full w-full flex items-center justify-center min-h-[60svh]">
//     <div className="flex flex-col items-center gap-2 text-muted-foreground">
//       <div className="w-8 h-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
//     </div>
//   </div>
// );

// export default DashboardLayout;


import { Outlet } from "react-router-dom";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar2";
import DashboardHeader from "@/components/dashboard/DashboardHeader2";
import { useState, useEffect, Suspense } from "react";
import { cn } from "@/lib/utils";
import { mobileSidebarStore } from "@/lib/sidebarStore";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync mobile open state to mobileSidebarStore so components like KineticDialBead can react
  useEffect(() => {
    mobileSidebarStore.setOpen(sidebarOpen);
    return () => {
      mobileSidebarStore.setOpen(false);
    };
  }, [sidebarOpen]);

  // Automatically close mobile sidebar on breakpoint change to desktop (>= 1024px)
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    mql.addEventListener("change", handleMediaChange);
    return () => mql.removeEventListener("change", handleMediaChange);
  }, [sidebarOpen]);

  return (
    // dash-frame: black on desktop (the bezel). No bg-background here any more.
    <div className="dash-frame h-svh flex overflow-hidden max-w-full">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[45] lg:hidden animate-in fade-in-0 duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 lg:static lg:h-full lg:z-40 transition-transform duration-300 ease-out shrink-0",
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <DashboardSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content — the rounded "screen" card on desktop, plain full-bleed on mobile */}
      {/* <div className="dash-screen flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-background"> */}
      <div className="dash-screen flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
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

export default DashboardLayout;