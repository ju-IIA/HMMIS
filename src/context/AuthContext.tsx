import { useEffect, useState, useCallback, useMemo, createContext, useContext, type ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  picture?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: () => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const sanitizeBaseUrl = (value?: string) => {
  if (!value) return undefined;
  return value.endsWith('/') ? value.slice(0, -1) : value;
};

const getBrowserOrigin = () => (typeof window !== 'undefined' ? window.location.origin : '');

export function AuthProvider({
  children
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const appBaseUrl = useMemo(() => {
    return sanitizeBaseUrl(import.meta.env.VITE_APP_BASE_URL) ?? getBrowserOrigin();
  }, []);

  const authBaseUrl = useMemo(() => {
    return sanitizeBaseUrl(import.meta.env.VITE_AUTH_BASE_URL) ?? appBaseUrl;
  }, [appBaseUrl]);

  const sessionEndpoint = useMemo(() => `${authBaseUrl}/api/auth/session`, [authBaseUrl]);
  const signOutEndpoint = useMemo(() => `${authBaseUrl}/api/auth/signout`, [authBaseUrl]);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch(sessionEndpoint, {
        credentials: 'include'
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      const sessionUser = data?.user as {
        id?: string;
        email?: string | null;
        name?: string | null;
        image?: string | null;
      } | undefined;

      if (sessionUser?.email) {
        setUser({
          id: sessionUser.id ?? sessionUser.email,
          email: sessionUser.email,
          name: sessionUser.name ?? sessionUser.email,
          picture: sessionUser.image ?? undefined
        });
      } else {
        setUser(null);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching auth session:', err);
      setUser(null);
      setError('Não foi possível validar sua sessão. Faça login novamente.');
    }
  }, [sessionEndpoint]);

  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      setIsLoading(true);
      await refreshSession();
      if (isMounted) {
        setIsLoading(false);
      }
    };

    void loadSession();

    return () => {
      isMounted = false;
    };
  }, [refreshSession]);

  const login = useCallback(() => {
    setError(null);
    setIsLoading(true);
    const callbackUrl = `${appBaseUrl}/registration`;
    const params = new URLSearchParams({ callbackUrl });
    const signInUrl = `${authBaseUrl}/api/auth/signin/google?${params.toString()}`;
    window.location.href = signInUrl;
  }, [appBaseUrl, authBaseUrl]);

  const logout = useCallback(async () => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(signOutEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          callbackUrl: `${appBaseUrl}/`,
          json: 'true'
        }).toString(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Sign-out failed with status ${response.status}`);
      }

      const data = await response.json().catch(() => ({}));
      const redirectUrl = (data as { url?: string }).url ?? `${appBaseUrl}/`;
      setUser(null);
      window.location.href = redirectUrl;
    } catch (err) {
      console.error('Logout failed:', err);
      setError('Erro ao encerrar a sessão. Tente novamente.');
      setIsLoading(false);
    }
  }, [appBaseUrl, signOutEndpoint]);

  return <AuthContext.Provider value={{
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    login,
    logout,
    refreshSession
  }}>
      {children}
    </AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
