export type OwnerOnboardingToken = {
  id: string;
  token: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
  usedBy: { name: string | null; email: string | null } | null;
};

export interface RawOwnerOnboardingToken {
  id: string;
  token: string;
  expiresAt: Date | string;
  usedAt: Date | string | null;
  createdAt: Date | string;
  usedBy: { name: string | null; user: { email: string | null } | null } | null;
}

export function toOwnerOnboardingToken(token: RawOwnerOnboardingToken): OwnerOnboardingToken {
  return {
    id: token.id,
    token: token.token,
    expiresAt: new Date(token.expiresAt).toISOString(),
    usedAt: token.usedAt ? new Date(token.usedAt).toISOString() : null,
    createdAt: new Date(token.createdAt).toISOString(),
    usedBy: token.usedBy
      ? { name: token.usedBy.name, email: token.usedBy.user?.email ?? null }
      : null,
  };
}
