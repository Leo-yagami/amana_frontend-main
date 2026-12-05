// import * as React from "react";
// import { useIsMobile } from "@/hooks/use-mobile";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import {
//   Drawer,
//   DrawerContent,
//   DrawerHeader,
//   DrawerTitle,
//   DrawerDescription,
// } from "@/components/ui/drawer";
// import { X } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";

// export interface ResponsiveModalProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   title: React.ReactNode;
//   description?: React.ReactNode;
//   children: React.ReactNode;
//   className?: string;
//   maxWidthClass?: string; // e.g. "max-w-xl", "max-w-2xl", "max-w-3xl"
// }

// export const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
//   open,
//   onOpenChange,
//   title,
//   description,
//   children,
//   className,
//   maxWidthClass = "max-w-2xl",
// }) => {
//   const isMobile = useIsMobile();

//   // On Mobile: Vaul bottom Drawer with pull-to-dismiss & accessible header
//   if (isMobile) {
//     return (
//       <Drawer open={open} onOpenChange={onOpenChange}>
//         <DrawerContent
//           className={cn(
//             "max-h-[92vh] flex flex-col focus:outline-none rounded-t-[24px] border-t border-border/60 bg-background/90 dark:bg-background/85 backdrop-blur-2xl shadow-2xl",
//             className
//           )}
//           data-lenis-prevent
//         >
//           <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-border/40">
//             <div className="flex-1 min-w-0 pr-2">
//               <DrawerTitle className="text-base font-semibold truncate text-left">
//                 {title}
//               </DrawerTitle>
//               {description && (
//                 <DrawerDescription className="text-xs text-muted-foreground truncate text-left">
//                   {description}
//                 </DrawerDescription>
//               )}
//             </div>
//             <Button
//               type="button"
//               variant="plain"
//               size="icon"
//               className="form-btn-ghost h-9 w-9 rounded-full shrink-0"
//               onClick={() => onOpenChange(false)}
//               aria-label="Close sheet"
//             >
//               <X className="h-4 w-4" />
//             </Button>
//           </div>

//           <div
//             className="overflow-y-auto px-4 pt-3 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] flex-1 overscroll-contain"
//             data-lenis-prevent
//           >
//             {children}
//           </div>
//         </DrawerContent>
//       </Drawer>
//     );
//   }

//   // On Desktop: Centered Radix Dialog with smooth backdrop
//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent
//         className={cn(
//           "max-h-[90svh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl border border-border/60 dark:border-border/40 bg-background/95 dark:bg-background/85 backdrop-blur-2xl shadow-2xl",
//           maxWidthClass,
//           className
//         )}
//         data-lenis-prevent
//       >
//         <DialogHeader className="px-6 pt-5 pb-4 pr-12 border-b border-border/50 text-left">
//           <DialogTitle className="text-lg font-semibold flex items-center gap-2.5">
//             {title}
//           </DialogTitle>
//           {description && (
//             <DialogDescription className="text-sm text-muted-foreground mt-1 leading-relaxed">
//               {description}
//             </DialogDescription>
//           )}
//         </DialogHeader>

//         <div
//           className="overflow-y-auto px-6 py-5 flex-1 max-h-[calc(90svh-110px)] overscroll-contain"
//           data-lenis-prevent
//         >
//           {children}
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

import * as React from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ResponsiveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  maxWidthClass?: string; // e.g. "max-w-xl", "max-w-2xl", "max-w-3xl"
}

// Opening should never focus a field: the keyboard would pop up and resize
// the viewport halfway through the slide/zoom animation.
const preventAutoFocus = (e: Event) => e.preventDefault();

export const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  maxWidthClass = "max-w-2xl",
}) => {
  const isMobile = useIsMobile();

  // On Mobile: Vaul bottom Drawer with pull-to-dismiss & accessible header
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent
          onOpenAutoFocus={preventAutoFocus}
          className={cn(
            // Solid surface + own compositor layer. No backdrop-filter on an element Vaul translates.
            "max-h-[92dvh] flex flex-col focus:outline-none rounded-t-[24px] border-t border-border/60 bg-background shadow-2xl will-change-transform",
            className
          )}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-border/40 shrink-0">
            <div className="flex-1 min-w-0 pr-2">
              <DrawerTitle className="text-base font-semibold truncate text-left">
                {title}
              </DrawerTitle>
              {description && (
                <DrawerDescription className="text-xs text-muted-foreground truncate text-left">
                  {description}
                </DrawerDescription>
              )}
            </div>
            <Button
              type="button"
              variant="plain"
              size="icon"
              className="form-btn-ghost h-9 w-9 rounded-full shrink-0"
              onClick={() => onOpenChange(false)}
              aria-label="Close sheet"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div
            className="overflow-y-auto px-4 pt-3 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] flex-1 min-h-0 overscroll-contain"
            data-lenis-prevent
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  // On Desktop: Centered Radix Dialog
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={preventAutoFocus}
        className={cn(
          "max-h-[90svh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl border border-border/60 dark:border-border/40 bg-background shadow-2xl",
          maxWidthClass,
          className
        )}
        data-lenis-prevent
      >
        <DialogHeader className="px-6 pt-5 pb-4 pr-12 border-b border-border/50 text-left shrink-0">
          <DialogTitle className="text-lg font-semibold flex items-center gap-2.5">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <div
          className="overflow-y-auto px-6 py-5 flex-1 min-h-0 max-h-[calc(90svh-110px)] overscroll-contain"
          data-lenis-prevent
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
};