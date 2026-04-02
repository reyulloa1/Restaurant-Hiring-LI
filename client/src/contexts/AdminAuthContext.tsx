import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { loginAdmin } from "../lib/api";

type AdminAuthState = {
  token: string | null;
  email: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const storageKey = "restaurant-hiring-li-admin-session";

const AdminAuthContext = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const raw = window.localStorage.getItem(storageKey);

    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { token: string; email: string | null };
        setToken(parsed.token);
        setEmail(parsed.email);
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    setIsLoading(false);
  }, []);

  async function handleLogin(emailAddress: string, password: string) {
    const data = await loginAdmin(emailAddress, password);
    const accessToken = data.session?.access_token;

    if (!accessToken) {
      throw new Error("Login succeeded but no access token was returned.");
    }

    setToken(accessToken);
    setEmail(data.user?.email ?? emailAddress);
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        token: accessToken,
        email: data.user?.email ?? emailAddress
      })
    );
  }

  function handleLogout() {
    setToken(null);
    setEmail(null);
    window.localStorage.removeItem(storageKey);
  }

  const value = useMemo(
    () => ({
      token,
      email,
      isAuthenticated: Boolean(token),
      isLoading,
      login: handleLogin,
      logout: handleLogout
    }),
    [email, isLoading, token]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }

  return context;
}
