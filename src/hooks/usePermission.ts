import { useAuth } from '@/contexts/AuthContext';
import type { Role } from '@/types/api';

export const usePermission = () => {
  const { hasRole, hasPermission, user } = useAuth();

  return {
    hasRole,
    hasPermission,
    isSuperAdmin: hasRole('super_admin'),
    isAdmin: hasRole('admin'),
    isStaff: hasRole('staff'),
    isDonor: hasRole('donor'),
    canEditUser: (targetUserId: string) => {
      const currentUserId = (user as any)?._id || user?.id;
      // Super admins can edit anyone, admins can edit staff/donors but not super admins (handled in backend too)
      if (hasRole('super_admin')) return true;
      if (hasRole('admin') && targetUserId !== currentUserId) return true;
      return targetUserId === currentUserId; // Everyone can edit themselves
    },
    // Staff can only edit records they created.
    // If the record has no createdBy, they can't edit it.
    canEditRecord: (recordCreatedBy?: string | null) => {
      const currentUserId = (user as any)?._id || user?.id;
      if (hasRole(['super_admin', 'admin'])) return true;
      if (hasRole('staff') && recordCreatedBy && recordCreatedBy === currentUserId) return true;
      return false;
    }
  };
};
