import { useSession } from 'next-auth/react';

// Custom hook to access auth session
export function useAuth() {
  const { data: session, status } = useSession();

  return {
    user: session?.user,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    session,
  };
}

// Custom hook to protect routes
export function useRequireAuth() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      // The user is not authenticated, handle redirect
      // This is handled by the middleware now, but as a fallback
      // we can add a redirect here if needed.
      // For now, we rely on the middleware and page protection.
    },
  });

  return {
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
  };
}