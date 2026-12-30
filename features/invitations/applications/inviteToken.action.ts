"use server";

import { createOrganizationService } from "@/domains/organization";
import {
  accessTokenExpiry,
  accessTokenSchema,
  isAccessTokenExpired,
} from "@/features/invitations/domain/access-token";
import { superuserTokenIdSchema } from "@/features/superuser/domain/organization-admin.schema";
import type { Paginated } from "@/features/superuser/types/superadmin.types";
import type { RawOwnerOnboardingToken } from "@/features/superuser/utils/ownerToken";
import { getServerDictionary } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateUniqueAccessToken } from "@/server/access-token";
import { getCurrentUser, requireOrgAdminOrOwner, requireSuperUser } from "@/server/users";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

const organizationIdSchema = z.string().min(1);

function parseAccessToken(token: unknown): string | null {
  const parsed = accessTokenSchema.safeParse(token);
  return parsed.success ? parsed.data : null;
}

// ── Usa token de convite — qualquer usuário logado ─────────────
export async function applyInviteTokenAction(token: string, opts?: { skipRateLimit?: boolean }) {
  const t = await getServerDictionary();
  const normalizedToken = parseAccessToken(token);
  if (!normalizedToken) throw new Error(t.invitations.tokenInvalidFormat);

  const userData = await getCurrentUser();
  if (!userData) throw new Error(t.invitations.tokenError);

  if (!opts?.skipRateLimit && !checkRateLimit(`invite:${userData.user.id}`))
    throw new Error("rate_limited");
  if (userData.person.organizationId) throw new Error(t.invitations.alreadyInOrg);

  const invite = await prisma.inviteToken.findUnique({
    where: { token: normalizedToken },
    include: { organization: true, person: true },
  });

  if (!invite || invite.type !== "INVITE") throw new Error(t.invitations.tokenInvalid);
  if (invite.usedAt) throw new Error(t.invitations.tokenUsed);
  if (isAccessTokenExpired(invite.expiresAt)) throw new Error(t.invitations.tokenExpired);
  if (!invite.organizationId || !invite.organization) throw new Error(t.invitations.tokenInvalid);

  // Todo token é vinculado a uma Pessoa pré-criada pelo admin/owner.
  if (!invite.personId) throw new Error(t.invitations.tokenInvalid);

  const person = invite.person;
  if (!person) throw new Error(t.invitations.tokenInvalid);
  if (person.userId) throw new Error(t.invitations.tokenUsed);

  await prisma.$transaction(async (tx) => {
    // Claim atômico: só um resgate concorrente marca usedAt=null → usado.
    const claimed = await tx.inviteToken.updateMany({
      where: { token: normalizedToken, usedAt: null },
      data: { usedAt: new Date(), usedByPersonId: person.id },
    });
    if (claimed.count === 0) throw new Error(t.invitations.tokenUsed);

    // Remove a Person auto-criada do usuário (sem org e sem dados).
    if (userData.person.id !== person.id) {
      await tx.person.deleteMany({
        where: { id: userData.person.id, organizationId: null, userId: userData.user.id },
      });
    }

    await tx.person.update({
      where: { id: person.id },
      data: {
        userId: userData.user.id,
        lastActiveAt: new Date(),
      },
    });
  });

  return invite.organization;
}

