import { Link } from "react-router-dom";
import styled from "styled-components";
import { Badge, Button, Card, FullPageCenter } from "../components/common/UI.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { withTenantQuery } from "../utils/tenantUrl.js";

const Box = styled(Card)`
  max-width: 480px;
  width: 100%;
  text-align: center;
`;

export function AccessDeniedPage() {
  const { user } = useAuth();

  return (
    <FullPageCenter>
      <Box>
        <Badge $tone="danger">403 Forbidden</Badge>
        <h1 style={{ margin: "0.75rem 0 0.5rem" }}>Access Denied</h1>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>
          Your current role (<strong>{user?.role || "Unknown"}</strong>) does not have permission to view this page.
        </p>
        <Button as={Link} to={withTenantQuery("/dashboard")}>
          Back to Dashboard
        </Button>
      </Box>
    </FullPageCenter>
  );
}