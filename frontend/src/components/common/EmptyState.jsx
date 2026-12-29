import styled from "styled-components";
import { Button } from "./UI.jsx";

const Wrapper = styled.div`
  text-align: center;
  padding: 2.25rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1.05rem;
  color: ${({ theme }) => theme.text};
`;

const Description = styled.p`
  margin: 0 0 0.5rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textMuted};
  max-width: 360px;
`;

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <Wrapper>
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
      {actionLabel && onAction && (
        <Button type="button" $size="sm" $variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Wrapper>
  );
}