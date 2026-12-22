import { useEffect } from "react";
import styled from "styled-components";
import { fadeSlideUp, reducedMotionReset } from "../../styles/animations.js";
import { Button, Card } from "./UI.jsx";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 50;
`;

const DialogCard = styled(Card)`
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || "500px"};
  max-height: 90vh;
  overflow-y: auto;
  animation: ${fadeSlideUp} 0.18s ease-out;
  ${reducedMotionReset}
`;

const DialogHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;

  h2 {
    margin: 0;
    font-size: 1.2rem;
  }
`;

const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.25rem;
`;

export function Modal({ isOpen, title, onClose, maxWidth, children }) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <Overlay onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <DialogCard $maxWidth={maxWidth} onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <h2>{title}</h2>
          <Button type="button" $size="sm" $variant="ghost" onClick={onClose} aria-label="Close dialog">
            ✕
          </Button>
        </DialogHeader>
        {children}
      </DialogCard>
    </Overlay>
  );
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} maxWidth="420px">
      <p style={{ margin: 0, color: "var(--color-text-muted)" }}>{message}</p>
      <DialogActions>
        <Button type="button" $variant="secondary" onClick={onCancel} disabled={isBusy}>
          Cancel
        </Button>
        <Button type="button" $variant={confirmVariant} onClick={onConfirm} disabled={isBusy}>
          {isBusy ? "Please wait..." : confirmLabel}
        </Button>
      </DialogActions>
    </Modal>
  );
}