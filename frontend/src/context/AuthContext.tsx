import axios from 'axios';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  checkAuthStatus,
  isUnauthenticated,
  loginUser,
  logoutUser,
  signupUser,
  type AuthUser,
} from '../helpers/api-communicator';

type UserAuth = {
  isLoggedIn: boolean;
  isLoading: boolean;
  authError: string | null;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<UserAuth | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    checkAuthStatus()
      .then((authenticatedUser) => {
        if (active) {
          setUser(authenticatedUser);
        }
      })
      .catch((error: unknown) => {
        if (active && !isUnauthenticated(error)) {
          setAuthError('Unable to verify your session. Check that the backend is running.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<UserAuth>(() => ({
    user,
    isLoggedIn: user !== null,
    isLoading,
    authError,
    login: async (email, password) => {
      const authenticatedUser = await loginUser(email, password);
      setAuthError(null);
      setUser(authenticatedUser);
    },
    signup: async (name, email, password) => {
      const authenticatedUser = await signupUser(name, email, password);
      setAuthError(null);
      setUser(authenticatedUser);
    },
    logout: async () => {
      try {
        await logoutUser();
        setUser(null);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setUser(null);
          return;
        }
        throw error;
      }
    },
  }), [authError, isLoading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
