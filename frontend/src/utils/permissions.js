export const RESOURCES = {
  DASHBOARD: "Dashboard",
  USERS: "Users",
  ROLES: "Roles",
  REPORTS: "Reports",
  SETTINGS: "Settings",
  BILLING: "Billing",
};

export const ACTIONS = {
  READ: "Read",
  CREATE: "Create",
  UPDATE: "Update",
  DELETE: "Delete",
  MANAGE: "Manage",
};

// Aligned with docs/rbac-permission-matrix.md (+ Billing for Module 6)
export const DEFAULT_ROLE_PERMISSIONS = {
  Admin: [
    "Dashboard:Read",
    "Users:Read",
    "Users:Create",
    "Users:Update",
    "Users:Delete",
    "Roles:Read",
    "Roles:Create",
    "Roles:Update",
    "Roles:Delete",
    "Reports:Read",
    "Reports:Create",
    "Reports:Update",
    "Reports:Delete",
    "Settings:Read",
    "Settings:Update",
    "Billing:Read",
    "Billing:Update",
  ],
  Manager: [
    "Dashboard:Read",
    "Users:Read",
    "Roles:Read",
    "Reports:Read",
    "Reports:Create",
    "Reports:Update",
    "Settings:Read",
    "Billing:Read",
  ],
  Viewer: [
    "Dashboard:Read",
    "Users:Read",
    "Reports:Read",
  ],
};

export function hasPermission(user, resource, action) {
  if (!user) return false;

  const permissions = Array.isArray(user.permissions)
    ? user.permissions
    : DEFAULT_ROLE_PERMISSIONS[user.role] || [];

  return (
    permissions.includes(`${resource}:${action}`) ||
    permissions.includes(`${resource}:${ACTIONS.MANAGE}`) ||
    permissions.includes("*:*")
  );
}