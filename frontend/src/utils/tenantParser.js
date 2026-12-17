export const MAIN_DOMAIN = "tenantos.com";

export const RESERVED_SUBDOMAINS = ["www", "api", "admin", "app"];

// Lowercase letters/numbers; hyphens allowed only between characters (matches backend parser)
export const TENANT_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/**
 * Checks whether a candidate string is a valid, non-reserved tenant slug.
 */
export function isValidTenantSlug(slug) {
  if (!slug || typeof slug !== "string") {
    return false;
  }

  const normalized = slug.trim().toLowerCase();
  if (RESERVED_SUBDOMAINS.includes(normalized)) {
    return false;
  }

  return TENANT_SLUG_PATTERN.test(normalized);
}

/**
 * Extracts a tenant slug from hostnames like:
 * - company-a.tenantos.com (production)
 * - company-a.localhost:5173 (local browser subdomain testing)
 * Returns null for plain localhost, root domain, reserved subdomains, or multi-level subdomains.
 */
export function parseTenantFromHostname(hostname) {
  if (!hostname || typeof hostname !== "string") {
    return null;
  }

  // Remove whitespace, lowercase, and strip port (e.g. ":5173")
  const normalizedHost = hostname.trim().toLowerCase().replace(/:\d+$/, "");

  if (!normalizedHost || normalizedHost === "localhost" || normalizedHost === "127.0.0.1") {
    return null;
  }

  let subdomain = null;

  if (normalizedHost.endsWith(`.${MAIN_DOMAIN}`)) {
    subdomain = normalizedHost.slice(0, -(MAIN_DOMAIN.length + 1));
  } else if (normalizedHost.endsWith(".localhost")) {
    subdomain = normalizedHost.slice(0, -".localhost".length);
  } else {
    return null;
  }

  // Disallow nested subdomains like a.b.tenantos.com
  if (!subdomain || subdomain.includes(".")) {
    return null;
  }

  return isValidTenantSlug(subdomain) ? subdomain : null;
}

/**
 * Resolves the active tenant slug and how it was determined.
 * In development (localhost / 127.0.0.1), supports `?tenant=<slug>` and a safe dev fallback.
 */
export function resolveTenantContext(options = {}) {
  const defaultHostname = typeof window !== "undefined" ? window.location.hostname : "";
  const defaultSearch = typeof window !== "undefined" ? window.location.search : "";
  const defaultIsDev = Boolean(import.meta.env?.DEV);

  const {
    hostname = defaultHostname,
    search = defaultSearch,
    isDev = defaultIsDev,
    defaultDevTenant = "company-a",
  } = options;

  // 1. Always prefer an explicit subdomain (production or *.localhost)
  const subdomainSlug = parseTenantFromHostname(hostname);
  if (subdomainSlug) {
    return {
      tenantSlug: subdomainSlug,
      source: "subdomain",
      error: null,
    };
  }

  const normalizedHost = String(hostname).trim().toLowerCase().replace(/:\d+$/, "");
  const isLocalHost = normalizedHost === "localhost" || normalizedHost === "127.0.0.1";

  // 2. Local development convenience ONLY (never relied on for production security)
  if (isDev && isLocalHost) {
    const params = new URLSearchParams(search);
    const queryTenant = params.get("tenant");

    if (queryTenant !== null) {
      const normalizedQuery = queryTenant.trim().toLowerCase();
      if (isValidTenantSlug(normalizedQuery)) {
        return {
          tenantSlug: normalizedQuery,
          source: "query",
          error: null,
        };
      }
      return {
        tenantSlug: null,
        source: "query",
        error: `Invalid tenant identifier "${queryTenant}" in URL parameter.`,
      };
    }

    return {
      tenantSlug: defaultDevTenant,
      source: "dev-fallback",
      error: null,
    };
  }

  return {
    tenantSlug: null,
    source: "invalid",
    error: "No valid tenant workspace found for this hostname.",
  };
}