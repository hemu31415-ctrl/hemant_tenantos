import axios from "axios";
import { resolveTenantContext } from "../utils/tenantParser.js";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 3000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getSessionStorageKey(tenantSlug) {
  return `tenantos_session_${tenantSlug || "default"}`;
}

apiClient.interceptors.request.use((config) => {
  const { tenantSlug } = resolveTenantContext();
  if (tenantSlug) {
    const raw = localStorage.getItem(getSessionStorageKey(tenantSlug));
    if (raw) {
      try {
        const session = JSON.parse(raw);
        if (session?.token) {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
      } catch {
        // Ignore malformed local storage data
      }
    }
  }
  return config;
});

export default apiClient;