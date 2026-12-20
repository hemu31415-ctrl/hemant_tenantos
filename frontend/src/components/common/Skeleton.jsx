import styled from "styled-components";
import { pulseShimmer, reducedMotionReset } from "../../styles/animations.js";
import { Card } from "./UI.jsx";

export const SkeletonBlock = styled.div`
  width: ${({ $width }) => $width || "100%"};
  height: ${({ $height }) => $height || "16px"};
  border-radius: ${({ $radius }) => $radius || "6px"};
  background: ${({ theme }) => theme.surfaceMuted};
  animation: ${pulseShimmer} 1.4s ease-in-out infinite;
  ${reducedMotionReset}
`;

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <StatsGrid>
        {[1, 2, 3, 4].map((n) => (
          <Card key={n}>
            <Stack>
              <SkeletonBlock $width="55%" $height="12px" />
              <SkeletonBlock $width="40%" $height="28px" />
              <SkeletonBlock $width="70%" $height="12px" />
            </Stack>
          </Card>
        ))}
      </StatsGrid>
      <Card>
        <Stack>
          <SkeletonBlock $width="30%" $height="18px" />
          <SkeletonBlock $height="140px" $radius="8px" />
        </Stack>
      </Card>
    </div>
  );
}

export function TableSkeleton({ rows = 4 }) {
  return (
    <Card aria-busy="true" aria-label="Loading table">
      <Stack>
        <SkeletonBlock $width="35%" $height="20px" />
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonBlock key={i} $height="36px" />
        ))}
      </Stack>
    </Card>
  );
}