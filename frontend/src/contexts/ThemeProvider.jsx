import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { ThemeModeContext } from "../hooks/useThemeMode.js";
import { useTenant } from "../hooks/useTenant.js";
import GlobalStyles from "../styles/GlobalStyles.js";
import { applyCssVariables, buildTenantTheme } from "../styles/theme.js";

export function TenantThemeProvider({ children }) {
  const { tenant } = useTenant();
  const [mode, setMode] = useState(() => localStorage.getItem("tenantos_color_mode") || "light");

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("tenantos_color_mode", next);
      return next;
    });
  }, []);

  const theme = useMemo(() => buildTenantTheme(tenant, mode), [tenant, mode]);

  useEffect(() => {
    applyCssVariables(theme);
  }, [theme]);

  return (
    <ThemeModeContext.Provider value={{ mode, toggleMode }}>
      <StyledThemeProvider theme={theme}>
        <GlobalStyles />
        {children}
      </StyledThemeProvider>
    </ThemeModeContext.Provider>
  );
}