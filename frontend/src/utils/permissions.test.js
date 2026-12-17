import { describe, expect, it } from "vitest";
import { ACTIONS, hasPermission, RESOURCES } from "./permissions.js";

describe("hasPermission", () => {
  it("returns false when user is null", () => {
    expect(hasPermission(null, RESOURCES.USERS, ACTIONS.READ)).toBe(false);
  });

  it("grants Admin full role and user permissions", () => {
    const admin = { role: "Admin" };
    expect(hasPermission(admin, RESOURCES.USERS, ACTIONS.CREATE)).toBe(true);
    expect(hasPermission(admin, RESOURCES.ROLES, ACTIONS.DELETE)).toBe(true);
    expect(hasPermission(admin, RESOURCES.BILLING, ACTIONS.UPDATE)).toBe(true);
  });

  it("restricts Viewer to read-only permitted resources", () => {
    const viewer = { role: "Viewer" };
    expect(hasPermission(viewer, RESOURCES.DASHBOARD, ACTIONS.READ)).toBe(true);
    expect(hasPermission(viewer, RESOURCES.USERS, ACTIONS.READ)).toBe(true);
    expect(hasPermission(viewer, RESOURCES.USERS, ACTIONS.CREATE)).toBe(false);
    expect(hasPermission(viewer, RESOURCES.ROLES, ACTIONS.READ)).toBe(false);
    expect(hasPermission(viewer, RESOURCES.SETTINGS, ACTIONS.UPDATE)).toBe(false);
  });

  it("respects custom role permissions array", () => {
    const customUser = {
      role: "Billing Auditor",
      permissions: ["Dashboard:Read", "Billing:Read"],
    };
    expect(hasPermission(customUser, RESOURCES.BILLING, ACTIONS.READ)).toBe(true);
    expect(hasPermission(customUser, RESOURCES.BILLING, ACTIONS.UPDATE)).toBe(false);
  });
});