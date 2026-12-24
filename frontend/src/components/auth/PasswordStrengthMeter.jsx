import styled from "styled-components";

const Track = styled.div`
  height: 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.surfaceMuted};
  overflow: hidden;
  margin-top: 0.4rem;
`;

const Fill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background: ${({ $color }) => $color};
  border-radius: 999px;
  transition: width 0.2s ease, background-color 0.2s ease;
`;

const Meta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  margin-top: 0.25rem;
  color: ${({ $color }) => $color};
  font-weight: 600;
`;

function getStrength(password) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { label: "Weak", pct: 25, color: "#dc2626" },
    { label: "Fair", pct: 50, color: "#d97706" },
    { label: "Good", pct: 75, color: "#2563eb" },
    { label: "Strong", pct: 100, color: "#16a34a" },
  ];
  return levels[Math.max(score - 1, 0)];
}

export function PasswordStrengthMeter({ password }) {
  const result = getStrength(password);
  if (!result) return null;

  return (
    <div aria-live="polite">
      <Track>
        <Fill $pct={result.pct} $color={result.color} />
      </Track>
      <Meta $color={result.color}>
        <span>Password strength: {result.label}</span>
        <span>{result.pct}%</span>
      </Meta>
    </div>
  );
}