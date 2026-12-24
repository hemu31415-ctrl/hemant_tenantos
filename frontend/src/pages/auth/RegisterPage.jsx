import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Button, ErrorText, FormField, Input, Label } from "../../components/common/UI.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { useTenant } from "../../hooks/useTenant.js";
import { withTenantQuery } from "../../utils/tenantUrl.js";
import { AuthLayout } from "./AuthLayout.jsx";
import { PasswordStrengthMeter } from "../../components/auth/PasswordStrengthMeter.jsx";
const AlertBox = styled.div`
  background: ${({ theme }) => theme.dangerBg};
  color: ${({ theme }) => theme.danger};
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const FooterText = styled.p`
  margin: 1rem 0 0;
  font-size: 0.875rem;
  text-align: center;
  color: ${({ theme }) => theme.textMuted};
`;

export function RegisterPage() {
  const { tenant } = useTenant();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Full name is required.";
    if (!email.trim() || !email.includes("@")) nextErrors.email = "Valid email is required.";
    if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register({ name, email, password });
      navigate(withTenantQuery("/dashboard"), { replace: true });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={`Join ${tenant?.companyName}`}
      subtitle="Create your workspace member account."
    >
      {submitError && <AlertBox role="alert">{submitError}</AlertBox>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField>
          <Label htmlFor="reg-name">Full Name</Label>
          <Input
            id="reg-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hemant Desai"
            $hasError={Boolean(errors.name)}
          />
          {errors.name && <ErrorText>{errors.name}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="reg-email">Work Email</Label>
          <Input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            $hasError={Boolean(errors.email)}
          />
          {errors.email && <ErrorText>{errors.email}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="reg-password">Password</Label>
                    <PasswordStrengthMeter password={password} />
          <Input
            id="reg-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            $hasError={Boolean(errors.password)}
          />
          {errors.password && <ErrorText>{errors.password}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="reg-confirm">Confirm Password</Label>
          <Input
            id="reg-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            $hasError={Boolean(errors.confirmPassword)}
          />
          {errors.confirmPassword && <ErrorText>{errors.confirmPassword}</ErrorText>}
        </FormField>

        <Button type="submit" disabled={isSubmitting} style={{ width: "100%" }}>
          {isSubmitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <FooterText>
        Already have an account? <Link to={withTenantQuery("/login")}>Sign in</Link>
      </FooterText>
    </AuthLayout>
  );
}