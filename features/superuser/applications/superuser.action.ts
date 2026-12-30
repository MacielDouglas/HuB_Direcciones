"use server";

import { createSlug } from "@/domains/organization/utils/createSlug";
import {
  organizationAdminCreateSchema,
  organizationAdminUpdateSchema,
  organizationDeleteSchema,
  organizationMemberActionSchema,
  organizationOwnerRoleSchema,
  organizationSlugSchema,
  sendUserToOrganizationSchema,
  superuserIdSchema,
} from "@/features/superuser/domain/organization-admin.schema";
import type {
  Paginated,
  SuperAdminOrganization,
  SuperAdminOrganizationDetail,
  SuperAdminOverview,
  SuperAdminOverviewCounts,
  SuperAdminUser,
} from "@/features/superuser/types/superadmin.types";
import { toOwnerOnboardingToken } from "@/features/superuser/utils/ownerToken";
import { getServerDictionary } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireSuperUser } from "@/server/users";
import { revalidatePath } from "next/cache";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

function revalidateOrganizationPaths(slugs: string[]) {
  revalidatePath("/super/admin");
  revalidatePath("/super/admin/organizacoes");
  revalidatePath("/super/admin/usuarios");
  revalidatePath("/super/admin/tokens");
  revalidatePath("/super/admin/sistema");
  revalidatePath("/");
  revalidatePath("/organizations");
  for (const slug of new Set(slugs)) {
    revalidatePath(`/org/${slug}/home`);
    revalidatePath(`/org/${slug}`);
    revalidatePath(`/super/admin/organizacoes/${slug}`);
  }
}

const organizationSummarySelect = {
  id: true,
  name: true,
  slug: true,
  createdAt: true,
  _count: { select: { persons: true, cards: true } },
  persons: {
    where: { role: "owner" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, user: { select: { email: true } } },
  },
} as const;

type RawOrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  _count: { persons: number; cards: number };
  persons: { id: string; name: string; user: { email: string | null } | null }[];
};

function mapOrganizationSummary(org: RawOrganizationSummary): SuperAdminOrganization {
  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    createdAt: org.createdAt.toISOString(),
    personCount: org._count.persons,
    cardCount: org._count.cards,
    ownerCount: org.persons.length,
    owners: org.persons.map((person) => ({
      id: person.id,
      name: person.name,
      email: person.user?.email ?? null,
    })),
  };
}

const tokenInclude = {
  createdBy: { select: { name: true } },
  usedBy: { select: { name: true, user: { select: { email: true } } } },
} as const;

// ── Dados do painel do super usuário (legado) ──────────────────
export async function getSuperUserPanelData() {
  await requireSuperUser();

  const [organizations, users] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        _count: { select: { persons: true, cards: true } },
        persons: {
          orderBy: { name: "asc" },
          take: 60,
          select: {
            id: true,
            name: true,
            role: true,
            user: { select: { email: true } },
          },
        },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        isSuperUser: true,
        person: {
          select: {
            id: true,
            role: true,
            organization: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    }),
  ]);

  return { organizations, users };
}

// ── Visão geral do dashboard ───────────────────────────────────
export async function getSuperAdminOverviewAction(): Promise<SuperAdminOverview> {
  await requireSuperUser();
  const now = new Date();

  const [
    rawOrganizations,
    totalUsers,
    superUsers,
    usersWithoutOrg,
    owners,
    rawTokens,
    tokensActive,
    tokensUsed,
    tokensInvalid,
    recentUsersWithoutOrg,
  ] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "asc" },
      select: organizationSummarySelect,
    }),
    prisma.user.count(),
    prisma.user.count({ where: { isSuperUser: true } }),
    prisma.user.count({
      where: { isSuperUser: false, person: { organizationId: null } },
    }),
    prisma.person.count({ where: { role: "owner" } }),
    prisma.inviteToken.findMany({
      where: { type: "OWNER_ONBOARDING" },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: tokenInclude,
    }),
    prisma.inviteToken.count({
      where: { type: "OWNER_ONBOARDING", usedAt: null, expiresAt: { gt: now } },
    }),
    prisma.inviteToken.count({
      where: { type: "OWNER_ONBOARDING", usedAt: { not: null } },
    }),
    prisma.inviteToken.count({
      where: { type: "OWNER_ONBOARDING", usedAt: null, expiresAt: { lte: now } },
    }),
    prisma.user.findMany({
      where: { isSuperUser: false, person: { organizationId: null } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        isSuperUser: true,
        person: { select: { id: true, role: true, organizationId: true } },
      },
    }),
  ]);

  const organizations = rawOrganizations.map(mapOrganizationSummary);
  const tokens = rawTokens.map((token) => toOwnerOnboardingToken(token, now));
  const tokenCounts = { active: tokensActive, used: tokensUsed, invalid: tokensInvalid };

  const counts: SuperAdminOverviewCounts = {
    organizations: organizations.length,
    people: organizations.reduce((sum, org) => sum + org.personCount, 0),
    users: totalUsers,
    superUsers,
    usersWithoutOrg,
    owners,
  };

  return {
    counts,
    organizations,
    usersWithoutOrg: recentUsersWithoutOrg.map(mapUser),
    tokens,
    tokenCounts,
  };
}

