import * as React from "react";
import { WifiOff, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface OfflineBannerProps {
  isOnline: boolean;
  wasOffline?: boolean;
  onRetry?: () => void;
  className?: string;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isOnline,
  wasOffline = false,
  onRetry,
  className,
}) => {
  if (isOnline && !wasOffline) return null;

  if (isOnline && wasOffline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm animate-in fade-in duration-200",
          className
        )}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
          <span>Connection restored! You are back online.</span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex items-center justify-between p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm animate-in fade-in duration-200",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0 animate-pulse" />
        <div>
          <span className="font-medium">You are offline.</span>{" "}
          <span className="text-muted-foreground hidden sm:inline">
            Your draft is safely stored on this device and won't be lost.
          </span>
        </div>
      </div>

      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="h-7 text-xs gap-1.5 flex-shrink-0 bg-background/50 hover:bg-background"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
};
