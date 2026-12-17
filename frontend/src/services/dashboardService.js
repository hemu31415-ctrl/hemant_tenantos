import apiClient from "./apiClient.js";

const MOCK_DASHBOARDS = {
  "company-a": {
    stats: {
      totalUsers: 48,
      activeUsers: 44,
      customRoles: 4,
      apiRequestsUsed: 68400,
      apiQuotaLimit: 100000,
      planName: "Enterprise Pro",
    },
    roleBreakdown: [
      { role: "Admin", count: 4 },
      { role: "Manager", count: 14 },
      { role: "Viewer", count: 30 },
    ],
    dailyApiUsage: [
      { day: "Mon", requests: 8200 },
      { day: "Tue", requests: 9400 },
      { day: "Wed", requests: 11200 },
      { day: "Thu", requests: 10100 },
      { day: "Fri", requests: 12800 },
      { day: "Sat", requests: 8900 },
      { day: "Sun", requests: 7800 },
    ],
    recentActivities: [
      { id: "a1", actor: "Aarav Mehta", action: "Updated Manager role permissions", time: "12 mins ago", type: "rbac" },
      { id: "a2", actor: "Priya Sharma", action: "Exported Q4 compliance report", time: "1 hour ago", type: "report" },
      { id: "a3", actor: "System Billing", action: "Synced Stripe metered API usage", time: "3 hours ago", type: "billing" },
      { id: "a4", actor: "Aarav Mehta", action: "Invited neha@company-a.com as Manager", time: "Yesterday", type: "user" },
    ],
  },
  "company-b": {
    stats: {
      totalUsers: 22,
      activeUsers: 20,
      customRoles: 3,
      apiRequestsUsed: 24500,
      apiQuotaLimit: 50000,
      planName: "Growth",
    },
    roleBreakdown: [
      { role: "Admin", count: 2 },
      { role: "Manager", count: 6 },
      { role: "Viewer", count: 14 },
    ],
    dailyApiUsage: [
      { day: "Mon", requests: 3100 },
      { day: "Tue", requests: 3800 },
      { day: "Wed", requests: 4200 },
      { day: "Thu", requests: 3500 },
      { day: "Fri", requests: 4600 },
      { day: "Sat", requests: 2900 },
      { day: "Sun", requests: 2400 },
    ],
    recentActivities: [
      { id: "b1", actor: "Admin (Company B)", action: "Enabled strict tenant session timeout", time: "25 mins ago", type: "security" },
      { id: "b2", actor: "Finance Lead", action: "Viewed monthly Stripe invoice", time: "2 hours ago", type: "billing" },
      { id: "b3", actor: "System", action: "Verified database isolation health check", time: "5 hours ago", type: "system" },
    ],
  },
};

export async function fetchDashboardSummary(tenantSlug) {
  try {
    const response = await apiClient.get("/dashboard");
    return { ...response.data, isMock: false };
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || "Failed to load dashboard metrics.");
    }

    if (import.meta.env.DEV) {
      const data = MOCK_DASHBOARDS[tenantSlug] || MOCK_DASHBOARDS["company-a"];
      return { ...data, isMock: true };
    }

    throw new Error("Unable to reach dashboard service.");
  }
}