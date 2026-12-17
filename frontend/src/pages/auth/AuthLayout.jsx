import styled from "styled-components";
import { BrandLogo } from "../../components/common/BrandLogo.jsx";
import { Card, FullPageCenter } from "../../components/common/UI.jsx";

const AuthCard = styled(Card)`
  width: 100%;
  max-width: 440px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.35rem;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textMuted};
`;

export function AuthLayout({ title, subtitle, children }) {
  return (
    <FullPageCenter>
      <AuthCard>
        <Header>
          <BrandLogo showTagline />
          <div>
            <Title>{title}</Title>
            {subtitle && <Subtitle>{subtitle}</Subtitle>}
          </div>
        </Header>
        {children}
      </AuthCard>
    </FullPageCenter>
  );
}