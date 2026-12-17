import apiClient from "./apiClient.js";

const DEV_MOCK_TENANTS = {
  "company-a": {
    companyName: "Company A",
    subdomain: "company-a",
    status: "active",
    primaryColor: "#2563eb",
    secondaryColor: "#1e40af",
    logoText: "CA",
    tagline: "Enterprise Cloud Operations",
  },
  "company-b": {
    companyName: "Company B",
    subdomain: "company-b",
    status: "active",
    primaryColor: "#059669",
    secondaryColor: "#065f46",
    logoText: "CB",
    tagline: "Financial Analytics Suite",
  },
  "company-c": {
    companyName: "Company C",
    subdomain: "company-c",
    status: "suspended",
    primaryColor: "#7c3aed",
    secondaryColor: "#5b21b6",
    logoText: "CC",
    tagline: "Suspended Workspace",
  },
};

function getBrandingStorageKey(tenantSlug) {
  return `tenantos_branding_${tenantSlug || "default"}`;
}

function mergeDevBrandingOverrides(tenantSlug, baseTenant) {
  try {
    const raw = localStorage.getItem(getBrandingStorageKey(tenantSlug));
    if (!raw) return baseTenant;
    return { ...baseTenant, ...JSON.parse(raw) };
  } catch {
    return baseTenant;
  }
}

export async function fetchTenantBySlug(tenantSlug) {
  try {
    const response = await apiClient.get("/tenant");
    const backendTenant = response.data?.tenant;

    if (!backendTenant) {
      throw new Error("Backend returned an empty tenant.");
    }
    if (backendTenant.status !== "active") {
      throw new Error(`Workspace "${backendTenant.companyName}" is suspended.`);
    }

    const fallbackColors = DEV_MOCK_TENANTS[backendTenant.subdomain] || {};
    return {
      tenant: {
        primaryColor: "#2563eb",
        secondaryColor: "#1e293b",
        ...fallbackColors,
        ...backendTenant,
      },
      isMockFallback: false,
    };
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Server rejected tenant request.");
    }

    if (import.meta.env.DEV) {
      const mock = DEV_MOCK_TENANTS[tenantSlug];
      if (!mock) {
        throw new Error(`Tenant "${tenantSlug}" not found.`);
      }
      if (mock.status !== "active") {
        throw new Error(`Workspace "${mock.companyName}" is suspended.`);
      }

      return {
        tenant: mergeDevBrandingOverrides(tenantSlug, mock),
        isMockFallback: true,
      };
    }

    throw new Error("Unable to reach TenantOS server.");
  }
}

export async function updateTenantSettings(tenantSlug, updates) {
  try {
    const response = await apiClient.patch("/tenant/branding", updates);
    return response.data?.tenant || response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to update tenant settings.");
    }
    if (import.meta.env.DEV) {
      const existing = mergeDevBrandingOverrides(
        tenantSlug,
        DEV_MOCK_TENANTS[tenantSlug] || { subdomain: tenantSlug, status: "active" }
      );
      const merged = { ...existing, ...updates };
      localStorage.setItem(getBrandingStorageKey(tenantSlug), JSON.stringify(merged));
      return merged;
    }
    throw new Error("Unable to update tenant settings.");
  }
}