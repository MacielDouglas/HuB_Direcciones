import type { MeetingLocale } from "@/features/meetings/domain/meeting-section";

/** Dias da semana no formato de `Date.getDay()` (0 = domingo). */
export const MEETING_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

export type MeetingWeekday = (typeof MEETING_WEEKDAYS)[number];

export const MEETING_CLEANING_METHODS = ["groups", "sectors", "weekly"] as const;

export type MeetingCleaningMethod = (typeof MEETING_CLEANING_METHODS)[number];

/** Funções da reunião que podem ser designadas a um usuário da organização. */
export const MEETING_DESIGNATIONS = [
  "president",
  "speaker",
  "reader",
  "sound",
  "video",
  "attendant",
  "cleaning",
] as const;

export type MeetingDesignation = (typeof MEETING_DESIGNATIONS)[number];

/** Teto defensivo para o payload de designações. */
export const MAX_MEETING_ASSIGNMENTS = 500;

const WEEKDAY_LABELS: Record<MeetingLocale, readonly string[]> = {
  pt: [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ],
  es: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
};

export function weekdayLabel(day: number, locale: MeetingLocale): string {
  const labels = WEEKDAY_LABELS[locale];
  return labels[day] ?? "";
}

export interface MeetingSettingsValues {
  midweekDay: number;
  midweekTime: string;
  weekendDay: number;
  weekendTime: string;
  cleaningMethods: MeetingCleaningMethod[];
}

/** Valores padrão de uma organização que ainda não salvou configurações. */
export const MEETING_SETTINGS_DEFAULTS = {
  midweekDay: 3,
  midweekTime: "19:30",
  weekendDay: 0,
  weekendTime: "09:00",
  cleaningMethods: ["groups", "sectors"],
} as const satisfies {
  midweekDay: number;
  midweekTime: string;
  weekendDay: number;
  weekendTime: string;
  cleaningMethods: readonly MeetingCleaningMethod[];
};

export function defaultMeetingSettingsValues(): MeetingSettingsValues {
  return {
    midweekDay: MEETING_SETTINGS_DEFAULTS.midweekDay,
    midweekTime: MEETING_SETTINGS_DEFAULTS.midweekTime,
    weekendDay: MEETING_SETTINGS_DEFAULTS.weekendDay,
    weekendTime: MEETING_SETTINGS_DEFAULTS.weekendTime,
    cleaningMethods: [...MEETING_SETTINGS_DEFAULTS.cleaningMethods],
  };
}
