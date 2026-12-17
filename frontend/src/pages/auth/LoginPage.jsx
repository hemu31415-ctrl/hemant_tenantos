import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Button, ErrorText, FormField, Input, Label } from "../../components/common/UI.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { useTenant } from "../../hooks/useTenant.js";
import { withTenantQuery } from "../../utils/tenantUrl.js";
import { AuthLayout } from "./AuthLayout.jsx";

const AlertBox = styled.div`
  background: ${({ theme }) => theme.dangerBg};
  color: ${({ theme }) => theme.danger};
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
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const DevBox = styled.div`
  margin-top: 1.25rem;
  padding-top: 1rem;
  border-top: 1px dashed ${({ theme }) => theme.border};
`;

const DevTitle = styled.div`
  font-size: 0.78rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};
  margin-bottom: 0.5rem;
`;

const DevButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

export function LoginPage() {
  const { tenant, tenantSlug } = useTenant();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const destination = location.state?.from || withTenantQuery("/dashboard");

  function validate() {
    const errors = {};
    if (!email.trim() || !email.includes("@")) {
      errors.email = "Please enter a valid work email.";
    }
    if (!password || password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate(destination, { replace: true });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function fillDemoAccount(role) {
    setEmail(`${role}@${tenantSlug}.com`);
    setPassword("Password123!");
    setFieldErrors({});
    setSubmitError("");
  }

  return (
    <AuthLayout
      title={`Sign in to ${tenant?.companyName}`}
      subtitle="Enter your workspace credentials to continue."
    >
      {submitError && <AlertBox role="alert">{submitError}</AlertBox>}

      <form onSubmit={handleSubmit} noValidate>
        <FormField>
          <Label htmlFor="login-email">Work Email</Label>
          <Input
            id="login-email"
            type="email"
            placeholder={`admin@${tenantSlug}.com`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            $hasError={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && <ErrorText>{fieldErrors.email}</ErrorText>}
        </FormField>

        <FormField>
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            $hasError={Boolean(fieldErrors.password)}
          />
          {fieldErrors.password && <ErrorText>{fieldErrors.password}</ErrorText>}
        </FormField>

        <Button type="submit" disabled={isSubmitting} style={{ width: "100%" }}>
          {isSubmitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <FooterLinks>
        <Link to={withTenantQuery("/forgot-password")}>Forgot password?</Link>
        <Link to={withTenantQuery("/register")}>Create account</Link>
      </FooterLinks>

      {import.meta.env.DEV && (
        <DevBox>
          <DevTitle>Dev Quick-Fill (Test RBAC Roles):</DevTitle>
          <DevButtons>
            <Button type="button" $size="sm" $variant="secondary" onClick={() => fillDemoAccount("admin")}>
              Admin
            </Button>
            <Button type="button" $size="sm" $variant="secondary" onClick={() => fillDemoAccount("manager")}>
              Manager
            </Button>
            <Button type="button" $size="sm" $variant="secondary" onClick={() => fillDemoAccount("viewer")}>
              Viewer
            </Button>
          </DevButtons>
        </DevBox>
      )}
    </AuthLayout>
  );
}