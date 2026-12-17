import apiClient from "./apiClient.js";

function getUsersStorageKey(tenantSlug) {
  return `tenantos_users_${tenantSlug || "default"}`;
}

function getDefaultUsers(tenantSlug) {
  return [
    {
      id: `${tenantSlug}-u1`,
      name: "Aarav Mehta",
      email: `admin@${tenantSlug}.com`,
      role: "Admin",
      status: "active",
      joinedAt: "2026-10-12",
    },
    {
      id: `${tenantSlug}-u2`,
      name: "Priya Sharma",
      email: `manager@${tenantSlug}.com`,
      role: "Manager",
      status: "active",
      joinedAt: "2026-11-04",
    },
    {
      id: `${tenantSlug}-u3`,
      name: "Rohan Verma",
      email: `viewer@${tenantSlug}.com`,
      role: "Viewer",
      status: "active",
      joinedAt: "2026-11-18",
    },
    {
      id: `${tenantSlug}-u4`,
      name: "Neha Kulkarni",
      email: `neha@${tenantSlug}.com`,
      role: "Viewer",
      status: "inactive",
      joinedAt: "2026-12-01",
    },
  ];
}

function readMockUsers(tenantSlug) {
  const key = getUsersStorageKey(tenantSlug);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // Ignore malformed JSON
    }
  }
  const defaults = getDefaultUsers(tenantSlug);
  localStorage.setItem(key, JSON.stringify(defaults));
  return defaults;
}

function writeMockUsers(tenantSlug, users) {
  localStorage.setItem(getUsersStorageKey(tenantSlug), JSON.stringify(users));
}

export async function fetchUsers(tenantSlug) {
  try {
    const response = await apiClient.get("/users");
    return response.data?.users || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to load users.");
    }
    if (import.meta.env.DEV) {
      return readMockUsers(tenantSlug);
    }
    throw new Error("Unable to reach users service.");
  }
}

export async function inviteUser(tenantSlug, { name, email, role }) {
  try {
    const response = await apiClient.post("/users/invite", { name, email, role });
    return response.data?.user || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to invite user.");
    }
    if (import.meta.env.DEV) {
      const users = readMockUsers(tenantSlug);
      const normalizedEmail = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new Error(`User "${normalizedEmail}" already exists in this workspace.`);
      }
      const newUser = {
        id: `${tenantSlug}-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        role,
        status: "active",
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      writeMockUsers(tenantSlug, [newUser, ...users]);
      return newUser;
    }
    throw new Error("Unable to invite user.");
  }
}

export async function updateUser(tenantSlug, userId, { name, role }) {
  try {
    const response = await apiClient.patch(`/users/${userId}`, { name, role });
    return response.data?.user || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to update user.");
    }
    if (import.meta.env.DEV) {
      const users = readMockUsers(tenantSlug);
      const updatedList = users.map((u) =>
        u.id === userId ? { ...u, name: name.trim(), role } : u
      );
      writeMockUsers(tenantSlug, updatedList);
      return updatedList.find((u) => u.id === userId);
    }
    throw new Error("Unable to update user.");
  }
}

export async function toggleUserStatus(tenantSlug, userId, nextStatus) {
  try {
    const response = await apiClient.patch(`/users/${userId}/status`, { status: nextStatus });
    return response.data?.user || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to update user status.");
    }
    if (import.meta.env.DEV) {
      const users = readMockUsers(tenantSlug);
      const updatedList = users.map((u) =>
        u.id === userId ? { ...u, status: nextStatus } : u
      );
      writeMockUsers(tenantSlug, updatedList);
      return updatedList.find((u) => u.id === userId);
    }
    throw new Error("Unable to update user status.");
  }
}