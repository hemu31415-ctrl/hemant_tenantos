import { describe, expect, it } from "vitest";
import { parseTenantFromHostname, resolveTenantContext } from "./tenantParser.js";

describe("tenantParser", () => {
  it("extracts tenant slug from production subdomain", () => {
    expect(parseTenantFromHostname("company-a.tenantos.com")).toBe("company-a");
    expect(parseTenantFromHostname("Company-B.TenantOS.com:443")).toBe("company-b");
  });

  it("extracts tenant slug from *.localhost", () => {
    expect(parseTenantFromHostname("company-b.localhost:5173")).toBe("company-b");
  });

  it("rejects reserved, nested, and invalid subdomains", () => {
    expect(parseTenantFromHostname("www.tenantos.com")).toBeNull();
    expect(parseTenantFromHostname("api.tenantos.com")).toBeNull();
    expect(parseTenantFromHostname("admin.tenantos.com")).toBeNull();
    expect(parseTenantFromHostname("a.b.tenantos.com")).toBeNull();
    expect(parseTenantFromHostname("tenantos.com")).toBeNull();
    expect(parseTenantFromHostname("-bad-.tenantos.com")).toBeNull();
  });

  it("supports ?tenant= query param only in dev on localhost", () => {
    expect(
      resolveTenantContext({ hostname: "localhost", search: "?tenant=company-b", isDev: true })
    ).toEqual({ tenantSlug: "company-b", source: "query", error: null });

    const prodLocal = resolveTenantContext({
      hostname: "localhost",
      search: "?tenant=company-b",
      isDev: false,
    });
    expect(prodLocal.tenantSlug).toBeNull();
    expect(prodLocal.source).toBe("invalid");
  });
});