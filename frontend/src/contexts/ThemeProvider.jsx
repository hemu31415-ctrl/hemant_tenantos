import { useEffect, useMemo } from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { useTenant } from "../hooks/useTenant.js";
import GlobalStyles from "../styles/GlobalStyles.js";
import { applyCssVariables, buildTenantTheme } from "../styles/theme.js";

export function TenantThemeProvider({ children }) {
  const { tenant } = useTenant();

  const theme = useMemo(() => buildTenantTheme(tenant), [tenant]);

  useEffect(() => {
    applyCssVariables(theme);
  }, [theme]);

  return (
    <StyledThemeProvider theme={theme}>
      <GlobalStyles />
      {children}
    </StyledThemeProvider>
  );
}