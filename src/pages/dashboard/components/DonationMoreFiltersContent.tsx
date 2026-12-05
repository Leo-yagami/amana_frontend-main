import React from "react";
import { DonationFilters } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  RotateCcw,
  Baby,
  Heart,
  Accessibility,
  Home,
  Users,
  Check,
  CreditCard,
  Smartphone,
  Building,
  Banknote,
  DollarSign,
  Coins,
  Calendar,
  Landmark,
  CheckCircle2,
  Clock,
  Receipt,
  Tag,
  Archive,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { countActiveDonationExtendedFilters } from "@/utils/donationFilters";

interface DonationMoreFiltersContentProps {
  filters: DonationFilters;
  onFilterChange: (key: keyof DonationFilters, val: any) => void;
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

const PAYMENT_METHODS = [
  { key: "chapa", label: "Chapa", icon: CreditCard },
  { key: "telebirr", label: "Telebirr", icon: Smartphone },
  { key: "cbe_birr", label: "CBE Birr", icon: Building },
  { key: "cash", label: "Cash / Manual", icon: Banknote },
];

const AMOUNT_PRESETS = [
  { key: "under_1k", label: "< 1,000", desc: "Small donations" },
  { key: "1k_5k", label: "1k–5k", desc: "Standard support" },
  { key: "5k_25k", label: "5k–25k", desc: "Major donors" },
  { key: "25k_plus", label: "25k+", desc: "Benefactor tier" },
];

const ALLOCATION_TARGETS = [
  { key: "all", label: "All Destinations", icon: Landmark },
  { key: "family", label: "Family Direct", icon: Users },
  { key: "event", label: "Campaign / Event", icon: Calendar },
  { key: "general", label: "General Direct Aid", icon: Tag },
];

const DELETED_OPTIONS = [
  {
    key: "active_only",
    label: "Active Only",
    icon: CheckCircle2,
    activeClasses: "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold shadow-xs",
  },
  {
    key: "include_deleted",
    label: "Include Deleted",
    icon: Archive,
    activeClasses: "bg-purple-500/15 border-purple-500/40 text-purple-600 dark:text-purple-400 font-semibold shadow-xs",
  },
  {
    key: "deleted_only",
    label: "Deleted Only",
    icon: Trash2,
    activeClasses: "bg-destructive/15 border-destructive/40 text-destructive font-semibold shadow-xs",
  },
];

export const DonationMoreFiltersContent: React.FC<DonationMoreFiltersContentProps> = ({
  filters,
  onFilterChange,
  onReset,
  onClose,
}) => {
  const activeCount = countActiveDonationExtendedFilters(filters);

  const handleAmountPresetChange = (presetKey: string) => {
    if (filters.amountPreset === presetKey) {
      onFilterChange("amountPreset", undefined);
    } else {
      onFilterChange("minAmount", undefined);
      onFilterChange("maxAmount", undefined);
      onFilterChange("amountPreset", presetKey);
    }
  };

  const handleCustomMinAmount = (val: string) => {
    const num = val === "" ? undefined : parseFloat(val);
    onFilterChange("amountPreset", undefined);
    onFilterChange("minAmount", isNaN(num as number) ? undefined : num);
  };

  const handleCustomMaxAmount = (val: string) => {
    const num = val === "" ? undefined : parseFloat(val);
    onFilterChange("amountPreset", undefined);
    onFilterChange("maxAmount", isNaN(num as number) ? undefined : num);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold text-foreground">Extended Filters</h4>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground tabular-nums">
              {activeCount}
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground transition-all active:scale-[0.95]"
        >
          <RotateCcw className="w-3 h-3 mr-1" /> Reset All
        </Button>
      </div>

      {/* 1. Donation Type & Payment Method */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-primary" />
          Donation Type
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted/30 border border-border/50">
          {[
            { key: "all", label: "All Types" },
            { key: "monetary", label: "Monetary" },
            { key: "in_kind", label: "In-Kind" },
          ].map((type) => {
            const isSelected = (filters.donationType || "all") === type.key;
            return (
              <button
                key={type.key}
                type="button"
                onClick={() =>
                  onFilterChange("donationType", type.key === "all" ? undefined : type.key)
                }
                className={cn(
                  "py-1.5 px-2 rounded-lg text-xs font-medium text-center transition-all active:scale-[0.97]",
                  isSelected
                    ? "bg-background text-foreground shadow-xs font-semibold border border-border/40"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        {/* Payment Methods */}
        <label className="text-[11px] font-medium text-muted-foreground flex items-center gap-1 mt-2">
          <CreditCard className="w-3 h-3 text-primary/80" />
          Payment Channel
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {PAYMENT_METHODS.map(({ key, label, icon: Icon }) => {
            const isSelected = filters.paymentMethod === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onFilterChange("paymentMethod", isSelected ? undefined : key)
                }
                className={cn(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs text-left transition-all active:scale-[0.97]",
                  isSelected
                    ? "bg-primary/10 border-primary/40 text-primary font-semibold shadow-xs"
                    : "border-border/60 bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground/80" />
                <span className="truncate flex-1">{label}</span>
                {isSelected && <Check className="w-3 h-3 shrink-0 ml-auto text-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Amount Range (ETB) — only when not exclusively in-kind */}
      {filters.donationType !== "in_kind" && (
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-primary" />
            Amount (ETB)
          </label>
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-muted/30 border border-border/50">
            {AMOUNT_PRESETS.map(({ key, label, desc }) => {
              const isSelected = filters.amountPreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  title={desc}
                  onClick={() => handleAmountPresetChange(key)}
                  className={cn(
                    "py-1 px-1.5 rounded-lg text-xs font-medium text-center transition-all active:scale-[0.97]",
                    isSelected
                      ? "bg-background text-foreground shadow-xs font-semibold border border-border/40"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Custom Min / Max Inputs */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-medium text-muted-foreground">Min ETB</span>
              <Input
                type="number"
                placeholder="0"
                min="0"
                value={filters.minAmount !== undefined ? filters.minAmount : ""}
                onChange={(e) => handleCustomMinAmount(e.target.value)}
                className="h-8 text-xs rounded-xl border-border/60 bg-muted/20 focus-visible:ring-1"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-medium text-muted-foreground">Max ETB</span>
              <Input
                type="number"
                placeholder="Unlimited"
                min="0"
                value={filters.maxAmount !== undefined ? filters.maxAmount : ""}
                onChange={(e) => handleCustomMaxAmount(e.target.value)}
                className="h-8 text-xs rounded-xl border-border/60 bg-muted/20 focus-visible:ring-1"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Allocation Target */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5 text-primary" />
          Allocation Destination
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {ALLOCATION_TARGETS.map(({ key, label, icon: Icon }) => {
            const isSelected = (filters.allocationTarget || "all") === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onFilterChange("allocationTarget", key === "all" ? undefined : key)
                }
                className={cn(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs text-left transition-all active:scale-[0.97]",
                  isSelected
                    ? "bg-primary/10 border-primary/40 text-primary font-semibold shadow-xs"
                    : "border-border/60 bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground/80" />
                <span className="truncate flex-1">{label}</span>
                {isSelected && <Check className="w-3 h-3 shrink-0 ml-auto text-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Target Family Classification (Orphan, Single Mother, etc.) */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-primary" />
          Beneficiary Classification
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
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs text-left transition-all active:scale-[0.97]",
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

      {/* 5. Verification & Receipt Status */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
          Verification & Stewardship
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { key: "verified", label: "Verified", icon: CheckCircle2, activeClasses: "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold" },
            { key: "pending", label: "Pending", icon: Clock, activeClasses: "bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 font-semibold" },
            { key: "receipt", label: "Receipt Ready", icon: Receipt, activeClasses: "bg-blue-500/15 border-blue-500/40 text-blue-600 dark:text-blue-400 font-semibold" },
          ].map(({ key, label, icon: Icon, activeClasses }) => {
            const isSelected =
              key === "receipt"
                ? filters.hasReceipt === true
                : filters.verificationStatus === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (key === "receipt") {
                    onFilterChange("hasReceipt", isSelected ? undefined : true);
                  } else {
                    onFilterChange("verificationStatus", isSelected ? undefined : key);
                  }
                }}
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] text-center justify-center transition-all active:scale-[0.97]",
                  isSelected
                    ? activeClasses
                    : "border-border/60 bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Record Archival & Deletion Status */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Trash2 className="w-3.5 h-3.5 text-primary" />
          Record Status & Archival
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted/30 border border-border/50">
          {DELETED_OPTIONS.map(({ key, label, icon: Icon, activeClasses }) => {
            const isSelected = (filters.deletedFilter || "active_only") === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onFilterChange(
                    "deletedFilter",
                    key === "active_only" ? undefined : key
                  )
                }
                className={cn(
                  "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium text-center justify-center transition-all active:scale-[0.97]",
                  isSelected
                    ? cn("shadow-xs font-semibold border", activeClasses)
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer Apply Action */}
      {onClose && (
        <Button
          onClick={onClose}
          className="w-full h-10 rounded-xl mt-3 text-xs font-semibold active:scale-[0.98] transition-transform"
        >
          Apply Filters
        </Button>
      )}
    </div>
  );
};

export default DonationMoreFiltersContent;
