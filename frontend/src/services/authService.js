import apiClient, { getSessionStorageKey } from "./apiClient.js";
import { DEFAULT_ROLE_PERMISSIONS } from "../utils/permissions.js";

function buildMockUsers(tenantSlug) {
  return [
    {
      id: `${tenantSlug}-admin`,
      name: "Aarav Mehta",
      email: `admin@${tenantSlug}.com`,
      role: "Admin",
      tenantId: tenantSlug,
      permissions: DEFAULT_ROLE_PERMISSIONS.Admin,
    },
    {
      id: `${tenantSlug}-manager`,
      name: "Priya Sharma",
      email: `manager@${tenantSlug}.com`,
      role: "Manager",
      tenantId: tenantSlug,
      permissions: DEFAULT_ROLE_PERMISSIONS.Manager,
    },
    {
      id: `${tenantSlug}-viewer`,
      name: "Rohan Verma",
      email: `viewer@${tenantSlug}.com`,
      role: "Viewer",
      tenantId: tenantSlug,
      permissions: DEFAULT_ROLE_PERMISSIONS.Viewer,
    },
  ];
}

export function getStoredSession(tenantSlug) {
  try {
    const raw = localStorage.getItem(getSessionStorageKey(tenantSlug));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(tenantSlug, session) {
  localStorage.setItem(getSessionStorageKey(tenantSlug), JSON.stringify(session));
}

export function clearStoredSession(tenantSlug) {
  localStorage.removeItem(getSessionStorageKey(tenantSlug));
}

export async function loginUser({ email, password, tenantSlug }) {
  try {
    const response = await apiClient.post("/auth/login", { email, password });
    const { token, user } = response.data;
    return { token, user, isMock: false };
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Invalid email or password.");
    }

    if (import.meta.env.DEV) {
      const normalizedEmail = email.trim().toLowerCase();
      const matched = buildMockUsers(tenantSlug).find((u) => u.email === normalizedEmail);

      if (!matched || password.length < 6) {
        throw new Error(
          `Invalid credentials. Try admin@${tenantSlug}.com (password: 6+ chars) in dev mode.`
        );
      }

      return {
        token: `dev-jwt-${tenantSlug}-${matched.role.toLowerCase()}`,
        user: matched,
        isMock: true,
      };
    }

    throw new Error("Unable to reach authentication server.");
  }
}

export async function registerUser({ name, email, password, tenantSlug }) {
  try {
    const response = await apiClient.post("/auth/register", { name, email, password });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Registration failed.");
    }

    if (import.meta.env.DEV) {
      const user = {
        id: `${tenantSlug}-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: "Viewer",
        tenantId: tenantSlug,
        permissions: DEFAULT_ROLE_PERMISSIONS.Viewer,
      };
      return {
        token: `dev-jwt-${tenantSlug}-viewer`,
        user,
        isMock: true,
      };
    }

    throw new Error("Unable to reach registration server.");
  }
}

export async function requestPasswordReset({ email }) {
  try {
    const response = await apiClient.post("/auth/forgot-password", { email });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to send reset link.");
    }
    if (import.meta.env.DEV) {
      return { message: `Password reset instructions sent to ${email} (dev preview).` };
    }
    throw new Error("Unable to reach server.");
  }
}

export async function resetPassword({ token, newPassword }) {
  try {
    const response = await apiClient.post("/auth/reset-password", { token, newPassword });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to reset password.");
    }
    if (import.meta.env.DEV) {
      return { message: "Password updated successfully (dev preview). You can now sign in." };
    }
    throw new Error("Unable to reach server.");
  }
}