// ── Organizações ───────────────────────────────────────────────
export async function getSuperAdminOrganizationsAction({
  cursor,
  limit = 20,
  q,
}: { cursor?: string; limit?: number; q?: string }): Promise<Paginated<SuperAdminOrganization>> {
  await requireSuperUser();

  const search = q ? q.trim().slice(0, 80) : undefined;

  let cursorFilter: Record<string, unknown> = {};
  if (cursor) {
    const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
    const [createdAt, id] = decoded.split("|");
    cursorFilter = {
      OR: [
        { createdAt: { gt: new Date(createdAt) } },
        { createdAt: new Date(createdAt), id: { gt: id } },
      ],
    };
  }

  const organizations = await prisma.organization.findMany({
    where: {
      ...cursorFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: organizationSummarySelect,
    take: limit + 1,
  });

  const hasMore = organizations.length > limit;
  const items = hasMore ? organizations.slice(0, -1) : organizations;
  let nextCursor: string | null = null;
  if (hasMore && items.length > 0) {
    const last = items[items.length - 1];
    nextCursor = Buffer.from(`${last.createdAt.toISOString()}|${last.id}`, "utf-8").toString(
      "base64url",
    );
  }

  return { items: items.map(mapOrganizationSummary), nextCursor, hasMore };
}

export async function getSuperAdminOrganizationAction(
  slug: string,
  memberCursor?: string,
  memberLimit = 20,
): Promise<SuperAdminOrganizationDetail | null> {
  await requireSuperUser();
  const parsedSlug = organizationSlugSchema.safeParse(slug);
  if (!parsedSlug.success) return null;

  let memberCursorFilter: Record<string, unknown> = {};
  if (memberCursor) {
    const decoded = Buffer.from(memberCursor, "base64url").toString("utf-8");
    const [name, id] = decoded.split("|");
    memberCursorFilter = {
      OR: [
        { name: { gt: name } },
        { name, id: { gt: id } },
      ],
    };
  }

  const org = await prisma.organization.findUnique({
    where: { slug: parsedSlug.data },
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      _count: { select: { persons: true, cards: true } },
      persons: {
        where: memberCursorFilter,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        take: memberLimit + 1,
        select: {
          id: true,
          name: true,
          role: true,
          createdAt: true,
          lastActiveAt: true,
          userId: true,
          user: { select: { email: true } },
        },
      },
    },
  });
  if (!org) return null;

  const [ownerCount, adminCount] = await Promise.all([
    prisma.person.count({ where: { organizationId: org.id, role: "owner" } }),
    prisma.person.count({ where: { organizationId: org.id, role: "admin" } }),
  ]);

  const memberHasMore = org.persons.length > memberLimit;
  const memberItems = memberHasMore ? org.persons.slice(0, -1) : org.persons;
  let memberNextCursor: string | null = null;
  if (memberHasMore && memberItems.length > 0) {
    const last = memberItems[memberItems.length - 1];
    memberNextCursor = Buffer.from(`${last.name}|${last.id}`, "utf-8").toString("base64url");
  }

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    createdAt: org.createdAt.toISOString(),
    personCount: org._count.persons,
    cardCount: org._count.cards,
    ownerCount,
    adminCount,
    members: memberItems.map((person) => ({
      id: person.id,
      name: person.name,
      role: person.role,
      email: person.user?.email ?? null,
      createdAt: person.createdAt.toISOString(),
      lastActiveAt: person.lastActiveAt.toISOString(),
      hasUser: Boolean(person.userId),
    })),
    memberNextCursor,
    memberHasMore,
  };
}

