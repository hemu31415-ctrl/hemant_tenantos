function getInitials(name) {
  if (!name || typeof name !== "string") {
    return "TO";
  }
  const words = name.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function buildTenantTheme(tenant) {
  const primary = tenant?.branding?.primaryColor || tenant?.primaryColor || "#2563eb";
  const secondary = tenant?.branding?.secondaryColor || tenant?.secondaryColor || "#1e40af";
  const companyName = tenant?.companyName || "TenantOS";
  const logoUrl = tenant?.branding?.logoUrl || tenant?.logoUrl || "";
    const logoText =
    tenant?.branding?.logoText ||
    tenant?.logoText ||
    (tenant?.companyName ? getInitials(tenant.companyName) : "TO");

  return {
    primary,
    secondary,
    companyName,
    logoUrl,
    logoText,
    bg: "#f8fafc",
    surface: "#ffffff",
    surfaceMuted: "#f1f5f9",
    text: "#0f172a",
    textMuted: "#64748b",
    border: "#e2e8f0",
    success: "#16a34a",
    successBg: "#dcfce7",
    warning: "#d97706",
    warningBg: "#fef3c7",
    danger: "#dc2626",
    dangerBg: "#fee2e2",
    radius: "10px",
  };
}

export function applyCssVariables(theme) {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", theme.primary);
  root.style.setProperty("--color-secondary", theme.secondary);
  root.style.setProperty("--color-bg", theme.bg);
  root.style.setProperty("--color-surface", theme.surface);
  root.style.setProperty("--color-surface-muted", theme.surfaceMuted);
  root.style.setProperty("--color-text", theme.text);
  root.style.setProperty("--color-text-muted", theme.textMuted);
  root.style.setProperty("--color-border", theme.border);
  root.style.setProperty("--color-danger", theme.danger);
  root.style.setProperty("--color-success", theme.success);
}