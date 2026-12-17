import { useCallback, useEffect, useState } from "react";
import { TenantContext } from "../hooks/useTenant.js";
import { fetchTenantBySlug, updateTenantSettings } from "../services/tenantService.js";
import { resolveTenantContext } from "../utils/tenantParser.js";

export function TenantProvider({ children }) {
  const resolved = resolveTenantContext();

  const [tenant, setTenant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMockFallback, setIsMockFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTenant() {
      if (!resolved.tenantSlug) {
        setError(resolved.error || "Invalid tenant hostname.");
        setIsLoading(false);
        return;
      }

      try {
        const result = await fetchTenantBySlug(resolved.tenantSlug);
        if (!cancelled) {
          setTenant(result.tenant);
          setIsMockFallback(result.isMockFallback);
          setError(null);
          document.title = `${result.tenant.companyName} | TenantOS`;
        }
      } catch (err) {
        if (!cancelled) {
          setTenant(null);
          setError(err.message);
          document.title = "Workspace Unavailable | TenantOS";
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadTenant();

    return () => {
      cancelled = true;
    };
  }, [resolved.tenantSlug, resolved.error]);

  const updateTenant = useCallback(
    async (updates) => {
      const updated = await updateTenantSettings(resolved.tenantSlug, updates);
      setTenant(updated);
      document.title = `${updated.companyName} | TenantOS`;
      return updated;
    },
    [resolved.tenantSlug]
  );

  const value = {
    tenant,
    tenantSlug: resolved.tenantSlug,
    source: resolved.source,
    isMockFallback,
    isLoading,
    error,
    updateTenant,
  };

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}