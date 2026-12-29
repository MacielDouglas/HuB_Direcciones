"use server";

import { createSlug } from "@/domains/organization/utils/createSlug";
import {
  organizationAdminCreateSchema,
  organizationAdminUpdateSchema,
  organizationSlugSchema,
  sendUserToOrganizationSchema,
  superuserIdSchema,
} from "@/features/superuser/domain/organization-admin.schema";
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
  revalidatePath("/");
  revalidatePath("/organizations");
  for (const slug of new Set(slugs)) {
    revalidatePath(`/org/${slug}/home`);
    revalidatePath(`/org/${slug}`);
  }
}

// ── Dados do painel do super usuário ──────────────────────────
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

  revalidatePath("/super/admin");
  revalidatePath("/");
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
  return { success: true };
}
