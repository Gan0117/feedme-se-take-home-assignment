import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { UserSession } from '../engine/types';
import type { DemoAccountPreset } from '../mocks/accounts.mock';
import { authApi, systemApi, type LoginCredentials, type SignupPayload } from '../services';

interface AuthContextValue {
  session: UserSession | null;
  authResetNotice: string | null;
  clearAuthResetNotice: () => void;
  login: (credentials: LoginCredentials) => Promise<UserSession>;
  signup: (payload: SignupPayload) => Promise<UserSession>;
  loginAsDemo: (preset: DemoAccountPreset) => Promise<UserSession>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(() => authApi.getCurrentSession());
  const [authResetNotice, setAuthResetNotice] = useState<string | null>(null);
  const sessionRef = useRef<UserSession | null>(session);
  sessionRef.current = session;

  const clearAuthResetNotice = useCallback(() => {
    setAuthResetNotice(null);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const next = await authApi.login(credentials);
    setSession(next);
    setAuthResetNotice(null);
    return next;
  }, []);

  const signup = useCallback(async (payload: SignupPayload) => {
    const next = await authApi.signup(payload);
    setSession(next);
    setAuthResetNotice(null);
    return next;
  }, []);

  const loginAsDemo = useCallback(async (preset: DemoAccountPreset) => {
    const next = await authApi.loginAsDemo(preset);
    setSession(next);
    setAuthResetNotice(null);
    return next;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setSession(null);
  }, []);

  useEffect(() => {
    const unsubscribe = systemApi.subscribeReset(() => {
      const current = sessionRef.current;
      // Non-seeded custom accounts are removed on Reset Demo; sign them out cleanly.
      if (current && !current.isSeeded) {
        void authApi.logout().then(() => {
          setSession(null);
          setAuthResetNotice('Demo was reset — please sign in again');
        });
      }
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      authResetNotice,
      clearAuthResetNotice,
      login,
      signup,
      loginAsDemo,
      logout,
    }),
    [session, authResetNotice, clearAuthResetNotice, login, signup, loginAsDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
