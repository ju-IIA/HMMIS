import React, { useEffect, useState, createContext, useContext } from 'react';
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
  login: () => void;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
interface AuthProviderProps {
  children: ReactNode;
}
// Declare global window type with gapi
declare global {
  interface Window {
    gapi: any;
  }
}
export function AuthProvider({
  children
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    // Check if user is already logged in
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading user from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  const login = async () => {
    setIsLoading(true);
    try {
      if (!window.gapi) {
        throw new Error('Google API not loaded');
      }
      // Initialize Google Sign-In
      const auth2 = await window.gapi.auth2.getAuthInstance();
      if (!auth2) {
        throw new Error('Google Auth not initialized');
      }
      if (!auth2.isSignedIn.get()) {
        // Trigger Google Sign-In
        const googleUser = await auth2.signIn({
          scope: 'openid email profile'
        });
        // Get user details
        const profile = googleUser.getBasicProfile();
        const id = profile.getId();
        const name = profile.getName();
        const email = profile.getEmail();
        const picture = profile.getImageUrl();
        const userData: User = {
          id,
          name,
          email,
          picture
        };
        // Store user data
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      } else {
        // User is already signed in
        const googleUser = auth2.currentUser.get();
        const profile = googleUser.getBasicProfile();
        const id = profile.getId();
        const name = profile.getName();
        const email = profile.getEmail();
        const picture = profile.getImageUrl();
        const userData: User = {
          id,
          name,
          email,
          picture
        };
        // Store user data
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const logout = () => {
    try {
      if (window.gapi) {
        const auth2 = window.gapi.auth2.getAuthInstance();
        if (auth2) {
          auth2.signOut().then(() => {
            localStorage.removeItem('user');
            setUser(null);
          });
          return;
        }
      }
      // Fallback if gapi is not available
      localStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
      // Ensure user is still logged out even if Google API fails
      localStorage.removeItem('user');
      setUser(null);
    }
  };
  return <AuthContext.Provider value={{
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout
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