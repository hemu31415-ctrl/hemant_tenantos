import { useCallback, useState } from "react";
import styled from "styled-components";
import { ToastContext } from "../hooks/useToast.js";
import { fadeSlideUp, reducedMotionReset } from "../styles/animations.js";

const ToastStack = styled.div`
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  z-index: 100;
  max-width: 340px;
`;

const ToastItem = styled.div`
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 500;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.14);
  background: ${({ $tone, theme }) => {
    if ($tone === "danger") return theme.danger;
    if ($tone === "success") return theme.success;
    return theme.text;
  }};
  color: #ffffff;
  animation: ${fadeSlideUp} 0.2s ease-out;
  ${reducedMotionReset}
`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastStack role="status" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} $tone={t.tone}>
            {t.message}
          </ToastItem>
        ))}
      </ToastStack>
    </ToastContext.Provider>
  );
}