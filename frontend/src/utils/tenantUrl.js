/**
 * Preserves `?tenant=<slug>` during localhost dev navigation so redirects
 * do not lose the selected dev tenant.
 */
export function withTenantQuery(path, currentSearch = window.location.search) {
  const params = new URLSearchParams(currentSearch);
  const tenantParam = params.get("tenant");

  if (!tenantParam) {
    return path;
  }

  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}tenant=${encodeURIComponent(tenantParam)}`;
}