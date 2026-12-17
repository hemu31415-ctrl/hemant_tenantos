import styled from "styled-components";
import { Badge, Button, Card, FullPageCenter } from "./UI.jsx";

const StatusCard = styled(Card)`
  width: 100%;
  max-width: 480px;
  text-align: center;
`;

const Title = styled.h1`
  margin: 0.75rem 0 0.5rem;
  font-size: 1.35rem;
`;

const Message = styled.p`
  margin: 0 0 1.25rem;
  color: ${({ theme }) => theme.textMuted};
`;

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export function TenantStatusScreen({ mode = "loading", error, tenantSlug }) {
  if (mode === "loading") {
    return (
      <FullPageCenter>
        <StatusCard>
          <Badge>TenantOS</Badge>
          <Title>Loading Workspace...</Title>
          <Message>Resolving tenant identity and theme configuration.</Message>
        </StatusCard>
      </FullPageCenter>
    );
  }

  return (
    <FullPageCenter>
      <StatusCard>
        <Badge $tone="danger">Workspace Unavailable</Badge>
        <Title>Cannot Open Workspace</Title>
        <Message>{error}</Message>
        {tenantSlug && (
          <Message style={{ fontSize: "0.85rem" }}>
            Requested tenant: <strong>{tenantSlug}</strong>
          </Message>
        )}
        <Actions>
          <Button as="a" href="?tenant=company-a">
            Open Company A
          </Button>
          <Button as="a" href="?tenant=company-b" $variant="secondary">
            Open Company B
          </Button>
        </Actions>
      </StatusCard>
    </FullPageCenter>
  );
}