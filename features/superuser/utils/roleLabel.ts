export interface OrganizationRoleLabels {
  owner: string;
  admin: string;
  member: string;
}

export function organizationRoleLabel(
  role: string | null | undefined,
  labels: OrganizationRoleLabels,
): string | null {
  if (role === "owner") return labels.owner;
  if (role === "admin") return labels.admin;
  if (role === "member") return labels.member;
  return null;
}
