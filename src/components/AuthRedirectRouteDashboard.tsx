import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './../contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

// Redirects authenticated users away from auth forms to their target route (dashboard or payment)
export const AuthRedirectRouteDashboard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const redirectTo =
    searchParams.get('redirectTo') ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('redirectTo') : null) ||
    '/dashboard';

  if (isLoading) return (
      <div className="min-h-svh flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-8">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  
  if (isAuthenticated && !(window as any).__isTransitioning) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};