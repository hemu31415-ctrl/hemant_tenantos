import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TenantProvider } from "./contexts/TenantContext.jsx";
import { TenantThemeProvider } from "./contexts/ThemeProvider.jsx";
import App from "./App.jsx";
import { ToastProvider } from "./contexts/ToastContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TenantProvider>
      <TenantThemeProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </TenantThemeProvider>
    </TenantProvider>
  </StrictMode>
);
