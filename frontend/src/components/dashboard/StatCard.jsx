import styled from "styled-components";
import { Card } from "../common/UI.jsx";

const Wrapper = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
`;

const Label = styled.span`
  font-size: 0.82rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};
`;

const Value = styled.div`
  font-size: 1.65rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const Hint = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.primary};
  font-weight: 500;
`;

export function StatCard({ label, value, hint }) {
  return (
    <Wrapper>
      <Label>{label}</Label>
      <Value>{value}</Value>
      {hint && <Hint>{hint}</Hint>}
    </Wrapper>
  );
}