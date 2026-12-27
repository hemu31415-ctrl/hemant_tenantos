import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TenantProvider } from "./contexts/TenantContext.jsx";
import { TenantThemeProvider } from "./contexts/ThemeProvider.jsx";
import App from "./App.jsx";
import { ToastProvider } from "./contexts/ToastContext.jsx";
import { ErrorBoundary } from "./components/common/ErrorBoundary.jsx";
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TenantProvider>
      <TenantThemeProvider>
        <ToastProvider>
          createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TenantProvider>
      <TenantThemeProvider>
        <ToastProvider>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </ToastProvider>
      </TenantThemeProvider>
    </TenantProvider>
  </StrictMode>
);
          <App />
        </ToastProvider>
      </TenantThemeProvider>
    </TenantProvider>
  </StrictMode>
);
