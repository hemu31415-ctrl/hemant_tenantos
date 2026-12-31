import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../../hooks/useAuth.js";
import { useTenant } from "../../hooks/useTenant.js";
import { ACTIONS, RESOURCES } from "../../utils/permissions.js";
import { withTenantQuery } from "../../utils/tenantUrl.js";
import { BrandLogo } from "../common/BrandLogo.jsx";
import { Badge, Button } from "../common/UI.jsx";
import { fadeSlideUp, reducedMotionReset } from "../../styles/animations.js";
import { useThemeMode } from "../../hooks/useThemeMode.js";

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  background: ${({ theme }) => theme.bg};
`;

const Backdrop = styled.div`
  display: ${({ $open }) => ($open ? "block" : "none")};
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 20;

  @media (min-width: 900px) {
    display: none;
  }
`;

const Sidebar = styled.aside`
  width: 250px;
  background: ${({ theme }) => theme.surface};
  border-right: 1px solid ${({ theme }) => theme.border};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.25rem 1rem;
  flex-shrink: 0;
  z-index: 30;

  @media (max-width: 899px) {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(${({ $open }) => ($open ? "0" : "-100%")});
    transition: transform 0.2s ease;
  }
`;

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: 1.75rem;
`;

const SidebarLink = styled(NavLink)`
  display: flex;
  align-items: center;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  font-size: 0.92rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textMuted};
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.surfaceMuted};
    color: ${({ theme }) => theme.text};
    text-decoration: none;
  }

  &[aria-current="page"] {
    background: ${({ theme }) => theme.primary};
    color: #ffffff;
    font-weight: 600;
  }
`;

const SidebarFooter = styled.div`
  padding-top: 1rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textMuted};
`;

const MainColumn = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Header = styled.header`
  background: ${({ theme }) => theme.surface};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  padding: 0.85rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const MenuButton = styled(Button)`
  @media (min-width: 900px) {
    display: none;
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const UserInfo = styled.div`
  text-align: right;
  font-size: 0.85rem;

  strong {
    display: block;
  }

  span {
    color: ${({ theme }) => theme.textMuted};
    font-size: 0.78rem;
  }
`;

const Content = styled.main`
  padding: 1.5rem;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  animation: ${fadeSlideUp} 0.25s ease-out;
  ${reducedMotionReset}
`;

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", resource: RESOURCES.DASHBOARD, action: ACTIONS.READ },
  { label: "Users", path: "/users", resource: RESOURCES.USERS, action: ACTIONS.READ },
  { label: "Roles & RBAC", path: "/roles", resource: RESOURCES.ROLES, action: ACTIONS.READ },
  { label: "Billing", path: "/billing", resource: RESOURCES.BILLING, action: ACTIONS.READ },
  { label: "Settings", path: "/settings", resource: RESOURCES.SETTINGS, action: ACTIONS.READ },
];
function getDevTenantUrl(slug) {
  const { protocol, hostname, port } = window.location;
  if (hostname.endsWith(".localhost")) {
    const portSuffix = port ? `:${port}` : "";
    return `${protocol}//${slug}.localhost${portSuffix}/dashboard`;
  }
  return `?tenant=${slug}`;
}
export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { tenant, tenantSlug } = useTenant();
  const { user, logout, can } = useAuth();
    const { mode, toggleMode } = useThemeMode();

  const visibleNavItems = NAV_ITEMS.filter((item) => can(item.resource, item.action));

  return (
    <Shell>
      <Backdrop $open={mobileOpen} onClick={() => setMobileOpen(false)} />

      <Sidebar $open={mobileOpen}>
        <div>
          <BrandLogo showTagline />
          <NavList aria-label="Workspace navigation">
            {visibleNavItems.map((item) => (
              <SidebarLink
                key={item.path}
                to={withTenantQuery(item.path)}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </SidebarLink>
            ))}
          </NavList>
        </div>

        <SidebarFooter>
          <div>Workspace: <strong>{tenant?.companyName}</strong></div>
                    {import.meta.env.DEV && (
            <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
              <a href={getDevTenantUrl("company-a")}>Company A</a>
              <span>·</span>
              <a href={getDevTenantUrl("company-b")}>Company B</a>
            </div>
          )}
        </SidebarFooter>
      </Sidebar>

      <MainColumn>
        <Header>
          <HeaderLeft>
            <MenuButton
              type="button"
              $size="sm"
              $variant="secondary"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              Menu
            </MenuButton>
            <Badge $tone="success">{tenantSlug}</Badge>
          </HeaderLeft>

          <HeaderRight>
                        <Button
              type="button"
              $size="sm"
              $variant="secondary"
              onClick={toggleMode}
              aria-label="Toggle color theme"
            >
              {mode === "light" ? "Dark Mode" : "Light Mode"}
            </Button>
            <UserInfo>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </UserInfo>
            <Badge>{user?.role}</Badge>
            <Button type="button" $size="sm" $variant="secondary" onClick={logout}>
              Logout
            </Button>
          </HeaderRight>
        </Header>

        <Content>
          <Outlet />
        </Content>
      </MainColumn>
    </Shell>
  );
}