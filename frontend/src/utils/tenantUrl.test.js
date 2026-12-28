import { describe, expect, it } from "vitest";
import { withTenantQuery } from "./tenantUrl.js";

describe("withTenantQuery", () => {
  it("preserves ?tenant= parameter when present", () => {
    expect(withTenantQuery("/dashboard", "?tenant=company-b")).toBe(
      "/dashboard?tenant=company-b"
    );
  });

  it("appends with & when path already has query params", () => {
    expect(withTenantQuery("/users?page=2", "?tenant=company-a")).toBe(
      "/users?page=2&tenant=company-a"
    );
  });

  it("leaves path unchanged when no tenant query exists", () => {
    expect(withTenantQuery("/dashboard", "")).toBe("/dashboard");
  });
});