import { useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Button, ErrorText, FormField, Input, Label } from "../../components/common/UI.jsx";
import { resetPassword } from "../../services/authService.js";
import { withTenantQuery } from "../../utils/tenantUrl.js";
import { AuthLayout } from "./AuthLayout.jsx";

const NoticeBox = styled.div`
  background: ${({ $tone, theme }) => ($tone === "success" ? theme.successBg : theme.dangerBg)};
  color: ${({ $tone, theme }) => ($tone === "success" ? theme.success : theme.danger)};
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const FooterText = styled.p`
  margin: 1rem 0 0;
  font-size: 0.875rem;
  text-align: center;
`;

export function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage(null);

    const nextErrors = {};
    if (!token.trim()) nextErrors.token = "Reset token is required.";
    if (newPassword.length < 6) nextErrors.newPassword = "Password must be at least 6 characters.";
    if (newPassword !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await resetPassword({ token, newPassword });
      setStatusMessage({ tone: "success", text: res.message });
    } catch (err) {
      setStatusMessage({ tone: "danger", text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your reset token and choose a new password.">
      {statusMessage && <NoticeBox $tone={statusMessage.tone}>{statusMessage.text}</NoticeBox>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField>
          <Label htmlFor="reset-token">Reset Token</Label>
          <Input
            id="reset-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            $hasError={Boolean(errors.token)}
          />
          {errors.token && <ErrorText>{errors.token}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="reset-pass">New Password</Label>
          <Input
            id="reset-pass"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            $hasError={Boolean(errors.newPassword)}
          />
          {errors.newPassword && <ErrorText>{errors.newPassword}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="reset-confirm">Confirm New Password</Label>
          <Input
            id="reset-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            $hasError={Boolean(errors.confirmPassword)}
          />
          {errors.confirmPassword && <ErrorText>{errors.confirmPassword}</ErrorText>}
        </FormField>

        <Button type="submit" disabled={isSubmitting} style={{ width: "100%" }}>
          {isSubmitting ? "Updating..." : "Reset Password"}
        </Button>
      </form>

      <FooterText>
        <Link to={withTenantQuery("/login")}>Return to Sign In</Link>
      </FooterText>
    </AuthLayout>
  );
}