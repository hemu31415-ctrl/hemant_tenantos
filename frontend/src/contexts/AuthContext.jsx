import { useCallback, useState } from "react";
import { AuthContext } from "../hooks/useAuth.js";
import { useTenant } from "../hooks/useTenant.js";
import {
  clearStoredSession,
  getStoredSession,
  loginUser,
  registerUser,
  saveStoredSession,
} from "../services/authService.js";
import { hasPermission } from "../utils/permissions.js";

function loadInitialSession(tenantSlug) {
  if (!tenantSlug) return null;
  const stored = getStoredSession(tenantSlug);
  if (stored?.token && stored?.user && stored.user.tenantId === tenantSlug) {
    return stored;
  }
  return null;
}

export function AuthProvider({ children }) {
  const { tenantSlug } = useTenant();
  const [session, setSession] = useState(() => loadInitialSession(tenantSlug));

  const user = session?.user || null;
  const token = session?.token || null;

  const login = useCallback(
    async ({ email, password }) => {
      const result = await loginUser({ email, password, tenantSlug });
      const nextSession = { token: result.token, user: result.user };
      saveStoredSession(tenantSlug, nextSession);
      setSession(nextSession);
      return result.user;
    },
    [tenantSlug]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const result = await registerUser({ name, email, password, tenantSlug });
      const nextSession = { token: result.token, user: result.user };
      saveStoredSession(tenantSlug, nextSession);
      setSession(nextSession);
      return result.user;
    },
    [tenantSlug]
  );

  const updateUserProfile = useCallback(
    (updates) => {
      setSession((prev) => {
        if (!prev?.user) return prev;
        const nextSession = {
          ...prev,
          user: { ...prev.user, ...updates },
        };
        saveStoredSession(tenantSlug, nextSession);
        return nextSession;
      });
    },
    [tenantSlug]
  );

  const logout = useCallback(() => {
    clearStoredSession(tenantSlug);
    setSession(null);
  }, [tenantSlug]);

  const can = useCallback(
    (resource, action) => hasPermission(user, resource, action),
    [user]
  );

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isAuthLoading: false,
    login,
    register,
    updateUserProfile,
    logout,
    can,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}