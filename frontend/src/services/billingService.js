import apiClient from "./apiClient.js";

export const BILLING_PLANS = [
  {
    id: "starter",
    name: "Starter",
    monthlyPrice: 29,
    apiQuotaLimit: 25000,
    features: ["Up to 10 team members", "25,000 API calls / mo", "Default RBAC roles"],
  },
  {
    id: "growth",
    name: "Growth",
    monthlyPrice: 79,
    apiQuotaLimit: 50000,
    features: ["Up to 50 team members", "50,000 API calls / mo", "Custom RBAC & White-Label UI"],
  },
  {
    id: "enterprise",
    name: "Enterprise Pro",
    monthlyPrice: 199,
    apiQuotaLimit: 100000,
    features: ["Unlimited team members", "100,000 API calls / mo", "Dedicated DB isolation & SLA"],
  },
];

function getBillingStorageKey(tenantSlug) {
  return `tenantos_billing_${tenantSlug || "default"}`;
}

function getDefaultBilling(tenantSlug) {
  const isCompanyB = tenantSlug === "company-b";
  return {
    planId: isCompanyB ? "growth" : "enterprise",
    status: "active",
    billingCycle: "Monthly",
    nextRenewalDate: "2027-01-01",
    apiRequestsUsed: isCompanyB ? 24500 : 68400,
    dailyUsage: isCompanyB
      ? [
          { day: "Mon", requests: 3100 },
          { day: "Tue", requests: 3800 },
          { day: "Wed", requests: 4200 },
          { day: "Thu", requests: 3500 },
          { day: "Fri", requests: 4600 },
          { day: "Sat", requests: 2900 },
          { day: "Sun", requests: 2400 },
        ]
      : [
          { day: "Mon", requests: 8200 },
          { day: "Tue", requests: 9400 },
          { day: "Wed", requests: 11200 },
          { day: "Thu", requests: 10100 },
          { day: "Fri", requests: 12800 },
          { day: "Sat", requests: 8900 },
          { day: "Sun", requests: 7800 },
        ],
    invoices: [
      {
        id: `INV-${tenantSlug.toUpperCase()}-003`,
        date: "2026-12-01",
        amount: isCompanyB ? "$79.00" : "$199.00",
        status: "Paid",
        description: `${isCompanyB ? "Growth" : "Enterprise Pro"} Plan + Metered API Usage`,
      },
      {
        id: `INV-${tenantSlug.toUpperCase()}-002`,
        date: "2026-11-01",
        amount: isCompanyB ? "$79.00" : "$199.00",
        status: "Paid",
        description: `${isCompanyB ? "Growth" : "Enterprise Pro"} Plan + Metered API Usage`,
      },
      {
        id: `INV-${tenantSlug.toUpperCase()}-001`,
        date: "2026-10-01",
        amount: "$29.00",
        status: "Paid",
        description: "Starter Plan Onboarding",
      },
    ],
  };
}

function readMockBilling(tenantSlug) {
  const key = getBillingStorageKey(tenantSlug);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // Ignore malformed storage
    }
  }
  const defaults = getDefaultBilling(tenantSlug);
  localStorage.setItem(key, JSON.stringify(defaults));
  return defaults;
}

export async function fetchBillingOverview(tenantSlug) {
  try {
    const response = await apiClient.get("/billing");
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to load billing details.");
    }
    if (import.meta.env.DEV) {
      return readMockBilling(tenantSlug);
    }
    throw new Error("Unable to reach billing service.");
  }
}

export async function changeSubscriptionPlan(tenantSlug, planId) {
  try {
    const response = await apiClient.post("/billing/plan", { planId });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to update subscription plan.");
    }
    if (import.meta.env.DEV) {
      const current = readMockBilling(tenantSlug);
      const updated = { ...current, planId };
      localStorage.setItem(getBillingStorageKey(tenantSlug), JSON.stringify(updated));
      return updated;
    }
    throw new Error("Unable to update plan.");
  }
}