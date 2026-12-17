import { useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Button, ErrorText, FormField, Input, Label } from "../../components/common/UI.jsx";
import { requestPasswordReset } from "../../services/authService.js";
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

const FooterLinks = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  margin-top: 1rem;
`;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage(null);
    if (!email.trim() || !email.includes("@")) {
      setFieldError("Please enter a valid email address.");
      return;
    }
    setFieldError("");
    setIsSubmitting(true);

    try {
      const res = await requestPasswordReset({ email });
      setStatusMessage({ tone: "success", text: res.message });
    } catch (err) {
      setStatusMessage({ tone: "danger", text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Forgot Password" subtitle="We will send a password reset link to your email.">
      {statusMessage && <NoticeBox $tone={statusMessage.tone}>{statusMessage.text}</NoticeBox>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField>
          <Label htmlFor="forgot-email">Work Email</Label>
          <Input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            $hasError={Boolean(fieldError)}
          />
          {fieldError && <ErrorText>{fieldError}</ErrorText>}
        </FormField>

        <Button type="submit" disabled={isSubmitting} style={{ width: "100%" }}>
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </Button>
      </form>

      <FooterLinks>
        <Link to={withTenantQuery("/login")}>Back to Sign In</Link>
        <Link to={withTenantQuery("/reset-password")}>Have a reset token?</Link>
      </FooterLinks>
    </AuthLayout>
  );
}