// ── Usuários ───────────────────────────────────────────────────
type RawUserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: Date;
  isSuperUser: boolean;
  person: {
    id: string;
    role: string | null;
    organizationId: string | null;
    organization?: { id: string; name: string; slug: string } | null;
  } | null;
};

function mapUser(user: RawUserRow): SuperAdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    createdAt: user.createdAt.toISOString(),
    isSuperUser: user.isSuperUser,
    personId: user.person?.id ?? null,
    role: user.person?.role ?? null,
    organization: user.person?.organization ?? null,
  };
}

export async function getSuperAdminUsersAction({
  cursor,
  limit = 20,
}: { cursor?: string; limit?: number }): Promise<Paginated<SuperAdminUser>> {
  await requireSuperUser();

  let cursorFilter: Record<string, unknown> = {};
  if (cursor) {
    const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
    const [createdAt, id] = decoded.split("|");
    cursorFilter = {
      OR: [
        { createdAt: { gt: new Date(createdAt) } },
        { createdAt: new Date(createdAt), id: { gt: id } },
      ],
    };
  }

  const users = await prisma.user.findMany({
    where: cursorFilter,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      isSuperUser: true,
      person: {
        select: {
          id: true,
          role: true,
          organizationId: true,
          organization: { select: { id: true, name: true, slug: true } },
        },
      },
    },
    take: limit + 1,
  });

  const hasMore = users.length > limit;
  const items = hasMore ? users.slice(0, -1) : users;
  let nextCursor: string | null = null;
  if (hasMore && items.length > 0) {
    const last = items[items.length - 1];
    nextCursor = Buffer.from(`${last.createdAt.toISOString()}|${last.id}`, "utf-8").toString(
      "base64url",
    );
  }

  return { items: items.map(mapUser), nextCursor, hasMore };
}

// ── Criar organização (apenas super usuário) ───────────────────
export async function superuserCreateOrganizationAction(input: {
  name: string;
  slug?: string;
}) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = organizationAdminCreateSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]?.message;
    throw new Error(
      issue === "invalid_org_slug" ? t.superuser.invalidOrgSlug : t.superuser.invalidOrgName,
    );
  }

  if (!checkRateLimit(`superuser:create-org:${currentUser.user.id}`, { max: 20 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const slug = parsed.data.slug ?? createSlug(parsed.data.name);
  if (!organizationSlugSchema.safeParse(slug).success) {
    throw new Error(t.superuser.invalidOrgSlug);
  }

  const existing = await prisma.organization.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existing) throw new Error(t.superuser.orgSlugTaken);

  try {
    const organization = await prisma.organization.create({
      data: { name: parsed.data.name, slug },
      select: { id: true, name: true, slug: true, createdAt: true },
    });
    revalidateOrganizationPaths([organization.slug]);
    return organization;
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new Error(t.superuser.orgSlugTaken);
    throw error;
  }
}

// ── Atualizar organização (apenas super usuário) ───────────────
export async function superuserUpdateOrganizationAction(input: {
  organizationId: string;
  name: string;
  slug: string;
}) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = organizationAdminUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const isNameIssue = parsed.error.issues.some(
      (item) => item.path[0] === "name" || item.message === "invalid_org_name",
    );
    throw new Error(isNameIssue ? t.superuser.invalidOrgName : t.superuser.invalidOrgSlug);
  }

  if (!checkRateLimit(`superuser:update-org:${currentUser.user.id}`, { max: 30 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const current = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
    select: { id: true, slug: true },
  });
  if (!current) throw new Error(t.superuser.orgNotFound);

  const conflicting = await prisma.organization.findFirst({
    where: { slug: parsed.data.slug, id: { not: current.id } },
    select: { id: true },
  });
  if (conflicting) throw new Error(t.superuser.orgSlugTaken);

  try {
    const organization = await prisma.organization.update({
      where: { id: current.id },
      data: { name: parsed.data.name, slug: parsed.data.slug },
      select: { id: true, name: true, slug: true, createdAt: true },
    });
    revalidateOrganizationPaths([current.slug, organization.slug]);
    return organization;
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new Error(t.superuser.orgSlugTaken);
    throw error;
  }
}

