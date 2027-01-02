import {
  MAX_MEETING_ASSIGNMENTS,
  MEETING_CLEANING_METHODS,
  MEETING_DESIGNATIONS,
  type MeetingSettingsValues,
} from "@/features/meetings/domain/meeting-settings-options";
import { z } from "zod";

export {
  defaultMeetingSettingsValues,
  MAX_MEETING_ASSIGNMENTS,
  MEETING_CLEANING_METHODS,
  MEETING_DESIGNATIONS,
  MEETING_SETTINGS_DEFAULTS,
  MEETING_WEEKDAYS,
  type MeetingCleaningMethod,
  type MeetingDesignation,
  type MeetingSettingsValues,
  type MeetingWeekday,
  weekdayLabel,
} from "@/features/meetings/domain/meeting-settings-options";

export const meetingWeekdaySchema = z.number().int().min(0).max(6);

/** Horário no formato 24h `HH:MM`. */
export const meetingTimeSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário no formato HH:MM.");

export const meetingCleaningMethodSchema = z.enum(MEETING_CLEANING_METHODS);
export const meetingDesignationSchema = z.enum(MEETING_DESIGNATIONS);

const idSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/, "Identificador inválido.");

const settingsFields = {
  midweekDay: meetingWeekdaySchema,
  midweekTime: meetingTimeSchema,
  weekendDay: meetingWeekdaySchema,
  weekendTime: meetingTimeSchema,
  cleaningMethods: z
    .array(meetingCleaningMethodSchema)
    .min(1, "Escolha pelo menos um método de limpeza.")
    .max(MEETING_CLEANING_METHODS.length)
    .refine((methods) => new Set(methods).size === methods.length, {
      message: "Método de limpeza repetido.",
    }),
};

export const meetingSettingsValuesSchema: z.ZodType<MeetingSettingsValues> =
  z.object(settingsFields);

export const meetingUserAssignmentSchema = z.object({
  personId: idSchema,
  designations: z
    .array(meetingDesignationSchema)
    .min(1)
    .max(MEETING_DESIGNATIONS.length)
    .refine((designations) => new Set(designations).size === designations.length, {
      message: "Designação repetida.",
    }),
});

export type MeetingUserAssignment = z.infer<typeof meetingUserAssignmentSchema>;

export const meetingSettingsInputSchema = z
  .object({
    ...settingsFields,
    organizationId: idSchema,
    assignments: z
      .array(meetingUserAssignmentSchema)
      .max(MAX_MEETING_ASSIGNMENTS, "Quantidade de designações acima do limite."),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    for (const [index, assignment] of value.assignments.entries()) {
      if (seen.has(assignment.personId)) {
        ctx.addIssue({
          code: "custom",
          path: ["assignments", index, "personId"],
          message: "Usuário repetido nas designações.",
        });
        return;
      }
      seen.add(assignment.personId);
    }
  });

export type MeetingSettingsInput = z.infer<typeof meetingSettingsInputSchema>;
