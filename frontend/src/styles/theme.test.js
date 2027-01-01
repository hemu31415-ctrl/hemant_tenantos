import { describe, expect, it } from "vitest";
import { buildTenantTheme } from "./theme.js";

describe("buildTenantTheme", () => {
  it("builds theme using tenant primary and secondary colors", () => {
    const theme = buildTenantTheme({
      companyName: "Acme Corp",
      primaryColor: "#059669",
      secondaryColor: "#065f46",
    });
      

    expect(theme.primary).toBe("#059669");
    expect(theme.secondary).toBe("#065f46");
    expect(theme.logoText).toBe("AC");
  });
  it("supports dark mode while keeping tenant brand colors", () => {
    const theme = buildTenantTheme(
      { companyName: "Company A", primaryColor: "#2563eb" },
      "dark"
    );
    expect(theme.mode).toBe("dark");
    expect(theme.bg).toBe("#0f172a");
    expect(theme.surface).toBe("#1e293b");
    expect(theme.primary).toBe("#2563eb");
  });

  it("falls back to safe defaults when tenant is null", () => {
    const theme = buildTenantTheme(null);
    expect(theme.primary).toBe("#2563eb");
    expect(theme.companyName).toBe("TenantOS");
    expect(theme.logoText).toBe("TO");
  });
});