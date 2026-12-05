import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { authApi } from '@/services/api.service';
import type { User, LoginCredentials, RegisterData } from '@/types/api';
import { shouldClearSessionOnCheckAuthError } from '@/lib/offlineSessionGuard';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  loginWithGoogle: () => void;
  setAuthSession: (token: string, user: User) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => Promise<void>;
  hasRole: (roles: Role | Role[]) => boolean;
  hasPermission: (permission: string) => boolean;
}

const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: [
    'families:read', 'families:create', 'families:update', 'families:delete',
    'donors:read', 'donors:create', 'donors:update', 'donors:delete',
    'donations:read', 'donations:create', 'donations:update', 'donations:delete',
    'events:read', 'events:create', 'events:update', 'events:delete',
    'reports:view', 'reports:export',
    'users:manage', 'settings:manage',
  ],
  admin: [
    'families:read', 'families:create', 'families:update',
    'donors:read', 'donors:create', 'donors:update',
    'donations:read', 'donations:create', 'donations:update',
    'events:read', 'events:create', 'events:update',
    'reports:view', 'reports:export',
    'users:manage', 'settings:manage',
  ],
  program_coordinator: [
    'families:read', 'families:create', 'families:update',
    'events:read', 'events:create', 'events:update',
    'reports:view',
  ],
  finance_officer: [
    'donors:read', 'donations:read', 'donations:create', 'donations:update',
    'reports:view', 'reports:export',
  ],
  field_officer: [
    'families:read', 'families:create', 'families:update',
    'events:read',
  ],
  communication_officer: [
    'events:read', 'events:create', 'reports:view',
  ],
  staff: [
    'families:read', 'families:create', 'families:update',
    'donors:read',
    'donations:read',
    'events:read',
    'reports:view',
  ],
  donor: [
    'donations:read',
    'events:read',
  ],
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    return Boolean(storedToken && !storedUser);
  });

  // Listen for 401 events from axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  // Check auth status on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const res = await authApi.getCurrentUser();
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } catch (err) {
          // Only destroy the session if the server explicitly said the token is invalid.
          // Network failures (offline, timeout, 5xx) must NOT clear auth.
          if (shouldClearSessionOnCheckAuthError(err)) {
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('amana_profile_cache_v1');
            localStorage.removeItem('amana_admin_users_cache_v1');
            localStorage.removeItem('amana_admin_logs_cache_v1');
            localStorage.removeItem('user');
          }
          // Network/5xx errors leave the session intact.
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const res = await authApi.login(credentials); 
    const { token, ...userData } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData as User);
  };

  const register = async (data: RegisterData) => {
    const res = await authApi.register(data); 
    const { token, ...userData } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData as User);
  };

  const setAuthSession = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const loginWithGoogle = () => {
    authApi.loginWithGoogle(); // Full page redirect
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = async () => {
    try {
      await authApi.logout(); 
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('amana_profile_cache_v1');
      localStorage.removeItem('amana_admin_users_cache_v1');
      localStorage.removeItem('amana_admin_logs_cache_v1');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const hasRole = useCallback((roles: Role | Role[]): boolean => {
    if (!user) return false;
    const userRoles: string[] = (user as any).roles || ((user as any).role ? [(user as any).role] : []);
    if (Array.isArray(roles)) {
      return roles.some(r => userRoles.includes(r));
    }
    return userRoles.includes(roles);
  }, [user]);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    const userRoles: string[] = (user as any).roles || ((user as any).role ? [(user as any).role] : []);
    if (userRoles.includes('super_admin') || (user as any).role === 'super_admin') return true;

    if (user.permissions && Array.isArray(user.permissions) && user.permissions.includes(permission)) {
      return true;
    }

    return userRoles.some(r => {
      const perms = DEFAULT_ROLE_PERMISSIONS[r] || [];
      return perms.includes(permission);
    });
  }, [user]);

  const contextValue = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    loginWithGoogle,
    setAuthSession,
    updateUser,
    logout,
    hasRole,
    hasPermission,
  }), [user, isLoading, hasRole, hasPermission]);

  return (
    <AuthContext.Provider
      value={contextValue}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};