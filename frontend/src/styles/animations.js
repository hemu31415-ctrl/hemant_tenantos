import { css, keyframes } from "styled-components";

export const fadeSlideUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const pulseShimmer = keyframes`
  0%, 100% {
    opacity: 0.55;
  }
  50% {
    opacity: 1;
  }
`;

export const reducedMotionReset = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;