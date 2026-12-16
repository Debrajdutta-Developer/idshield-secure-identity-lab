export type AppRole = "admin" | "security_analyst" | "auditor" | "user";
export type Permission = "identity:verify" | "audit:read" | "audit:export" | "findings:read" | "findings:write" | "tenant:manage";

export const rolePermissions: Record<AppRole, readonly Permission[]> = {
  admin: ["identity:verify", "audit:read", "audit:export", "findings:read", "findings:write", "tenant:manage"],
  security_analyst: ["identity:verify", "audit:read", "findings:read"],
  auditor: ["audit:read", "audit:export", "findings:read"],
  user: ["identity:verify"],
};

export function can(role: AppRole, permission: Permission) {
  return rolePermissions[role].includes(permission);
}

export function getRoleMatrix() {
  return Object.entries(rolePermissions).map(([role, permissions]) => ({
    role: role as AppRole,
    permissions: [...permissions],
  }));
}
