import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { withTenantQuery } from "../../utils/tenantUrl.js";
import { TenantStatusScreen } from "../common/TenantStatusScreen.jsx";

export function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, isAuthLoading, can } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <TenantStatusScreen mode="loading" />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={withTenantQuery("/login")}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (
    requiredPermission &&
    !can(requiredPermission.resource, requiredPermission.action)
  ) {
    return <Navigate to={withTenantQuery("/access-denied")} replace />;
  }

  return children;
}