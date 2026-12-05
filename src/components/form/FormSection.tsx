import * as React from "react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormSectionProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  icon,
  collapsible = false,
  defaultOpen = true,
  badge,
  className,
  contentClassName,
  children,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);

  return (
    <Card
      className={cn(
        "rounded-2xl border border-border/60 dark:border-border/40 bg-card/75 dark:bg-card/60 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.25)] text-card-foreground transition-[background-color,border-color,box-shadow] duration-200 ease-out",
        className
      )}
    >
      <CardHeader
        className={cn(
          "p-4 sm:p-5",
          collapsible && "cursor-pointer select-none hover:bg-muted/30 transition-colors duration-150 ease-out"
        )}
        onClick={collapsible ? () => setIsOpen((prev) => !prev) : undefined}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            {icon && (
              <div className="p-2 sm:p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary flex-shrink-0 backdrop-blur-sm">
                {icon}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base sm:text-lg font-semibold tracking-tight min-w-0 flex items-center gap-2">
                <span className="truncate">{title}</span>
                {badge && <span className="flex-shrink-0">{badge}</span>}
              </CardTitle>
              {description && (
                <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">
                  {description}
                </CardDescription>
              )}
            </div>
          </div>

          {collapsible && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen((prev) => !prev);
              }}
              className="h-8 w-8 rounded-full flex-shrink-0 text-muted-foreground hover:text-foreground active:scale-[0.97] transition-[transform,background-color,color] duration-150 ease-out"
              aria-expanded={isOpen}
              aria-label={isOpen ? "Collapse section" : "Expand section"}
            >
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  isOpen && "rotate-180"
                )}
              />
            </Button>
          )}
        </div>
      </CardHeader>

      {(!collapsible || isOpen) && (
        <CardContent
          className={cn(
            "p-4 sm:p-5 pt-0 sm:pt-0 space-y-4",
            collapsible && "animate-in fade-in-0 duration-150",
            contentClassName
          )}
        >
          {children}
        </CardContent>
      )}
    </Card>
  );
};
