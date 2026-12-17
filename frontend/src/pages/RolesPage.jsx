import { useEffect, useState } from "react";
import styled from "styled-components";
import { Can } from "../components/auth/Can.jsx";
import { ConfirmDialog, Modal } from "../components/common/Modal.jsx";
import { Badge, Button, Card, ErrorText, FormField, Input, Label } from "../components/common/UI.jsx";
import { useTenant } from "../hooks/useTenant.js";
import { createRole, deleteRole, fetchRoles, updateRole } from "../services/rbacService.js";
import { ACTIONS, RESOURCES } from "../utils/permissions.js";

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

const SplitGrid = styled.div`
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 1rem;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const RoleItem = styled.div`
  padding: 0.9rem;
  border-radius: 8px;
  border: 1px solid ${({ $selected, theme }) => ($selected ? theme.primary : theme.border)};
  background: ${({ $selected, theme }) => ($selected ? theme.surfaceMuted : theme.surface)};
  cursor: pointer;
  margin-bottom: 0.75rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const MatrixTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;

  th, td {
    padding: 0.75rem 0.6rem;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    text-align: center;
  }

  th:first-child, td:first-child {
    text-align: left;
    font-weight: 600;
  }
`;

const MATRIX_RESOURCES = Object.values(RESOURCES);
const MATRIX_ACTIONS = [ACTIONS.READ, ACTIONS.CREATE, ACTIONS.UPDATE, ACTIONS.DELETE];

export function RolesPage() {
  const { tenantSlug } = useTenant();
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchRoles(tenantSlug);
        if (!cancelled) {
          setRoles(data);
          setSelectedRoleId(data[0]?.id || null);
          setPageError("");
        }
      } catch (err) {
        if (!cancelled) {
          setPageError(err.message);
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

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0] || null;

  function openCreateModal() {
    setEditingRole(null);
    setRoleName("");
    setRoleDesc("");
    setSelectedPerms(["Dashboard:Read"]);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(role) {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDesc(role.description || "");
    setSelectedPerms(role.permissions || []);
    setFormError("");
    setModalOpen(true);
  }

  function togglePerm(permKey) {
    setSelectedPerms((prev) =>
      prev.includes(permKey) ? prev.filter((p) => p !== permKey) : [...prev, permKey]
    );
  }

  async function handleSaveRole(event) {
    event.preventDefault();
    if (!roleName.trim()) {
      setFormError("Role name is required.");
      return;
    }
    if (selectedPerms.length === 0) {
      setFormError("Select at least one permission.");
      return;
    }

    setFormError("");
    setIsSaving(true);
    try {
      if (editingRole) {
        const updated = await updateRole(tenantSlug, editingRole.id, {
          name: roleName,
          description: roleDesc,
          permissions: selectedPerms,
        });
        setRoles((prev) => prev.map((r) => (r.id === editingRole.id ? updated : r)));
        setSelectedRoleId(updated.id);
      } else {
        const created = await createRole(tenantSlug, {
          name: roleName,
          description: roleDesc,
          permissions: selectedPerms,
        });
        setRoles((prev) => [...prev, created]);
        setSelectedRoleId(created.id);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteRole(tenantSlug, deleteTarget.id);
      const remaining = roles.filter((r) => r.id !== deleteTarget.id);
      setRoles(remaining);
      if (selectedRoleId === deleteTarget.id) {
        setSelectedRoleId(remaining[0]?.id || null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setPageError(err.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) return <Card>Loading RBAC roles and permissions...</Card>;

  return (
    <div>
      <HeaderRow>
        <div>
          <h1>Roles & RBAC Matrix</h1>
          <p>Subject → Action → Resource permissions enforced per tenant.</p>
        </div>

        <Can resource={RESOURCES.ROLES} action={ACTIONS.CREATE}>
          <Button type="button" onClick={openCreateModal}>
            + Create Custom Role
          </Button>
        </Can>
      </HeaderRow>

      {pageError && (
        <Card style={{ color: "var(--color-danger)", marginBottom: "1rem" }}>{pageError}</Card>
      )}

      <SplitGrid>
        <Card>
          <h3 style={{ marginTop: 0 }}>Tenant Roles ({roles.length})</h3>
          {roles.map((role) => (
            <RoleItem
              key={role.id}
              $selected={selectedRole?.id === role.id}
              onClick={() => setSelectedRoleId(role.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <strong>{role.name}</strong>
                <Badge $tone={role.isSystem ? "info" : "success"}>
                  {role.isSystem ? "System" : "Custom"}
                </Badge>
              </div>
              <p style={{ margin: "0.35rem 0", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                {role.description || "Custom workspace role"}
              </p>
              <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>
                {role.permissions.length} permissions assigned
              </div>
            </RoleItem>
          ))}
        </Card>

        {selectedRole && (
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              <div>
                <h3 style={{ margin: 0 }}>{selectedRole.name} Permission Matrix</h3>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  {selectedRole.isSystem
                    ? "System-defined role (protected from modification or deletion)."
                    : "Custom role — click Edit Role to adjust permissions."}
                </span>
              </div>

              {!selectedRole.isSystem && (
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <Can resource={RESOURCES.ROLES} action={ACTIONS.UPDATE}>
                    <Button type="button" $size="sm" $variant="secondary" onClick={() => openEditModal(selectedRole)}>
                      Edit Role
                    </Button>
                  </Can>
                  <Can resource={RESOURCES.ROLES} action={ACTIONS.DELETE}>
                    <Button type="button" $size="sm" $variant="danger" onClick={() => setDeleteTarget(selectedRole)}>
                      Delete
                    </Button>
                  </Can>
                </div>
              )}
            </div>

            <div style={{ overflowX: "auto" }}>
              <MatrixTable>
                <thead>
                  <tr>
                    <th>Resource</th>
                    {MATRIX_ACTIONS.map((action) => (
                      <th key={action}>{action}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MATRIX_RESOURCES.map((resource) => (
                    <tr key={resource}>
                      <td>{resource}</td>
                      {MATRIX_ACTIONS.map((action) => {
                        const allowed = selectedRole.permissions.includes(`${resource}:${action}`);
                        return (
                          <td key={action}>
                            <Badge $tone={allowed ? "success" : "default"}>
                              {allowed ? "Allowed" : "—"}
                            </Badge>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </MatrixTable>
            </div>
          </Card>
        )}
      </SplitGrid>

      <Modal
        isOpen={modalOpen}
        title={editingRole ? `Edit Role: ${editingRole.name}` : "Create Custom Role"}
        onClose={() => setModalOpen(false)}
        maxWidth="640px"
      >
        {formError && <ErrorText style={{ display: "block", marginBottom: "0.75rem" }}>{formError}</ErrorText>}
        <form onSubmit={handleSaveRole} noValidate>
          <FormField>
            <Label htmlFor="role-name">Role Name</Label>
            <Input
              id="role-name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="e.g. Billing Auditor"
            />
          </FormField>

          <FormField>
            <Label htmlFor="role-desc">Description</Label>
            <Input
              id="role-desc"
              value={roleDesc}
              onChange={(e) => setRoleDesc(e.target.value)}
              placeholder="Describe what this role can do"
            />
          </FormField>

          <Label style={{ display: "block", marginBottom: "0.5rem" }}>Assign Permissions</Label>
          <div style={{ overflowX: "auto", marginBottom: "1rem" }}>
            <MatrixTable>
              <thead>
                <tr>
                  <th>Resource</th>
                  {MATRIX_ACTIONS.map((a) => (
                    <th key={a}>{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX_RESOURCES.map((res) => (
                  <tr key={res}>
                    <td>{res}</td>
                    {MATRIX_ACTIONS.map((act) => {
                      const key = `${res}:${act}`;
                      return (
                        <td key={key}>
                          <input
                            type="checkbox"
                            aria-label={`${res} ${act}`}
                            checked={selectedPerms.includes(key)}
                            onChange={() => togglePerm(key)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </MatrixTable>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button type="button" $variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingRole ? "Update Role" : "Create Role"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Custom Role"
        message={`Delete role "${deleteTarget?.name}"? Users assigned to it should be reassigned afterwards.`}
        confirmLabel="Delete Role"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}