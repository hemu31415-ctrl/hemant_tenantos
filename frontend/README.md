# TenantOS Frontend

Multi-tenant, white-label React frontend for **TenantOS**.

## Folder Architecture

- `src/components/` — Reusable UI primitives (`UI.jsx`, `Modal.jsx`, `BrandLogo.jsx`), layout (`AppLayout.jsx`), auth guards (`ProtectedRoute.jsx`, `Can.jsx`), and dashboard widgets.
- `src/contexts/` & `src/hooks/` — `TenantContext` (`useTenant`), `ThemeProvider`, and `AuthContext` (`useAuth`).
- `src/pages/` — Auth screens, Dashboard, Users, Roles & RBAC Matrix, Billing, Settings, and Access Denied.
- `src/services/` — Axios client (`apiClient.js`) and API service layer (`tenantService`, `authService`, `dashboardService`, `userService`, `rbacService`, `billingService`) with local-dev mock fallback when the backend is offline.
- `src/styles/` — White-label theme builder (`theme.js`), CSS variables, and `GlobalStyles.js`.
- `src/utils/` — Subdomain hostname parser (`tenantParser.js`), RBAC permission checker (`permissions.js`), and dev URL helper (`tenantUrl.js`).

## Local Development

```powershell
cd frontend
npm install
npm run dev
```

### Testing Multiple Tenants Locally
- Subdomain routing: `http://company-a.localhost:5173` or `http://company-b.localhost:5173`
- Query fallback (dev mode only): `http://localhost:5173/?tenant=company-b`
- Suspended workspace test: `http://localhost:5173/?tenant=company-c`

## Quality Commands

```powershell
npm run lint
npm test
npm run build
```

## Security Note
Frontend RBAC (`<ProtectedRoute>` and `<Can>`) controls UI visibility only. Tenant isolation, JWT verification, and authorization checks must always be enforced on the Express backend.