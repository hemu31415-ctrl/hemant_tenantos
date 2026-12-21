import { useState } from "react";
import styled from "styled-components";
import { Can } from "../components/auth/Can.jsx";
import { Badge, Button, Card, ErrorText, FormField, Input, Label } from "../components/common/UI.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useTenant } from "../hooks/useTenant.js";
import { ACTIONS, RESOURCES } from "../utils/permissions.js";
import { useToast } from "../hooks/useToast.js";

const TabBar = styled.div`
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
`;

const ColorRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const ColorInputWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const SuccessBanner = styled.div`
  background: ${({ theme }) => theme.successBg};
  color: ${({ theme }) => theme.success};
  padding: 0.7rem 0.9rem;
  border-radius: 8px;
  font-size: 0.88rem;
  margin-bottom: 1rem;
`;

export function SettingsPage() {
  const { user, updateUserProfile, logout } = useAuth();
  const { tenant, updateTenant } = useTenant();
    const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("profile");
  const [notice, setNotice] = useState("");

  // Profile state
  const [displayName, setDisplayName] = useState(user?.name || "");
  const [profileError, setProfileError] = useState("");

  // Org & Branding state
  const [companyName, setCompanyName] = useState(tenant?.companyName || "");
  const [tagline, setTagline] = useState(tenant?.tagline || "");
  const [primaryColor, setPrimaryColor] = useState(tenant?.primaryColor || "#2563eb");
  const [secondaryColor, setSecondaryColor] = useState(tenant?.secondaryColor || "#1e40af");
  const [logoText, setLogoText] = useState(tenant?.logoText || "");
  const [brandingError, setBrandingError] = useState("");
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  // Account preferences
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [emailAlerts, setEmailAlerts] = useState(true);

  // Security password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityError, setSecurityError] = useState("");

  function switchTab(tab) {
    setActiveTab(tab);
    setNotice("");
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    if (!displayName.trim()) {
      setProfileError("Display name cannot be empty.");
      return;
    }
    setProfileError("");
    updateUserProfile({ name: displayName.trim() });
    setNotice("Profile updated successfully.");
  }

  async function handleSaveBranding(e) {
    e.preventDefault();
    if (!companyName.trim()) {
      setBrandingError("Company name is required.");
      return;
    }
    setBrandingError("");
    setIsSavingBranding(true);
    try {
      await updateTenant({
        companyName: companyName.trim(),
        tagline: tagline.trim(),
        primaryColor,
        secondaryColor,
        logoText: logoText.trim().toUpperCase().slice(0, 2),
      });
      setNotice("Organization & white-label theme updated live!");
            showToast("Branding updated live!", "success");
    } catch (err) {
      setBrandingError(err.message);
    } finally {
      setIsSavingBranding(false);
    }
  }

  function handleSavePreferences(e) {
    e.preventDefault();
    setNotice(`Preferences saved (Timezone: ${timezone}, Alerts: ${emailAlerts ? "On" : "Off"}).`);
  }

  function handleChangePassword(e) {
    e.preventDefault();
    if (!currentPassword) {
      setSecurityError("Enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      setSecurityError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityError("New passwords do not match.");
      return;
    }
    setSecurityError("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setNotice("Password updated successfully.");
  }

  return (
    <div>
      <div style={{ marginBottom: "1.25rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem" }}>Workspace Settings</h1>
        <p style={{ margin: "0.25rem 0 0", color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
          Manage your profile, organization branding, preferences, and security.
        </p>
      </div>

      <TabBar>
        <Button type="button" $size="sm" $variant={activeTab === "profile" ? "primary" : "secondary"} onClick={() => switchTab("profile")}>
          Profile
        </Button>
        <Button type="button" $size="sm" $variant={activeTab === "branding" ? "primary" : "secondary"} onClick={() => switchTab("branding")}>
          Organization & Branding
        </Button>
        <Button type="button" $size="sm" $variant={activeTab === "preferences" ? "primary" : "secondary"} onClick={() => switchTab("preferences")}>
          Preferences
        </Button>
        <Button type="button" $size="sm" $variant={activeTab === "security" ? "primary" : "secondary"} onClick={() => switchTab("security")}>
          Security
        </Button>
      </TabBar>

      {notice && <SuccessBanner>{notice}</SuccessBanner>}

      {activeTab === "profile" && (
        <Card style={{ maxWidth: "560px" }}>
          <h3 style={{ marginTop: 0 }}>User Profile</h3>
          <form onSubmit={handleSaveProfile} noValidate>
            <FormField>
              <Label htmlFor="prof-name">Display Name</Label>
              <Input
                id="prof-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                $hasError={Boolean(profileError)}
              />
              {profileError && <ErrorText>{profileError}</ErrorText>}
            </FormField>

            <FormField>
              <Label htmlFor="prof-email">Work Email</Label>
              <Input id="prof-email" value={user?.email || ""} disabled />
            </FormField>

            <div style={{ marginBottom: "1rem" }}>
              <Label>Assigned Role: </Label>
              <Badge $tone="success">{user?.role}</Badge>
            </div>

            <Button type="submit">Save Profile</Button>
          </form>
        </Card>
      )}

      {activeTab === "branding" && (
        <Card style={{ maxWidth: "640px" }}>
          <h3 style={{ marginTop: 0 }}>Organization & White-Label Branding</h3>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.88rem" }}>
            Subdomain: <strong>{tenant?.subdomain}.tenantos.com</strong>
          </p>

          {brandingError && <ErrorText style={{ display: "block", marginBottom: "0.75rem" }}>{brandingError}</ErrorText>}

          <form onSubmit={handleSaveBranding} noValidate>
            <FormField>
              <Label htmlFor="org-name">Company Name</Label>
              <Input id="org-name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </FormField>

            <FormField>
              <Label htmlFor="org-tagline">Workspace Tagline</Label>
              <Input id="org-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </FormField>

            <FormField>
              <Label htmlFor="org-logo">Logo Monogram (2 Letters)</Label>
              <Input id="org-logo" maxLength={2} value={logoText} onChange={(e) => setLogoText(e.target.value)} />
            </FormField>

            <ColorRow>
              <FormField>
                <Label htmlFor="org-primary">Primary Brand Color</Label>
                <ColorInputWrap>
                  <input id="org-primary" type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                  <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} aria-label="Primary color hex" />
                </ColorInputWrap>
              </FormField>

              <FormField>
                <Label htmlFor="org-secondary">Secondary Brand Color</Label>
                <ColorInputWrap>
                  <input id="org-secondary" type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} />
                  <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} aria-label="Secondary color hex" />
                </ColorInputWrap>
              </FormField>
            </ColorRow>

            <Can
              resource={RESOURCES.SETTINGS}
              action={ACTIONS.UPDATE}
              fallback={<Badge $tone="warning">Read-only: Only Admins can modify tenant branding.</Badge>}
            >
              <Button type="submit" disabled={isSavingBranding}>
                {isSavingBranding ? "Applying Theme..." : "Save Branding & Apply Live"}
              </Button>
            </Can>
          </form>
        </Card>
      )}

      {activeTab === "preferences" && (
        <Card style={{ maxWidth: "560px" }}>
          <h3 style={{ marginTop: 0 }}>Account Preferences</h3>
          <form onSubmit={handleSavePreferences}>
            <FormField>
              <Label htmlFor="pref-tz">Timezone</Label>
              <Input id="pref-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            </FormField>

            <FormField>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.92rem" }}>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                />
                Receive security & billing email notifications
              </label>
            </FormField>

            <Button type="submit">Save Preferences</Button>
          </form>
        </Card>
      )}

      {activeTab === "security" && (
        <Card style={{ maxWidth: "560px" }}>
          <h3 style={{ marginTop: 0 }}>Security Settings</h3>
          {securityError && <ErrorText style={{ display: "block", marginBottom: "0.75rem" }}>{securityError}</ErrorText>}

          <form onSubmit={handleChangePassword} noValidate>
            <FormField>
              <Label htmlFor="sec-cur">Current Password</Label>
              <Input id="sec-cur" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            </FormField>

            <FormField>
              <Label htmlFor="sec-new">New Password</Label>
              <Input id="sec-new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </FormField>

            <FormField>
              <Label htmlFor="sec-confirm">Confirm New Password</Label>
              <Input id="sec-confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </FormField>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Button type="submit">Update Password</Button>
              <Button type="button" $variant="danger" onClick={logout}>
                Sign Out Current Session
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}