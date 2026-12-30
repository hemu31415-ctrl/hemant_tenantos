import { useEffect, useState } from "react";
import styled from "styled-components";
import { Can } from "../components/auth/Can.jsx";
import { ConfirmDialog, Modal } from "../components/common/Modal.jsx";
import { Badge, Button, Card } from "../components/common/UI.jsx";
import { UsageBarChart } from "../components/dashboard/UsageBarChart.jsx";
import { useTenant } from "../hooks/useTenant.js";
import { BILLING_PLANS, changeSubscriptionPlan, fetchBillingOverview } from "../services/billingService.js";
import { ACTIONS, RESOURCES } from "../utils/permissions.js";
import { downloadCsv } from "../utils/exportCsv.js";
import { useToast } from "../hooks/useToast.js";

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0;
    color: ${({ theme }) => theme.textMuted};
    font-size: 0.9rem;
  }
`;

const TopGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const PlansGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const PlanCard = styled(Card)`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-color: ${({ $current, theme }) => ($current ? theme.primary : theme.border)};
`;

const Track = styled.div`
  height: 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.surfaceMuted};
  overflow: hidden;
  margin: 0.75rem 0;
`;

const Fill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${Math.min($pct, 100)}%`};
  background: ${({ $pct, theme }) => ($pct > 85 ? theme.warning : theme.primary)};
  border-radius: 999px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;

  th, td {
    text-align: left;
    padding: 0.8rem 0.75rem;
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }

  th {
    font-size: 0.8rem;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textMuted};
  }
`;

export function BillingPage() {
  const { tenant, tenantSlug } = useTenant();
    const { showToast } = useToast();
  const [billing, setBilling] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchBillingOverview(tenantSlug);
        if (!cancelled) {
          setBilling(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [tenantSlug]);

  if (isLoading) return <Card>Loading Stripe billing and quota metrics...</Card>;
  if (error) return <Card style={{ color: "var(--color-danger)" }}>{error}</Card>;

  const activePlan = BILLING_PLANS.find((p) => p.id === billing.planId) || BILLING_PLANS[0];
  const remainingQuota = Math.max(activePlan.apiQuotaLimit - billing.apiRequestsUsed, 0);
  const usagePct = Math.round((billing.apiRequestsUsed / activePlan.apiQuotaLimit) * 100);
    function handleExportInvoices() {
    downloadCsv(
      `${tenantSlug}-invoices.csv`,
      ["Invoice ID", "Date", "Description", "Amount", "Status"],
      billing.invoices.map((inv) => [inv.id, inv.date, inv.description, inv.amount, inv.status])
    );
  }

  async function handleConfirmPlanChange() {
    if (!pendingPlan) return;
    setIsSwitching(true);
    try {
      const updated = await changeSubscriptionPlan(tenantSlug, pendingPlan.id);
      setBilling(updated);
      setPendingPlan(null);
            showToast(`Switched to ${pendingPlan.name} plan!`, "success");
    } catch (err) {
      setError(err.message);
      setPendingPlan(null);
    } finally {
      setIsSwitching(false);
    }
  }

  return (
    <div>
      <HeaderRow>
        <div>
          <h1>Billing & Metered Usage</h1>
          <p>Subscription plan, API quota tracking, and invoice history for {tenant?.companyName}.</p>
        </div>
        <Badge $tone="success">Stripe: {billing.status}</Badge>
      </HeaderRow>

      <TopGrid>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Current Plan: {activePlan.name}</h3>
            <Badge>${activePlan.monthlyPrice}/mo</Badge>
          </div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            Cycle: {billing.billingCycle} · Next renewal: {billing.nextRenewalDate}
          </p>

          <div style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
              <span>API Quota Used</span>
              <strong>{usagePct}%</strong>
            </div>
            <Track>
              <Fill $pct={usagePct} />
            </Track>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", color: "var(--color-text-muted)" }}>
              <span>Used: {billing.apiRequestsUsed.toLocaleString()}</span>
              <span>Remaining: {remainingQuota.toLocaleString()} / {activePlan.apiQuotaLimit.toLocaleString()}</span>
            </div>
          </div>
        </Card>

        <UsageBarChart data={billing.dailyUsage} />
      </TopGrid>

      <h2 style={{ fontSize: "1.15rem", marginBottom: "0.85rem" }}>Available Plans</h2>
      <PlansGrid>
        {BILLING_PLANS.map((plan) => {
          const isCurrent = plan.id === activePlan.id;
          return (
            <PlanCard key={plan.id} $current={isCurrent}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{plan.name}</strong>
                  {isCurrent && <Badge $tone="success">Current</Badge>}
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, margin: "0.6rem 0" }}>
                  ${plan.monthlyPrice}
                  <span style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--color-text-muted)" }}>/mo</span>
                </div>
                <ul style={{ paddingLeft: "1.1rem", margin: "0 0 1rem", fontSize: "0.86rem", color: "var(--color-text-muted)" }}>
                  {plan.features.map((f) => (
                    <li key={f} style={{ marginBottom: "0.25rem" }}>{f}</li>
                  ))}
                </ul>
              </div>

              <Can resource={RESOURCES.BILLING} action={ACTIONS.UPDATE}>
                <Button
                  type="button"
                  $variant={isCurrent ? "secondary" : "primary"}
                  disabled={isCurrent}
                  onClick={() => setPendingPlan(plan)}
                >
                  {isCurrent ? "Active Plan" : `Switch to ${plan.name}`}
                </Button>
              </Can>
            </PlanCard>
          );
        })}
      </PlansGrid>

      <Card>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
          <h3 style={{ margin: 0 }}>Billing & Invoice History</h3>
          <Button type="button" $size="sm" $variant="secondary" onClick={handleExportInvoices}>
            Export CSV
          </Button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <Table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {billing.invoices.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{inv.id}</strong></td>
                  <td>{inv.date}</td>
                  <td>{inv.description}</td>
                  <td>{inv.amount}</td>
                  <td><Badge $tone="success">{inv.status}</Badge></td>
                  <td>
                    <Button type="button" $size="sm" $variant="secondary" onClick={() => setSelectedInvoice(inv)}>
                      View Invoice
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(selectedInvoice)}
        title={`Invoice ${selectedInvoice?.id || ""}`}
        onClose={() => setSelectedInvoice(null)}
        maxWidth="460px"
      >
        {selectedInvoice && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.92rem" }}>
            <div><strong>Billed To:</strong> {tenant?.companyName} ({tenantSlug}.tenantos.com)</div>
            <div><strong>Billing Date:</strong> {selectedInvoice.date}</div>
            <div><strong>Description:</strong> {selectedInvoice.description}</div>
            <div><strong>Amount Paid:</strong> {selectedInvoice.amount}</div>
            <div><strong>Status:</strong> <Badge $tone="success">{selectedInvoice.status}</Badge></div>
          </div>
          
        )}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "0.75rem" }}>
              <Button type="button" $size="sm" $variant="secondary" onClick={() => setSelectedInvoice(null)}>
                Close
              </Button>
              <Button type="button" $size="sm" onClick={() => window.print()}>
                Print Receipt
              </Button>
            </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingPlan)}
        title="Confirm Subscription Change"
        message={`Switch ${tenant?.companyName} to the ${pendingPlan?.name} plan ($${pendingPlan?.monthlyPrice}/mo)?`}
        confirmLabel="Confirm Plan Change"
        confirmVariant="primary"
        isBusy={isSwitching}
        onConfirm={handleConfirmPlanChange}
        onCancel={() => setPendingPlan(null)}
      />
    </div>
  );
}