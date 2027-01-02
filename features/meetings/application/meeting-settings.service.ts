import { toRole } from "@/domains/member/utils/toRole";
import {
  MEETING_DESIGNATIONS,
  type MeetingDesignation,
  type MeetingSettingsValues,
  defaultMeetingSettingsValues,
  meetingDesignationSchema,
  meetingSettingsValuesSchema,
} from "@/features/meetings/domain/meeting-settings";
import type {
  MeetingSettingsMember,
  MeetingSettingsSnapshot,
} from "@/features/meetings/types/meeting-settings";
import { prisma } from "@/lib/prisma";
import { requireOrgAdminOrOwner } from "@/server/users";

function toSettingsValues(row: {
  midweekDay: number;
  midweekTime: string;
  weekendDay: number;
  weekendTime: string;
  cleaningMethods: string[];
}): MeetingSettingsValues {
  const parsed = meetingSettingsValuesSchema.safeParse({
    midweekDay: row.midweekDay,
    midweekTime: row.midweekTime,
    weekendDay: row.weekendDay,
    weekendTime: row.weekendTime,
    cleaningMethods: row.cleaningMethods,
  });
  return parsed.success ? parsed.data : defaultMeetingSettingsValues();
}

/**
 * Configuração do Meeting + usuários vinculados à organização, com as
 * designações já atribuídas. Exclusivo de admin/owner (superuser incluso).
 */
export async function getMeetingSettingsSnapshot(
  organizationId: string,
): Promise<MeetingSettingsSnapshot> {
  await requireOrgAdminOrOwner(organizationId);

  const [row, people, designationRows] = await Promise.all([
    prisma.meetingSettings.findUnique({ where: { organizationId } }),
    prisma.person.findMany({
      where: { organizationId, userId: { not: null } },
      select: {
        id: true,
        name: true,
        role: true,
        user: { select: { email: true } },
      },
      orderBy: [{ name: "asc" }, { id: "asc" }],
    }),
    prisma.meetingUserDesignation.findMany({
      where: { organizationId },
      select: { personId: true, designation: true },
    }),
  ]);

  const byPerson = new Map<string, MeetingDesignation[]>();
  for (const rowItem of designationRows) {
    const parsed = meetingDesignationSchema.safeParse(rowItem.designation);
    if (!parsed.success) continue;
    const current = byPerson.get(rowItem.personId) ?? [];
    if (!current.includes(parsed.data)) current.push(parsed.data);
    byPerson.set(rowItem.personId, current);
  }

  const order = new Map<MeetingDesignation, number>(
    MEETING_DESIGNATIONS.map((designation, index) => [designation, index]),
  );

  const members: MeetingSettingsMember[] = people.map((person) => ({
    personId: person.id,
    name: person.name,
    email: person.user?.email ?? "",
    role: toRole(person.role),
    designations: (byPerson.get(person.id) ?? []).sort(
      (a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0),
    ),
  }));

  return {
    settings: row ? toSettingsValues(row) : defaultMeetingSettingsValues(),
    updatedAt: row ? row.updatedAt.toISOString() : null,
    members,
  };
}
