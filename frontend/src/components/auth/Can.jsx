import { useAuth } from "../../hooks/useAuth.js";

export function Can({ resource, action, fallback = null, children }) {
  const { can } = useAuth();
  return can(resource, action) ? children : fallback;
}