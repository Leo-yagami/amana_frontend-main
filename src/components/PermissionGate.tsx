import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { Role } from '@/types/api';

interface PermissionGateProps {
  children: ReactNode;
  allowedRoles?: Role | Role[];
  requiredPermission?: string;
  fallback?: ReactNode;
}

/**
 * A component that renders its children only if the user has the required roles/permissions.
 * If fallback is provided, it will render that instead when access is denied.
 */
export const PermissionGate = ({ 
  children, 
  allowedRoles, 
  requiredPermission,
  fallback = null 
}: PermissionGateProps) => {
  const { hasRole, hasPermission } = useAuth();

  let hasAccess = true;

  if (allowedRoles && !hasRole(allowedRoles)) {
    hasAccess = false;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    hasAccess = false;
  }

  return <>{hasAccess ? children : fallback}</>;
};

export { usePermission } from '@/hooks/usePermission';
