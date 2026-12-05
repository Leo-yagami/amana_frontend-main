import React from "react";
import { FamilyFilters } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RotateCcw,
  Baby,
  Heart,
  Accessibility,
  Home,
  Building2,
  Users,
  MapPin,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { countActiveExtendedFilters } from "@/utils/familyFilters";

interface FamilyMoreFiltersContentProps {
  filters: FamilyFilters;
  onFilterChange: (key: keyof FamilyFilters, val: any) => void;
  onReset: () => void;
  onClose?: () => void;
  t?: (key: string) => string;
}

const CLASSIFICATION_OPTIONS = [
  {
    key: "orphan",
    label: "Orphan",
    icon: Baby,
    activeClasses: "bg-blue-500/15 border-blue-500/40 text-blue-600 dark:text-blue-400 font-semibold shadow-xs",
  },
  {
    key: "disabled_disease",
    label: "Disabled / Illness",
    icon: Heart,
    activeClasses: "bg-pink-500/15 border-pink-500/40 text-pink-600 dark:text-pink-400 font-semibold shadow-xs",
  },
  {
    key: "old_age",
    label: "Elderly",
    icon: Accessibility,
    activeClasses: "bg-purple-500/15 border-purple-500/40 text-purple-600 dark:text-purple-400 font-semibold shadow-xs",
  },
  {
    key: "single_mother",
    label: "Single Mother",
    icon: Home,
    activeClasses: "bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 font-semibold shadow-xs",
  },
];

const SIZE_OPTIONS: Array<{ key: "all" | "small" | "medium" | "large"; label: string; desc: string }> = [
  { key: "all", label: "All", desc: "Any size" },
  { key: "small", label: "1–3", desc: "Small" },
  { key: "medium", label: "4–6", desc: "Medium" },
  { key: "large", label: "7+", desc: "Large" },
];

export const FamilyMoreFiltersContent: React.FC<FamilyMoreFiltersContentProps> = ({
  filters,
  onFilterChange,
  onReset,
  onClose,
}) => {
  const activeCount = countActiveExtendedFilters(filters);

  return (
    <div className="space-y-4 text-left">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold text-foreground">Extended Filters</h4>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <RotateCcw className="w-3 h-3 mr-1" /> Reset All
        </Button>
      </div>

      {/* Classification Pills */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-primary" />
          Family Classification
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CLASSIFICATION_OPTIONS.map(({ key, label, icon: Icon, activeClasses }) => {
            const isSelected = filters.classification === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onFilterChange("classification", isSelected ? undefined : key)
                }
                className={cn(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs text-left active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  isSelected
                    ? activeClasses
                    : "border-border/60 bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate flex-1">{label}</span>
                {isSelected && <Check className="w-3 h-3 shrink-0 ml-auto" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Housing Status */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-primary" />
          Housing Status
        </label>
        <Select
          value={filters.housingStatus || "all"}
          onValueChange={(val) => onFilterChange("housingStatus", val === "all" ? undefined : val)}
        >
          <SelectTrigger className="h-9 rounded-xl border-border/60 bg-muted/20 text-xs shadow-xs focus:ring-1">
            <SelectValue placeholder="All Housing Types" />
          </SelectTrigger>
          <SelectContent className="rounded-xl shadow-lg border-border/60 text-xs">
            <SelectItem value="all">All Housing Types</SelectItem>
            <SelectItem value="rent">Rented Household</SelectItem>
            <SelectItem value="own">Self Owned</SelectItem>
            <SelectItem value="sublet">Sublet / Shared</SelectItem>
            <SelectItem value="other">Informal / Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Location (Sub-city / Woreda) */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5" htmlFor="filter-subcity">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          Sub-city / Woreda / Landmark
        </label>
        <Input
          id="filter-subcity"
          placeholder="e.g. Bole, Kirkos, Woreda 03..."
          value={filters.subCity || ""}
          onChange={(e) => onFilterChange("subCity", e.target.value || undefined)}
          className="h-9 text-xs rounded-xl border-border/60 bg-muted/20 focus-visible:ring-1"
        />
      </div>

      {/* Household Size Presets */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-primary" />
          Household Size
        </label>
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-muted/30 border border-border/50">
          {SIZE_OPTIONS.map(({ key, label, desc }) => {
            const isSelected = (filters.familySizeRange || "all") === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onFilterChange("familySizeRange", key === "all" ? undefined : key)
                }
                className={cn(
                  "py-1 px-1.5 rounded-lg text-xs font-medium text-center active:scale-[0.97] transition-[background-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  isSelected
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title={desc}
              >
                <div>{label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Close button on mobile if provided */}
      {onClose && (
        <Button
          onClick={onClose}
          className="w-full h-10 rounded-xl mt-2 text-xs font-semibold"
        >
          Apply Filters
        </Button>
      )}
    </div>
  );
};

export default FamilyMoreFiltersContent;
