import { cn } from "@/lib/utils";
import type { Role } from "@/types/api";
import { Shield, ShieldCheck, UserCog, Heart } from "lucide-react";

const roleConfig: Record<Role, { label: string; className: string; icon: typeof Shield }> = {
  super_admin: {
    label: "Super Admin",
    className: "bg-purple-500/15 text-purple-400 border-purple-500/25 dark:bg-purple-500/10 dark:text-purple-300",
    icon: Shield,
  },
  admin: {
    label: "Admin",
    className: "bg-blue-500/15 text-blue-400 border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-300",
    icon: ShieldCheck,
  },
  staff: {
    label: "Staff",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
    icon: UserCog,
  },
  donor: {
    label: "Donor",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
    icon: Heart,
  },
};

interface RoleBadgeProps {
  role: Role;
  size?: "sm" | "md";
  showIcon?: boolean;
  className?: string;
}

export const RoleBadge = ({ role, size = "sm", showIcon = true, className }: RoleBadgeProps) => {
  const config = roleConfig[role] || roleConfig.donor;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap select-none",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        config.className,
        className
      )}
    >
      {showIcon && <Icon className={cn(size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5")} />}
      {config.label}
    </span>
  );
};
