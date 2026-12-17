import styled from "styled-components";
import { Card } from "../common/UI.jsx";

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 1.25rem;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1rem;
`;

const Subtitle = styled.span`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.textMuted};
`;

const BarsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.75rem;
  align-items: end;
  height: 170px;
  padding-top: 1rem;
`;

const BarColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  height: 100%;
  justify-content: flex-end;
`;

const BarValue = styled.span`
  font-size: 0.72rem;
  color: ${({ theme }) => theme.textMuted};
`;

const BarFill = styled.div`
  width: 100%;
  max-width: 36px;
  height: ${({ $heightPct }) => `${Math.max($heightPct, 8)}%`};
  background: linear-gradient(180deg, var(--color-primary), var(--color-secondary));
  border-radius: 6px 6px 2px 2px;
  transition: height 0.25s ease;
`;

const DayLabel = styled.span`
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};
`;

export function UsageBarChart({ data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.requests), 1);

  return (
    <Card>
      <Header>
        <Title>API Requests (Last 7 Days)</Title>
        <Subtitle>Metered per tenant</Subtitle>
      </Header>

      <BarsContainer>
        {data.map((item) => {
          const heightPct = Math.round((item.requests / maxVal) * 100);
          return (
            <BarColumn key={item.day}>
              <BarValue>{(item.requests / 1000).toFixed(1)}k</BarValue>
              <BarFill $heightPct={heightPct} title={`${item.day}: ${item.requests.toLocaleString()} requests`} />
              <DayLabel>{item.day}</DayLabel>
            </BarColumn>
          );
        })}
      </BarsContainer>
    </Card>
  );
}