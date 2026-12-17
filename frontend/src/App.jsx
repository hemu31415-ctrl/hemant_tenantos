import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/auth/ProtectedRoute.jsx";
import { TenantStatusScreen } from "./components/common/TenantStatusScreen.jsx";
import { AppLayout } from "./components/layout/AppLayout.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { useTenant } from "./hooks/useTenant.js";
import { AccessDeniedPage } from "./pages/AccessDeniedPage.jsx";
import { BillingPage } from "./pages/BillingPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { RolesPage } from "./pages/RolesPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";
import { UsersPage } from "./pages/UsersPage.jsx";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage.jsx";
import { LoginPage } from "./pages/auth/LoginPage.jsx";
import { RegisterPage } from "./pages/auth/RegisterPage.jsx";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage.jsx";
import { ACTIONS, RESOURCES } from "./utils/permissions.js";
import { withTenantQuery } from "./utils/tenantUrl.js";

function App() {
  const { tenantSlug, isLoading, error } = useTenant();

  if (isLoading) {
    return <TenantStatusScreen mode="loading" />;
  }

  if (error) {
    return <TenantStatusScreen mode="error" error={error} tenantSlug={tenantSlug} />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/access-denied"
            element={
              <ProtectedRoute>
                <AccessDeniedPage />
              </ProtectedRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredPermission={{ resource: RESOURCES.DASHBOARD, action: ACTIONS.READ }}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredPermission={{ resource: RESOURCES.USERS, action: ACTIONS.READ }}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/roles"
              element={
                <ProtectedRoute requiredPermission={{ resource: RESOURCES.ROLES, action: ACTIONS.READ }}>
                  <RolesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/billing"
              element={
                <ProtectedRoute requiredPermission={{ resource: RESOURCES.BILLING, action: ACTIONS.READ }}>
                  <BillingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute requiredPermission={{ resource: RESOURCES.SETTINGS, action: ACTIONS.READ }}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to={withTenantQuery("/dashboard")} replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;