"use server";

import { meetingSettingsInputSchema } from "@/features/meetings/domain/meeting-settings";
import { meetingSettingsPath } from "@/features/meetings/utils/meeting-routes";
import { prisma } from "@/lib/prisma";
import { requireOrgAdminOrOwner } from "@/server/users";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const organizationSlugSchema = z.string().trim().min(1).max(200);

export type SaveMeetingSettingsFailureReason = "invalid" | "forbidden" | "error";

export type SaveMeetingSettingsResult =
  | { ok: true; updatedAt: string }
  | { ok: false; reason: SaveMeetingSettingsFailureReason };

/**
 * Salva dias das reuniões, métodos de limpeza e designações dos usuários.
 * Autorização e posse dos recursos são revalidadas no servidor.
 */
export async function saveMeetingSettings(
  input: unknown,
  organizationSlug: string,
): Promise<SaveMeetingSettingsResult> {
  const parsed = meetingSettingsInputSchema.safeParse(input);
  const parsedSlug = organizationSlugSchema.safeParse(organizationSlug);
  if (!parsed.success || !parsedSlug.success) return { ok: false, reason: "invalid" };

  const { organizationId, assignments, ...settings } = parsed.data;

  try {
    await requireOrgAdminOrOwner(organizationId);
  } catch {
    return { ok: false, reason: "forbidden" };
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { id: true, slug: true },
  });
  if (!organization || organization.slug !== parsedSlug.data) {
    return { ok: false, reason: "invalid" };
  }

  const personIds = assignments.map((assignment) => assignment.personId);
  if (personIds.length > 0) {
    const validPeople = await prisma.person.findMany({
      where: {
        organizationId,
        userId: { not: null },
        id: { in: personIds },
      },
      select: { id: true },
    });
    if (validPeople.length !== personIds.length) {
      return { ok: false, reason: "invalid" };
    }
  }

  const designationRows = assignments.flatMap((assignment) =>
    assignment.designations.map((designation) => ({
      organizationId,
      personId: assignment.personId,
      designation,
    })),
  );

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const settingsRow = await tx.meetingSettings.upsert({
        where: { organizationId },
        create: {
          organizationId,
          midweekDay: settings.midweekDay,
          midweekTime: settings.midweekTime,
          weekendDay: settings.weekendDay,
          weekendTime: settings.weekendTime,
          cleaningMethods: settings.cleaningMethods,
        },
        update: {
          midweekDay: settings.midweekDay,
          midweekTime: settings.midweekTime,
          weekendDay: settings.weekendDay,
          weekendTime: settings.weekendTime,
          cleaningMethods: settings.cleaningMethods,
        },
      });

      await tx.meetingUserDesignation.deleteMany({ where: { organizationId } });
      if (designationRows.length > 0) {
        await tx.meetingUserDesignation.createMany({ data: designationRows });
      }

      return settingsRow;
    });

    revalidatePath(meetingSettingsPath(organization.slug));
    revalidatePath(`/org/${organization.slug}/reuniones`);
    revalidatePath(`/org/${organization.slug}/admin`);

    return { ok: true, updatedAt: saved.updatedAt.toISOString() };
  } catch {
    return { ok: false, reason: "error" };
  }
}
