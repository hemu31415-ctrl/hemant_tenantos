import { reducedMotionReset } from "../../styles/animations.js";
import styled from "styled-components";


export const Card = styled.div`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius};
  padding: ${({ $padding }) => $padding || "1.5rem"};
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
  ${reducedMotionReset}
`;

export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: ${({ $size }) => ($size === "sm" ? "0.45rem 0.85rem" : "0.65rem 1.2rem")};
  border-radius: 8px;
  font-size: ${({ $size }) => ($size === "sm" ? "0.85rem" : "0.95rem")};
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.1s ease, background-color 0.15s ease;
  ${reducedMotionReset}

  border: 1px solid
    ${({ $variant, theme }) => {
      if ($variant === "secondary" || $variant === "ghost") return theme.border;
      if ($variant === "danger") return theme.danger;
      return theme.primary;
    }};

  background: ${({ $variant, theme }) => {
    if ($variant === "secondary") return theme.surface;
    if ($variant === "ghost") return "transparent";
    if ($variant === "danger") return theme.danger;
    return theme.primary;
  }};

  color: ${({ $variant, theme }) => {
    if ($variant === "secondary" || $variant === "ghost") return theme.text;
    return "#ffffff";
  }};

  &:hover:not(:disabled) {
    opacity: 0.9;
  }
    &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
`;

export const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`;

export const Input = styled.input`
  width: 100%;
  padding: 0.6rem 0.8rem;
  border: 1px solid ${({ $hasError, theme }) => ($hasError ? theme.danger : theme.border)};
  border-radius: 8px;
  font-size: 0.95rem;
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};

  &:focus {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: 1px;
  }
`;

export const ErrorText = styled.span`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.danger};
`;

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;

  background: ${({ $tone, theme }) => {
    if ($tone === "success") return theme.successBg;
    if ($tone === "warning") return theme.warningBg;
    if ($tone === "danger") return theme.dangerBg;
    return theme.surfaceMuted;
  }};

  color: ${({ $tone, theme }) => {
    if ($tone === "success") return theme.success;
    if ($tone === "warning") return theme.warning;
    if ($tone === "danger") return theme.danger;
    return theme.textMuted;
  }};
`;

export const FullPageCenter = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: ${({ theme }) => theme.bg};
`;