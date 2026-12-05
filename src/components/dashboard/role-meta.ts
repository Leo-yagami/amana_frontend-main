// src/components/dashboard/role-meta.ts
//
// One place that decides how a role is named and coloured, so the rail, the header and the
// mobile drawer can't drift apart. Unknown roles get a humanised label and a neutral dot
// instead of being silently relabelled "Donor".

export interface RoleMeta {
  label: string;
  color: string;
}

const KNOWN: Record<string, RoleMeta> = {
  super_admin: { label: "Super Admin", color: "#a855f7" },
  admin: { label: "Admin", color: "#3b82f6" },
  staff: { label: "Staff", color: "#10b981" },
  donor: { label: "Donor", color: "#f59e0b" },
};

const FALLBACK_COLOR = "#94a3b8";

export function roleMeta(role?: string | null): RoleMeta | null {
  if (!role) return null;
  const key = role.toLowerCase();
  const known = KNOWN[key];
  if (known) return known;
  return {
    label: key.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    color: FALLBACK_COLOR,
  };
}