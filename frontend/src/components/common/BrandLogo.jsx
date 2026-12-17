import styled from "styled-components";
import { useTenant } from "../../hooks/useTenant.js";

const BrandWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const LogoBadge = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  color: #ffffff;
  font-weight: 700;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const BrandTitle = styled.div`
  font-weight: 700;
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  line-height: 1.2;
`;

const BrandSub = styled.div`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted};
`;

export function BrandLogo({ showTagline = false }) {
  const { tenant } = useTenant();
  const companyName = tenant?.companyName || "TenantOS";
  const logoUrl = tenant?.branding?.logoUrl || tenant?.logoUrl;
  const initials =
    tenant?.branding?.logoText ||
    tenant?.logoText ||
    companyName
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <BrandWrapper>
      <LogoBadge>
        {logoUrl ? <img src={logoUrl} alt={`${companyName} logo`} /> : initials}
      </LogoBadge>
      <div>
        <BrandTitle>{companyName}</BrandTitle>
        {showTagline && (
          <BrandSub>{tenant?.subdomain ? `${tenant.subdomain}.tenantos.com` : "TenantOS"}</BrandSub>
        )}
      </div>
    </BrandWrapper>
  );
}