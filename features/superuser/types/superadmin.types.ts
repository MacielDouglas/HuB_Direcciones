import type { TokenStatus } from "../domain/token-status";

export type SuperAdminOwner = {
  id: string;
  name: string;
  email: string | null;
};

export type SuperAdminOrganization = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  personCount: number;
  cardCount: number;
  ownerCount: number;
  owners: SuperAdminOwner[];
};

export type SuperAdminToken = {
  id: string;
  token: string;
  status: TokenStatus;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  createdBy: string | null;
  usedBy: { name: string | null; email: string | null } | null;
};

export type SuperAdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string;
  isSuperUser: boolean;
  personId: string | null;
  role: string | null;
  organization: { id: string; name: string; slug: string } | null;
};

export type SuperAdminOrganizationMember = {
  id: string;
  name: string;
  role: string | null;
  email: string | null;
  createdAt: string;
  lastActiveAt: string;
  hasUser: boolean;
};

export type SuperAdminOrganizationDetail = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  personCount: number;
  cardCount: number;
  ownerCount: number;
  adminCount: number;
  members: SuperAdminOrganizationMember[];
  memberNextCursor: string | null;
  memberHasMore: boolean;
};

export type Paginated<T> = {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type SuperAdminOverviewCounts = {
  organizations: number;
  people: number;
  users: number;
  superUsers: number;
  usersWithoutOrg: number;
  owners: number;
};

export type SuperAdminOverview = {
  counts: SuperAdminOverviewCounts;
  organizations: SuperAdminOrganization[];
  usersWithoutOrg: SuperAdminUser[];
  tokens: SuperAdminToken[];
  tokenCounts: Record<TokenStatus, number>;
};
