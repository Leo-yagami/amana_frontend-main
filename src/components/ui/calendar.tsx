import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  quickNav?: boolean;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  quickNav = true,
  fromYear = 2020,
  toYear = new Date().getFullYear(),
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  ...props
}: CalendarProps) {
  const [internalMonth, setInternalMonth] = React.useState<Date>(
    () => controlledMonth ?? defaultMonth ?? new Date()
  );
  const [view, setView] = React.useState<"days" | "months" | "years">("days");

  const activeMonth = controlledMonth ?? internalMonth;
  const setMonth = React.useCallback(
    (next: Date) => {
      if (!controlledMonth) setInternalMonth(next);
      onMonthChange?.(next);
    },
    [controlledMonth, onMonthChange]
  );

  const years = React.useMemo(() => {
    const list: number[] = [];
    for (let y = toYear; y >= fromYear; y--) list.push(y);
    return list;
  }, [fromYear, toYear]);

  if (quickNav && view === "years") {
    return (
      <div className={cn("p-3 select-none min-w-[264px]", className)}>
        <div className="mb-3 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => setView("months")}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-medium text-foreground hover:bg-muted/60 transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5 opacity-70" />
            <span>Back to months</span>
          </button>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {fromYear}–{toYear}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {years.map((y) => {
            const active = activeMonth.getFullYear() === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => {
                  setMonth(new Date(y, activeMonth.getMonth(), 1));
                  setView("months");
                }}
                className={cn(
                  "h-9 rounded-lg text-xs font-medium tabular-nums transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]",
                  active
                    ? "bg-[#0D9488] text-white"
                    : "bg-muted/40 text-foreground hover:bg-muted"
                )}
              >
                {y}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (quickNav && view === "months") {
    const year = activeMonth.getFullYear();
    return (
      <div className={cn("p-3 select-none min-w-[264px]", className)}>
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous year"
            onClick={() => setMonth(new Date(Math.max(fromYear, year - 1), activeMonth.getMonth(), 1))}
            disabled={year <= fromYear}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView("years")}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-medium text-foreground hover:bg-muted/60 transition-colors tabular-nums"
          >
            <span>{year}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-60" />
          </button>
          <button
            type="button"
            aria-label="Next year"
            onClick={() => setMonth(new Date(Math.min(toYear, year + 1), activeMonth.getMonth(), 1))}
            disabled={year >= toYear}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {MONTHS.map((label, mIdx) => {
            const active = activeMonth.getMonth() === mIdx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setMonth(new Date(year, mIdx, 1));
                  setView("days");
                }}
                className={cn(
                  "h-9 rounded-lg text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]",
                  active
                    ? "bg-[#0D9488] text-white"
                    : "bg-muted/40 text-foreground hover:bg-muted"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      month={activeMonth}
      onMonthChange={setMonth}
      className={cn("p-3 select-none", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-7 w-7 rounded-lg border border-border/50 bg-transparent p-0 text-muted-foreground opacity-80 hover:opacity-100 hover:bg-muted/60 hover:text-foreground",
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell: "text-muted-foreground rounded-md w-9 grow font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 grow text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-[#0D9488]/10 [&:has([aria-selected])]:bg-[#0D9488]/15 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(buttonVariants({ variant: "ghost" }), "h-9 w-full p-0 font-normal aria-selected:opacity-100"),
        day_range_end: "day-range-end",
        day_selected:
          "bg-[#0D9488] text-white hover:bg-[#0D9488] hover:text-white focus:bg-[#0D9488] focus:text-white",
        day_today: "bg-muted/80 text-foreground font-semibold",
        day_outside:
          "day-outside text-muted-foreground opacity-50 aria-selected:bg-[#0D9488]/10 aria-selected:text-muted-foreground aria-selected:opacity-40",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle: "aria-selected:bg-[#0D9488]/15 aria-selected:text-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ..._props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ..._props }) => <ChevronRight className="h-4 w-4" />,
        ...(quickNav
          ? {
              CaptionLabel: ({ displayMonth }) => (
                <button
                  type="button"
                  onClick={() => {
                    setMonth(displayMonth);
                    setView("months");
                  }}
                  title="Jump to month or year"
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150"
                >
                  <span>
                    {displayMonth.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              ),
            }
          : {}),
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
