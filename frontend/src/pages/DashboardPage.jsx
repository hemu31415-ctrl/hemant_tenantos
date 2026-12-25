import { useEffect, useState } from "react";
import styled from "styled-components";
import { StatCard } from "../components/dashboard/StatCard.jsx";
import { UsageBarChart } from "../components/dashboard/UsageBarChart.jsx";

import { useAuth } from "../hooks/useAuth.js";
import { useTenant } from "../hooks/useTenant.js";
import { fetchDashboardSummary } from "../services/dashboardService.js";
import { DashboardSkeleton } from "../components/common/Skeleton.jsx";
import { Badge, Button, Card } from "../components/common/UI.jsx";
const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0;
    color: ${({ theme }) => theme.textMuted};
    font-size: 0.92rem;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const TwoColGrid = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const SectionTitle = styled.h3`
  margin: 0 0 1rem;
  font-size: 1rem;
`;

const ProgressRow = styled.div`
  margin-bottom: 0.9rem;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 0.3rem;
`;

const Track = styled.div`
  height: 8px;
  border-radius: 999px;
  background: ${({ theme }) => theme.surfaceMuted};
  overflow: hidden;
`;

const Fill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background: var(--color-primary);
  border-radius: 999px;
`;

const ActivityList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const ActivityItem = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  flex-wrap: wrap;

  &:last-child {
    border-bottom: none;
  }
`;
const FilterRow = styled.div`
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
`;
export function DashboardPage() {
  const { tenant, tenantSlug } = useTenant();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityFilter, setActivityFilter] = useState("all");
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await fetchDashboardSummary(tenantSlug);
        if (!cancelled) {
          setData(result);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [tenantSlug]);

   if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <Card style={{ color: "var(--color-danger)" }}>{error}</Card>;
  }

  const { stats, roleBreakdown, dailyApiUsage, recentActivities, isMock } = data;
  const quotaPct = Math.round((stats.apiRequestsUsed / stats.apiQuotaLimit) * 100);
    const activityTypes = ["all", ...new Set(recentActivities.map((item) => item.type))];
  const filteredActivities =
    activityFilter === "all"
      ? recentActivities
      : recentActivities.filter((item) => item.type === activityFilter);

  return (
    <div>
      <PageHeader>
        <div>
          <h1>{tenant?.companyName} Overview</h1>
          <p>Welcome back, {user?.name}. Here is your tenant workspace activity.</p>
        </div>
        <Badge>{isMock ? "Dev Mock Metrics" : "Live Metrics"}</Badge>
      </PageHeader>

      <StatsGrid>
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          hint={`${stats.activeUsers} active in workspace`}
        />
        <StatCard
          label="Custom & System Roles"
          value={stats.customRoles}
          hint="RBAC enforced"
        />
        <StatCard
          label="API Usage"
          value={`${quotaPct}%`}
          hint={`${stats.apiRequestsUsed.toLocaleString()} / ${stats.apiQuotaLimit.toLocaleString()} calls`}
        />
        <StatCard
          label="Current Plan"
          value={stats.planName}
          hint="Stripe metered billing"
        />
      </StatsGrid>

      <TwoColGrid>
        <UsageBarChart data={dailyApiUsage} />

        <Card>
          <SectionTitle>User Role Distribution</SectionTitle>
          {roleBreakdown.map((item) => {
            const pct = Math.round((item.count / Math.max(stats.totalUsers, 1)) * 100);
            return (
              <ProgressRow key={item.role}>
                <ProgressLabel>
                  <span>{item.role}</span>
                  <strong>{item.count} users ({pct}%)</strong>
                </ProgressLabel>
                <Track>
                  <Fill $pct={pct} />
                </Track>
              </ProgressRow>
            );
          })}
        </Card>
      </TwoColGrid>

            <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
          <SectionTitle style={{ margin: 0 }}>Recent Workspace Activity</SectionTitle>
          <FilterRow>
            {activityTypes.map((type) => (
              <Button
                key={type}
                type="button"
                $size="sm"
                $variant={activityFilter === type ? "primary" : "secondary"}
                onClick={() => setActivityFilter(type)}
              >
                {type === "all" ? "All" : type.toUpperCase()}
              </Button>
            ))}
          </FilterRow>
        </div>

        <ActivityList>
          {filteredActivities.map((item) => (
            <ActivityItem key={item.id}>
              <div>
                <strong>{item.actor}</strong> — {item.action}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Badge>{item.type}</Badge>
                <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                  {item.time}
                </span>
              </div>
            </ActivityItem>
          ))}
        </ActivityList>
      </Card>
    </div>
  );
}