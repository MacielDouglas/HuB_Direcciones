import { type TokenStatus, getTokenStatus } from "../domain/token-status";

export type OwnerOnboardingToken = {
  id: string;
  token: string;
  status: TokenStatus;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
  createdBy: string | null;
  usedBy: { name: string | null; email: string | null } | null;
};

export interface RawOwnerOnboardingToken {
  id: string;
  token: string;
  expiresAt: Date | string;
  usedAt: Date | string | null;
  createdAt: Date | string;
  createdBy?: { name: string | null } | null;
  usedBy: { name: string | null; user: { email: string | null } | null } | null;
}

export function toOwnerOnboardingToken(
  token: RawOwnerOnboardingToken,
  now: Date = new Date(),
): OwnerOnboardingToken {
  return {
    id: token.id,
    token: token.token,
    status: getTokenStatus({ usedAt: token.usedAt, expiresAt: token.expiresAt }, now),
    expiresAt: new Date(token.expiresAt).toISOString(),
    usedAt: token.usedAt ? new Date(token.usedAt).toISOString() : null,
    createdAt: new Date(token.createdAt).toISOString(),
    createdBy: token.createdBy?.name ?? null,
    usedBy: token.usedBy
      ? { name: token.usedBy.name, email: token.usedBy.user?.email ?? null }
      : null,
  };
}