// ── Contagem de recursos de uma organização (para aviso de exclusão) ──
export async function getOrganizationResourceCountsAction(organizationId: string) {
  await requireSuperUser();
  const [addresses, cards, surveys, events, tokens, persons] = await Promise.all([
    prisma.address.count({ where: { organizationId } }),
    prisma.card.count({ where: { organizationId } }),
    prisma.survey.count({ where: { organizationId } }),
    prisma.agendaEvent.count({ where: { organizationId } }),
    prisma.inviteToken.count({ where: { organizationId } }),
    prisma.person.count({ where: { organizationId } }),
  ]);
  return { addresses, cards, surveys, events, tokens, persons };
}

// ── Excluir organização (apenas super usuário) ─────────────────
export async function superuserDeleteOrganizationAction(input: { organizationId: string }) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = organizationDeleteSchema.safeParse(input);
  if (!parsed.success) throw new Error(t.superuser.orgNotFound);

  if (!checkRateLimit(`superuser:delete-org:${currentUser.user.id}`, { max: 10 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const org = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
    select: { id: true, slug: true },
  });
  if (!org) throw new Error(t.superuser.orgNotFound);

  await prisma.$transaction(async (tx) => {
    // Ordem explícita: some com os dados da organização sem apagar as contas
    // de usuário; as pessoas ficam desvinculadas (organizationId/role nulos).
    await tx.address.deleteMany({ where: { organizationId: org.id } });
    await tx.card.deleteMany({ where: { organizationId: org.id } });
    await tx.survey.deleteMany({ where: { organizationId: org.id } });
    await tx.agendaEvent.deleteMany({ where: { organizationId: org.id } });
    await tx.agendaFieldOption.deleteMany({ where: { organizationId: org.id } });
    await tx.inviteToken.deleteMany({ where: { organizationId: org.id } });
    await tx.meetingConnection.deleteMany({ where: { organizationId: org.id } });
    await tx.meetingWeekProgram.deleteMany({ where: { organizationId: org.id } });
    await tx.person.updateMany({
      where: { organizationId: org.id },
      data: { organizationId: null, role: null, lastActiveAt: new Date() },
    });
    await tx.organization.delete({ where: { id: org.id } });
  });

  revalidateOrganizationPaths([org.slug]);
  revalidatePath(`/super/admin/organizacoes/${org.slug}`);
  return { success: true };
}

// ── Gerenciar membros e owners da organização ──────────────────
export async function superuserRemoveOrganizationMemberAction(input: {
  organizationId: string;
  personId: string;
}) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = organizationMemberActionSchema.safeParse(input);
  if (!parsed.success) throw new Error(t.superuser.memberNotFound);

  if (!checkRateLimit(`superuser:remove-member:${currentUser.user.id}`, { max: 40 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const org = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
    select: { id: true, slug: true },
  });
  if (!org) throw new Error(t.superuser.orgNotFound);

  const target = await prisma.person.findFirst({
    where: { id: parsed.data.personId, organizationId: org.id },
    select: { id: true, role: true, userId: true },
  });
  if (!target) throw new Error(t.superuser.memberNotFound);
  if (target.userId && target.userId === currentUser.user.id) {
    throw new Error(t.superuser.cannotRemoveSelf);
  }
  if (target.role === "owner") {
    const ownerCount = await prisma.person.count({
      where: { organizationId: org.id, role: "owner" },
    });
    if (ownerCount <= 1) throw new Error(t.superuser.orgNeedsOwner);
  }

  await prisma.$transaction(async (tx) => {
    await tx.card.updateMany({
      where: { assignedPersonId: target.id, organizationId: org.id },
      data: { assignedPersonId: null },
    });
    if (target.role === "member") {
      await tx.card.updateMany({
        where: { ownerPersonId: target.id, organizationId: org.id },
        data: { ownerPersonId: null },
      });
      await tx.agendaEvent.updateMany({
        where: { conductorPersonId: target.id, organizationId: org.id },
        data: { conductorPersonId: null },
      });
    }
    await tx.person.update({
      where: { id: target.id },
      data: { organizationId: null, role: null, lastActiveAt: new Date() },
    });
  });

  revalidateOrganizationPaths([org.slug]);
  revalidatePath(`/org/${org.slug}/admin/gestao`);
  return { success: true };
}