// ── Gera token de onboarding (owner) — apenas Super User ────────
// Vários tokens ativos podem coexistir; cada um é de uso único e expira em 72h.
export async function createOwnerOnboardingTokenAction() {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  if (!checkRateLimit(`superuser:create-token:${currentUser.user.id}`, { max: 30 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const token = await prisma.inviteToken.create({
    data: {
      type: "OWNER_ONBOARDING",
      role: "owner",
      createdByPersonId: currentUser.person.id,
      token: await generateUniqueAccessToken(),
      expiresAt: accessTokenExpiry(),
    },
  });

  revalidatePath("/super/admin");
  revalidatePath("/super/admin/tokens");
  revalidatePath("/");
  return token;
}

// ── Revoga token de onboarding ainda não usado — apenas Super User ──
export async function revokeOwnerOnboardingTokenAction(tokenId: string) {
  const currentUser = await requireSuperUser();
  const t = await getServerDictionary();

  const parsed = superuserTokenIdSchema.safeParse(tokenId);
  if (!parsed.success) throw new Error(t.superuser.ownerTokens.notFound);

  if (!checkRateLimit(`superuser:revoke-token:${currentUser.user.id}`, { max: 40 })) {
    throw new Error(t.invitations.tooManyAttempts);
  }

  const token = await prisma.inviteToken.findFirst({
    where: { id: parsed.data, type: "OWNER_ONBOARDING" },
    select: { id: true, usedAt: true },
  });
  if (!token) throw new Error(t.superuser.ownerTokens.notFound);
  if (token.usedAt) throw new Error(t.superuser.ownerTokens.alreadyUsed);

  await prisma.inviteToken.update({
    where: { id: token.id },
    data: { expiresAt: new Date() },
  });

  revalidatePath("/super/admin");
  revalidatePath("/super/admin/tokens");
  return { success: true };
}

// ── Cria organização usando token de onboarding (owner) ────────
export async function redeemOwnerOnboardingTokenAction(data: {
  token: string;
  name: string;
}) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error("No autorizado.");
  if (currentUser.isSuperUser) {
    throw new Error("El super usuario no crea organizaciones.");
  }

  const result = await createOrganizationService(data, {
    userId: currentUser.user.id,
  });

  return result;
}

// ── Tela de boas-vindas: aceita token de convite OU de onboarding ─
export type WelcomeOrg = { name: string; slug: string };

export type WelcomeResult =
  | { kind: "owner_needs_name" }
  | { kind: "owner"; org: WelcomeOrg }
  | { kind: "invite"; org: WelcomeOrg }
  | {
      kind: "error";
      code:
        | "invalid"
        | "used"
        | "expired"
        | "already_in_org"
        | "unauthorized"
        | "rate_limited"
        | "other";
    };

export async function redeemWelcomeTokenAction(data: {
  token: string;
  name?: string;
}): Promise<WelcomeResult> {
  const normalizedToken = parseAccessToken(data.token);
  if (!normalizedToken) {
    return { kind: "error", code: "invalid" };
  }

  const rateLimitUser = await getCurrentUser();
  if (rateLimitUser && !checkRateLimit(`invite:${rateLimitUser.user.id}`)) {
    return { kind: "error", code: "rate_limited" };
  }

  const invite = await prisma.inviteToken.findUnique({ where: { token: normalizedToken } });

  if (!invite) return { kind: "error", code: "invalid" };
  if (invite.usedAt) return { kind: "error", code: "used" };
  if (isAccessTokenExpired(invite.expiresAt)) return { kind: "error", code: "expired" };

  if (invite.type === "OWNER_ONBOARDING") {
    // Sem nome da organização ainda → pede para o usuário digitar.
    const name = data.name?.trim();
    if (!name || name.length < 2) {
      return { kind: "owner_needs_name" };
    }

    const currentUser = await getCurrentUser();
    if (!currentUser) return { kind: "error", code: "unauthorized" };
    if (currentUser.isSuperUser) return { kind: "error", code: "other" };

    const org = await createOrganizationService(
      { token: normalizedToken, name },
      { userId: currentUser.user.id },
    );

    // Cookie temporário para permitir navegação imediata após criar org
    // Evita loop de redirecionamento por timing de propagação do organizationId
    const cookieStore = await cookies();
    cookieStore.set("just_created_org", org.slug, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 10, // 10 segundos
      path: "/",
    });

    return { kind: "owner", org };
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) return { kind: "error", code: "unauthorized" };
  if (currentUser.person.organizationId) return { kind: "error", code: "already_in_org" };

  const org = await applyInviteTokenAction(normalizedToken, { skipRateLimit: true });

  return { kind: "invite", org };
}

// ── Lista tokens de onboarding — apenas Super User ─────────────
export async function getOwnerOnboardingTokensAction({
  cursor,
  limit = 20,
}: { cursor?: string; limit?: number }): Promise<Paginated<RawOwnerOnboardingToken>> {
  await requireSuperUser();

  let cursorFilter: Record<string, unknown> = {};
  if (cursor) {
    const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
    const [createdAt, id] = decoded.split("|");
    cursorFilter = {
      OR: [
        { createdAt: { lt: new Date(createdAt) } },
        { createdAt: new Date(createdAt), id: { lt: id } },
      ],
    };
  }

  const tokens = await prisma.inviteToken.findMany({
    where: { ...cursorFilter, type: "OWNER_ONBOARDING" },
    include: {
      createdBy: { select: { name: true } },
      usedBy: { select: { name: true, user: { select: { email: true } } } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });

  const hasMore = tokens.length > limit;
  const items = hasMore ? tokens.slice(0, -1) : tokens;
  let nextCursor: string | null = null;
  if (hasMore && items.length > 0) {
    const last = items[items.length - 1];
    nextCursor = Buffer.from(`${last.createdAt.toISOString()}|${last.id}`, "utf-8").toString(
      "base64url",
    );
  }

  return { items, nextCursor, hasMore };
}

// ── Lista tokens da org — apenas admin/owner ────────────────────
export async function getOrgInviteTokensAction(organizationId: string) {
  if (!organizationIdSchema.safeParse(organizationId).success) {
    throw new Error("Organización inválida.");
  }

  await requireOrgAdminOrOwner(organizationId);

  return prisma.inviteToken.findMany({
    where: { organizationId, type: "INVITE" },
    include: {
      createdBy: { select: { name: true } },
      person: { select: { name: true } },
      usedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

// ── Deletar token não utilizado — apenas admin/owner ────────────
export async function deleteInviteTokenAction(
  organizationId: string,
  tokenId: string,
  slug: string,
) {
  if (!organizationIdSchema.safeParse(organizationId).success) {
    throw new Error("Organización inválida.");
  }

  await requireOrgAdminOrOwner(organizationId);

  const token = await prisma.inviteToken.findFirst({
    where: { id: tokenId, organizationId, type: "INVITE" },
    select: { id: true, usedAt: true },
  });
  if (!token) throw new Error("Token no encontrado.");
  if (token.usedAt) throw new Error("No se puede eliminar un token ya utilizado.");

  await prisma.inviteToken.delete({ where: { id: token.id } });

  revalidatePath(`/org/${slug}/admin/gestao`);
  return { success: true };
}
