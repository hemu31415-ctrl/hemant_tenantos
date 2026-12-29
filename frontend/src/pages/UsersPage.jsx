import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { Can } from "../components/auth/Can.jsx";
import { ConfirmDialog, Modal } from "../components/common/Modal.jsx";
import { Badge, Button, Card, ErrorText, FormField, Input, Label } from "../components/common/UI.jsx";
import { useTenant } from "../hooks/useTenant.js";
import { fetchRoles } from "../services/rbacService.js";
import { fetchUsers, inviteUser, toggleUserStatus, updateUser } from "../services/userService.js";
import { ACTIONS, RESOURCES } from "../utils/permissions.js";
import { TableSkeleton } from "../components/common/Skeleton.jsx";
import { downloadCsv } from "../utils/exportCsv.js";
import { EmptyState } from "../components/common/EmptyState.jsx";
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

const FilterBar = styled(Card)`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
  padding: 1rem;
`;

const Select = styled.select`
  padding: 0.6rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  font-size: 0.95rem;
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;

  th, td {
    text-align: left;
    padding: 0.85rem 0.75rem;
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }

  th {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: ${({ theme }) => theme.textMuted};
  }
`;

const ActionCell = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

export function UsersPage() {
    function handleClearFilters() {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  }
  const { tenantSlug } = useTenant();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Invite / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("Viewer");
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Confirm activate/deactivate dialog
  const [statusTarget, setStatusTarget] = useState(null);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [usersData, rolesData] = await Promise.all([
          fetchUsers(tenantSlug),
          fetchRoles(tenantSlug),
        ]);
        if (!cancelled) {
          setUsers(usersData);
          setRoles(rolesData);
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

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchesStatus = statusFilter === "ALL" || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  function openInviteModal() {
    setEditingUser(null);
    setFormName("");
    setFormEmail("");
    setFormRole(roles[roles.length - 1]?.name || "Viewer");
    setFormErrors({});
    setSubmitError("");
    setModalOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormErrors({});
    setSubmitError("");
    setModalOpen(true);
  }

  function validateForm() {
    const next = {};
    if (!formName.trim()) next.name = "Name is required.";
    if (!editingUser && (!formEmail.trim() || !formEmail.includes("@"))) {
      next.email = "Valid email address is required.";
    }
    if (!formRole) next.role = "Please select a role.";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  }

    function handleExportUsers() {
    downloadCsv(
      `${tenantSlug}-users.csv`,
      ["Name", "Email", "Role", "Status", "Joined"],
      filteredUsers.map((u) => [u.name, u.email, u.role, u.status, u.joinedAt])
    );
  }

  async function handleSaveUser(event) {
    event.preventDefault();
    setSubmitError("");
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingUser) {
        const updated = await updateUser(tenantSlug, editingUser.id, {
          name: formName,
          role: formRole,
        });
        setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
      } else {
        const created = await inviteUser(tenantSlug, {
          name: formName,
          email: formEmail,
          role: formRole,
        });
        setUsers((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmToggle() {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === "active" ? "inactive" : "active";
    setIsToggling(true);
    try {
      const updated = await toggleUserStatus(tenantSlug, statusTarget.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === statusTarget.id ? updated : u)));
      setStatusTarget(null);
    } catch (err) {
      setPageError(err.message);
      setStatusTarget(null);
    } finally {
      setIsToggling(false);
    }
  }

    if (isLoading) return <TableSkeleton rows={5} />;

  return (
    <div>
      <HeaderRow>
        <div>
          <h1>User Management</h1>
          <p>Manage members, roles, and access status inside this tenant.</p>
        </div>

        <Can resource={RESOURCES.USERS} action={ACTIONS.CREATE}>
          <Button type="button" onClick={openInviteModal}>
            + Invite User
                    <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Button
            type="button"
            $variant="secondary"
            disabled={filteredUsers.length === 0}
            onClick={handleExportUsers}
          >
            Export CSV
          </Button>
          <Can resource={RESOURCES.USERS} action={ACTIONS.CREATE}>
            <Button type="button" onClick={openInviteModal}>
              + Invite User
            </Button>
          </Can>
        </div>
          </Button>
        </Can>
      </HeaderRow>

      {pageError && (
        <Card style={{ color: "var(--color-danger)", marginBottom: "1rem" }}>{pageError}</Card>
      )}

      <FilterBar>
        <Input
          style={{ flex: "1 1 240px" }}
          placeholder="Search by name or email..."
          aria-label="Search users"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </FilterBar>

      <Card $padding="0.5rem 1rem">
                {filteredUsers.length === 0 ? (
          <EmptyState
            title="No matching members found"
            description="Try adjusting your search keyword, role, or status filter."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <Can resource={RESOURCES.USERS} action={ACTIONS.UPDATE}>
                    <th>Actions</th>
                  </Can>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><Badge>{u.role}</Badge></td>
                    <td>
                      <Badge $tone={u.status === "active" ? "success" : "warning"}>
                        {u.status}
                      </Badge>
                    </td>
                    <td>{u.joinedAt}</td>
                    <Can resource={RESOURCES.USERS} action={ACTIONS.UPDATE}>
                      <td>
                        <ActionCell>
                          <Button
                            type="button"
                            $size="sm"
                            $variant="secondary"
                            onClick={() => openEditModal(u)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            $size="sm"
                            $variant={u.status === "active" ? "danger" : "secondary"}
                            onClick={() => setStatusTarget(u)}
                          >
                            {u.status === "active" ? "Deactivate" : "Activate"}
                          </Button>
                        </ActionCell>
                      </td>
                    </Can>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrapper>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        title={editingUser ? `Edit ${editingUser.name}` : "Invite Workspace User"}
        onClose={() => setModalOpen(false)}
      >
        {submitError && <ErrorText style={{ display: "block", marginBottom: "0.75rem" }}>{submitError}</ErrorText>}
        <form onSubmit={handleSaveUser} noValidate>
          <FormField>
            <Label htmlFor="user-name">Full Name</Label>
            <Input
              id="user-name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              $hasError={Boolean(formErrors.name)}
            />
            {formErrors.name && <ErrorText>{formErrors.name}</ErrorText>}
          </FormField>

          {!editingUser && (
            <FormField>
              <Label htmlFor="user-email">Work Email</Label>
              <Input
                id="user-email"
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                $hasError={Boolean(formErrors.email)}
              />
              {formErrors.email && <ErrorText>{formErrors.email}</ErrorText>}
            </FormField>
          )}

          <FormField>
            <Label htmlFor="user-role">Assigned Role</Label>
            <Select
              id="user-role"
              value={formRole}
              onChange={(e) => setFormRole(e.target.value)}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </Select>
            {formErrors.role && <ErrorText>{formErrors.role}</ErrorText>}
          </FormField>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <Button type="button" $variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingUser ? "Save Changes" : "Send Invite"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        title={statusTarget?.status === "active" ? "Deactivate User" : "Activate User"}
        message={`Are you sure you want to ${
          statusTarget?.status === "active" ? "deactivate" : "activate"
        } ${statusTarget?.name} (${statusTarget?.email})?`}
        confirmLabel={statusTarget?.status === "active" ? "Deactivate" : "Activate"}
        confirmVariant={statusTarget?.status === "active" ? "danger" : "primary"}
        isBusy={isToggling}
        onConfirm={handleConfirmToggle}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
}