export async function superuserSetOrganizationOwnerAction(input: {
  organizationId: string;
  personId: string;
  makeOwner: boolean;
}) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = organizationOwnerRoleSchema.safeParse(input);
  if (!parsed.success) throw new Error(t.superuser.memberNotFound);

  if (!checkRateLimit(`superuser:set-owner:${currentUser.user.id}`, { max: 40 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const org = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
    select: { id: true, slug: true },
  });
  if (!org) throw new Error(t.superuser.orgNotFound);

  const target = await prisma.person.findFirst({
    where: { id: parsed.data.personId, organizationId: org.id },
    select: { id: true, role: true },
  });
  if (!target) throw new Error(t.superuser.memberNotFound);

  if (parsed.data.makeOwner) {
    if (target.role === "owner") return { success: true };
    await prisma.person.update({ where: { id: target.id }, data: { role: "owner" } });
  } else {
    if (target.role !== "owner") return { success: true };
    const ownerCount = await prisma.person.count({
      where: { organizationId: org.id, role: "owner" },
    });
    if (ownerCount <= 1) throw new Error(t.superuser.orgNeedsOwner);
    await prisma.person.update({ where: { id: target.id }, data: { role: "admin" } });
  }

  revalidateOrganizationPaths([org.slug]);
  revalidatePath(`/org/${org.slug}/admin/gestao`);
  return { success: true };
}

// ── Excluir um usuário sem organização (apenas super usuário) ─
export async function superuserDeleteUserAction(userId: string) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsedUserId = superuserIdSchema.safeParse(userId);
  if (!parsedUserId.success) throw new Error(t.superuser.userNotFound);

  if (!checkRateLimit(`superuser:delete-user:${currentUser.user.id}`, { max: 15 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const target = await prisma.user.findUnique({
    where: { id: parsedUserId.data },
    select: { id: true, isSuperUser: true },
  });
  if (!target) throw new Error(t.superuser.userNotFound);
  if (target.isSuperUser || target.id === currentUser.user.id) {
    throw new Error(t.superuser.cannotDeleteSuperUser);
  }

  const person = await prisma.person.findUnique({
    where: { userId: target.id },
    select: { id: true, organizationId: true },
  });
  if (person?.organizationId) {
    throw new Error(t.superuser.userHasOrgDeleteBlocked);
  }

  await prisma.$transaction(async (tx) => {
    if (person) {
      await tx.cardEvent.updateMany({
        where: { personId: person.id },
        data: { personId: null },
      });
      await tx.inviteToken.updateMany({
        where: { usedByPersonId: person.id },
        data: { usedByPersonId: null },
      });
      await tx.inviteToken.deleteMany({
        where: { OR: [{ personId: person.id }, { createdByPersonId: person.id }] },
      });
    }
    // Cascade remove a Person vinculada, session e account.
    await tx.user.delete({ where: { id: target.id } });
  });

  revalidateOrganizationPaths([]);
  return { success: true };
}

// ── Enviar um usuário sem organização para uma organização ────
export async function superuserSendUserToOrganizationAction(
  userId: string,
  organizationId: string,
) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = sendUserToOrganizationSchema.safeParse({ userId, organizationId });
  if (!parsed.success) throw new Error(t.errors.generic);

  if (!checkRateLimit(`superuser:send-user:${currentUser.user.id}`, { max: 30 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const organization = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
    select: { id: true, slug: true },
  });
  if (!organization) throw new Error(t.superuser.orgNotFound);

  const person = await prisma.person.findUnique({
    where: { userId: parsed.data.userId },
    select: { id: true, organizationId: true },
  });
  if (!person) throw new Error(t.superuser.userNoPerson);
  if (person.organizationId) {
    throw new Error(t.superuser.userAlreadyInOrg);
  }

  await prisma.person.update({
    where: { id: person.id },
    data: { organizationId: organization.id, role: "member", lastActiveAt: new Date() },
  });

  revalidateOrganizationPaths([organization.slug]);
  revalidatePath(`/org/${organization.slug}/admin/gestao`);
  return { success: true };
}

// ── Organizações mínimas (só id + nome para selects) ───────────
export async function getMinimalOrganizationsAction(): Promise<{
  id: string;
  name: string;
}[]> {
  await requireSuperUser();
  return prisma.organization.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
    take: 50,
  });
}
