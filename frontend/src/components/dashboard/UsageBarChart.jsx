import { useState } from "react";
import styled from "styled-components";
import { reducedMotionReset } from "../../styles/animations.js";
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
  height: 185px;
  padding-top: 2rem;
`;

const BarColumn = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  height: 100%;
  justify-content: flex-end;
  cursor: pointer;

  &:focus {
    outline: none;
  }
`;

const Tooltip = styled.div`
  position: absolute;
  bottom: calc(100% - 14px);
  background: ${({ theme }) => theme.text};
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 600;
  padding: 0.3rem 0.55rem;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateY(${({ $visible }) => ($visible ? "0" : "4px")});
  transition: opacity 0.15s ease, transform 0.15s ease;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
  z-index: 5;
  ${reducedMotionReset}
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
  opacity: ${({ $dimmed }) => ($dimmed ? 0.55 : 1)};
  transform: ${({ $active }) => ($active ? "scaleX(1.08)" : "scaleX(1)")};
  transition: height 0.25s ease, opacity 0.15s ease, transform 0.15s ease;
  ${reducedMotionReset}
`;

const DayLabel = styled.span`
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ $active, theme }) => ($active ? theme.primary : theme.textMuted)};
`;

export function UsageBarChart({ data = [] }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const maxVal = Math.max(...data.map((d) => d.requests), 1);

  return (
    <Card>
      <Header>
        <Title>API Requests (Last 7 Days)</Title>
        <Subtitle>Hover any bar for exact count</Subtitle>
      </Header>

      <BarsContainer onMouseLeave={() => setHoveredDay(null)}>
        {data.map((item) => {
          const heightPct = Math.round((item.requests / maxVal) * 100);
          const isActive = hoveredDay === item.day;
          const isDimmed = hoveredDay !== null && !isActive;

          return (
            <BarColumn
              key={item.day}
              tabIndex={0}
              aria-label={`${item.day}: ${item.requests.toLocaleString()} API requests`}
              onMouseEnter={() => setHoveredDay(item.day)}
              onFocus={() => setHoveredDay(item.day)}
              onBlur={() => setHoveredDay(null)}
            >
              <Tooltip $visible={isActive}>
                {item.requests.toLocaleString()} calls ({heightPct}%)
              </Tooltip>
              <BarValue>{(item.requests / 1000).toFixed(1)}k</BarValue>
              <BarFill $heightPct={heightPct} $active={isActive} $dimmed={isDimmed} />
              <DayLabel $active={isActive}>{item.day}</DayLabel>
            </BarColumn>
          );
        })}
      </BarsContainer>
    </Card>
  );
}