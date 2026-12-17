import apiClient from "./apiClient.js";
import { DEFAULT_ROLE_PERMISSIONS } from "../utils/permissions.js";

function getRolesStorageKey(tenantSlug) {
  return `tenantos_roles_${tenantSlug || "default"}`;
}

function getDefaultRoles() {
  return [
    {
      id: "role-admin",
      name: "Admin",
      description: "Full administrative access across the tenant workspace.",
      isSystem: true,
      permissions: DEFAULT_ROLE_PERMISSIONS.Admin,
    },
    {
      id: "role-manager",
      name: "Manager",
      description: "Operational access to reports, users (read), and settings (read).",
      isSystem: true,
      permissions: DEFAULT_ROLE_PERMISSIONS.Manager,
    },
    {
      id: "role-viewer",
      name: "Viewer",
      description: "Read-only access to dashboard, users, and reports.",
      isSystem: true,
      permissions: DEFAULT_ROLE_PERMISSIONS.Viewer,
    },
  ];
}

function readMockRoles(tenantSlug) {
  const key = getRolesStorageKey(tenantSlug);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // Fall back to default roles if corrupted
    }
  }
  const defaults = getDefaultRoles();
  localStorage.setItem(key, JSON.stringify(defaults));
  return defaults;
}

function writeMockRoles(tenantSlug, roles) {
  localStorage.setItem(getRolesStorageKey(tenantSlug), JSON.stringify(roles));
}

export async function fetchRoles(tenantSlug) {
  try {
    const response = await apiClient.get("/roles");
    return response.data?.roles || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to load roles.");
    }
    if (import.meta.env.DEV) {
      return readMockRoles(tenantSlug);
    }
    throw new Error("Unable to reach roles service.");
  }
}

export async function createRole(tenantSlug, { name, description, permissions }) {
  try {
    const response = await apiClient.post("/roles", { name, description, permissions });
    return response.data?.role || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to create role.");
    }
    if (import.meta.env.DEV) {
      const roles = readMockRoles(tenantSlug);
      const duplicate = roles.some(
        (r) => r.name.toLowerCase() === name.trim().toLowerCase()
      );
      if (duplicate) {
        throw new Error(`A role named "${name}" already exists.`);
      }
      const newRole = {
        id: `role-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        isSystem: false,
        permissions,
      };
      writeMockRoles(tenantSlug, [...roles, newRole]);
      return newRole;
    }
    throw new Error("Unable to create role.");
  }
}

export async function updateRole(tenantSlug, roleId, { name, description, permissions }) {
  try {
    const response = await apiClient.patch(`/roles/${roleId}`, { name, description, permissions });
    return response.data?.role || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to update role.");
    }
    if (import.meta.env.DEV) {
      const roles = readMockRoles(tenantSlug);
      const target = roles.find((r) => r.id === roleId);
      if (!target) throw new Error("Role not found.");
      if (target.isSystem) throw new Error("System roles cannot be modified.");

      const updated = {
        ...target,
        name: name.trim(),
        description: description.trim(),
        permissions,
      };
      writeMockRoles(
        tenantSlug,
        roles.map((r) => (r.id === roleId ? updated : r))
      );
      return updated;
    }
    throw new Error("Unable to update role.");
  }
}

export async function deleteRole(tenantSlug, roleId) {
  try {
    await apiClient.delete(`/roles/${roleId}`);
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to delete role.");
    }
    if (import.meta.env.DEV) {
      const roles = readMockRoles(tenantSlug);
      const target = roles.find((r) => r.id === roleId);
      if (!target) throw new Error("Role not found.");
      if (target.isSystem) throw new Error("System roles cannot be deleted.");

      writeMockRoles(
        tenantSlug,
        roles.filter((r) => r.id !== roleId)
      );
      return;
    }
    throw new Error("Unable to delete role.");
  }
}