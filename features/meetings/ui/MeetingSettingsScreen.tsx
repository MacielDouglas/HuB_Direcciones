"use client";

import { useHaptic } from "@/app/hooks/useHaptic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveMeetingSettings } from "@/features/meetings/application/meeting-settings.actions";
import {
  MEETING_CLEANING_METHODS,
  MEETING_DESIGNATIONS,
  MEETING_WEEKDAYS,
  type MeetingCleaningMethod,
  type MeetingDesignation,
  type MeetingSettingsValues,
  meetingSettingsInputSchema,
  meetingTimeSchema,
  weekdayLabel,
} from "@/features/meetings/domain/meeting-settings";
import type {
  MeetingSettingsMember,
  MeetingSettingsSnapshot,
} from "@/features/meetings/types/meeting-settings";
import { formatSettingsUpdatedAt } from "@/features/meetings/utils/meeting-format";
import { RouteCurve } from "@/features/superuser/ui/RouteCurve";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import {
  BrushCleaning,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  UsersRound,
  X,
} from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useState } from "react";

type SettingsTab = "meetings" | "cleaning" | "designations";

const SETTINGS_TABS: readonly SettingsTab[] = ["meetings", "cleaning", "designations"];

const selectClass =
  "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-meeting focus-visible:ring-[3px] focus-visible:ring-meeting/30 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const chipClass =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-meeting-text";

const DESIGNATION_ORDER = new Map<MeetingDesignation, number>(
  MEETING_DESIGNATIONS.map((designation, index) => [designation, index]),
);

const CLEANING_ORDER = new Map<MeetingCleaningMethod, number>(
  MEETING_CLEANING_METHODS.map((method, index) => [method, index]),
);

function sortDesignations(list: readonly MeetingDesignation[]): MeetingDesignation[] {
  return [...new Set(list)].sort(
    (a, b) => (DESIGNATION_ORDER.get(a) ?? 0) - (DESIGNATION_ORDER.get(b) ?? 0),
  );
}

function sortCleaning(list: readonly MeetingCleaningMethod[]): MeetingCleaningMethod[] {
  return [...new Set(list)].sort(
    (a, b) => (CLEANING_ORDER.get(a) ?? 0) - (CLEANING_ORDER.get(b) ?? 0),
  );
}

function cloneSettings(settings: MeetingSettingsValues): MeetingSettingsValues {
  return { ...settings, cleaningMethods: sortCleaning(settings.cleaningMethods) };
}

function initialAssignmentsOf(
  members: MeetingSettingsMember[],
): Record<string, MeetingDesignation[]> {
  const result: Record<string, MeetingDesignation[]> = {};
  for (const member of members) {
    result[member.personId] = sortDesignations(member.designations);
  }
  return result;
}

function cloneAssignments(
  assignments: Record<string, MeetingDesignation[]>,
): Record<string, MeetingDesignation[]> {
  const result: Record<string, MeetingDesignation[]> = {};
  for (const [personId, designations] of Object.entries(assignments)) {
    result[personId] = sortDesignations(designations);
  }
  return result;
}

function configKey(
  settings: MeetingSettingsValues,
  members: MeetingSettingsMember[],
  assignments: Record<string, MeetingDesignation[]>,
): string {
  const assignmentsKey = members
    .map((member) => [member.personId, sortDesignations(assignments[member.personId] ?? [])])
    .filter(([, designations]) => designations.length > 0);
  return JSON.stringify({
    midweekDay: settings.midweekDay,
    midweekTime: settings.midweekTime.trim(),
    weekendDay: settings.weekendDay,
    weekendTime: settings.weekendTime.trim(),
    cleaningMethods: sortCleaning(settings.cleaningMethods),
    assignments: assignmentsKey,
  });
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

function SectionHeader({
  id,
  icon,
  eyebrow,
  title,
  hint,
}: {
  id: string;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  hint: string;
}) {
  return (
    <div className="mb-3 flex items-start gap-3">
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl bg-meeting/10 text-meeting-text"
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-meeting-text">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-0.5 text-lg font-semibold leading-snug tracking-tight text-foreground"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

function MeetingDayCard({
  idPrefix,
  icon,
  title,
  dayLabel,
  timeLabel,
  day,
  time,
  timeError,
  locale,
  onDayChange,
  onTimeChange,
}: {
  idPrefix: string;
  icon: ReactNode;
  title: string;
  dayLabel: string;
  timeLabel: string;
  day: number;
  time: string;
  timeError: string | null;
  locale: "pt" | "es";
  onDayChange: (day: number) => void;
  onTimeChange: (time: string) => void;
}) {
  const dayId = `${idPrefix}-day`;
  const timeId = `${idPrefix}-time`;

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-meeting/10 text-meeting-text"
        >
          {icon}
        </span>
        <h3 className="min-w-0 text-sm font-semibold tracking-tight text-foreground">{title}</h3>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_7.5rem]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={dayId}>{dayLabel}</Label>
          <select
            id={dayId}
            value={day}
            onChange={(event) => onDayChange(Number(event.target.value))}
            className={selectClass}
          >
            {MEETING_WEEKDAYS.map((weekday) => (
              <option key={weekday} value={weekday}>
                {weekdayLabel(weekday, locale)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={timeId}>{timeLabel}</Label>
          <Input
            id={timeId}
            type="time"
            value={time}
            onChange={(event) => onTimeChange(event.target.value)}
            aria-invalid={timeError ? true : undefined}
            aria-describedby={timeError ? `${timeId}-error` : undefined}
            className="h-11 tabular-nums"
          />
          {timeError ? (
            <p
              id={`${timeId}-error`}
              role="alert"
              className="text-xs font-medium text-red-600 dark:text-red-400"
            >
              {timeError}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function MeetingSettingsScreen({
  organizationId,
  organizationSlug,
  snapshot,
  initialUpdatedAtLabel,
}: {
  organizationId: string;
  organizationSlug: string;
  snapshot: MeetingSettingsSnapshot;
  initialUpdatedAtLabel: string | null;
}) {
  const { t, locale } = useI18n();
  const { vibrate } = useHaptic();
  const texts = t.meetingSettings;
  const members = snapshot.members;

  const [settings, setSettings] = useState<MeetingSettingsValues>(() =>
    cloneSettings(snapshot.settings),
  );
  const [assignments, setAssignments] = useState<Record<string, MeetingDesignation[]>>(() =>
    initialAssignmentsOf(snapshot.members),
  );
  const [baseline, setBaseline] = useState(() => ({
    settings: cloneSettings(snapshot.settings),
    assignments: initialAssignmentsOf(snapshot.members),
  }));
  const [updatedAtIso, setUpdatedAtIso] = useState(snapshot.updatedAt);
  const [updatedAtLabel, setUpdatedAtLabel] = useState<string | null>(initialUpdatedAtLabel);
  const [activeTab, setActiveTab] = useState<SettingsTab>("meetings");
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setUpdatedAtLabel(updatedAtIso ? formatSettingsUpdatedAt(updatedAtIso, locale) : null);
  }, [updatedAtIso, locale]);

  const dirty = useMemo(
    () =>
      configKey(settings, members, assignments) !==
      configKey(baseline.settings, members, baseline.assignments),
    [settings, members, assignments, baseline],
  );

  const midweekTimeInvalid = !meetingTimeSchema.safeParse(settings.midweekTime).success;
  const weekendTimeInvalid = !meetingTimeSchema.safeParse(settings.weekendTime).success;
  const cleaningValid = settings.cleaningMethods.length > 0;

  const filteredMembers = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());
    if (!normalizedQuery) return members;
    return members.filter(
      (member) =>
        normalizeText(member.name).includes(normalizedQuery) ||
        normalizeText(member.email).includes(normalizedQuery),
    );
  }, [members, query]);

  function setMeetingField(
    next: Partial<
      Pick<MeetingSettingsValues, "midweekDay" | "midweekTime" | "weekendDay" | "weekendTime">
    >,
  ) {
    setSettings((current) => ({ ...current, ...next }));
    setNotice(null);
  }

  function toggleCleaning(method: MeetingCleaningMethod) {
    setSettings((current) => {
      const active = current.cleaningMethods.includes(method);
      return {
        ...current,
        cleaningMethods: active
          ? current.cleaningMethods.filter((item) => item !== method)
          : sortCleaning([...current.cleaningMethods, method]),
      };
    });
    setNotice(null);
  }

  function toggleDesignation(personId: string, designation: MeetingDesignation) {
    setAssignments((current) => {
      const existing = current[personId] ?? [];
      const active = existing.includes(designation);
      return {
        ...current,
        [personId]: active
          ? existing.filter((item) => item !== designation)
          : sortDesignations([...existing, designation]),
      };
    });
    setNotice(null);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = SETTINGS_TABS.indexOf(activeTab);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % SETTINGS_TABS.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (currentIndex - 1 + SETTINGS_TABS.length) % SETTINGS_TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = SETTINGS_TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = SETTINGS_TABS[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab);
    document.getElementById(`meeting-settings-tab-${nextTab}`)?.focus();
  }

  function handleDiscard() {
    setSettings(cloneSettings(baseline.settings));
    setAssignments(cloneAssignments(baseline.assignments));
    setError(null);
    setNotice(null);
    vibrate("light");
  }

  async function handleSave() {
    if (saving) return;
    setError(null);
    setNotice(null);

    const payload = {
      organizationId,
      midweekDay: settings.midweekDay,
      midweekTime: settings.midweekTime,
      weekendDay: settings.weekendDay,
      weekendTime: settings.weekendTime,
      cleaningMethods: sortCleaning(settings.cleaningMethods),
      assignments: members.flatMap((member) => {
        const designations = sortDesignations(assignments[member.personId] ?? []);
        return designations.length > 0 ? [{ personId: member.personId, designations }] : [];
      }),
    };

    const parsed = meetingSettingsInputSchema.safeParse(payload);
    if (!parsed.success) {
      if (midweekTimeInvalid || weekendTimeInvalid) setActiveTab("meetings");
      else if (!cleaningValid) setActiveTab("cleaning");
      setError(texts.errors.invalid);
      vibrate("error");
      return;
    }

    setSaving(true);
    try {
      const result = await saveMeetingSettings(parsed.data, organizationSlug);
      if (!result.ok) {
        setError(texts.errors[result.reason]);
        vibrate("error");
        return;
      }

      const savedSettings: MeetingSettingsValues = {
        midweekDay: parsed.data.midweekDay,
        midweekTime: parsed.data.midweekTime,
        weekendDay: parsed.data.weekendDay,
        weekendTime: parsed.data.weekendTime,
        cleaningMethods: sortCleaning(parsed.data.cleaningMethods),
      };
      const savedAssignments: Record<string, MeetingDesignation[]> = {};
      for (const member of members) {
        savedAssignments[member.personId] = sortDesignations(assignments[member.personId] ?? []);
      }

      setSettings(savedSettings);
      setAssignments(cloneAssignments(savedAssignments));
      setBaseline({
        settings: cloneSettings(savedSettings),
        assignments: cloneAssignments(savedAssignments),
      });
      setUpdatedAtIso(result.updatedAt);
      setUpdatedAtLabel(formatSettingsUpdatedAt(result.updatedAt, locale));
      setNotice(texts.saved);
      vibrate("success");
    } catch {
      setError(texts.errors.error);
      vibrate("error");
    } finally {
      setSaving(false);
    }
  }

  const canSave = dirty && !saving;

  const tabs: {
    id: SettingsTab;
    label: string;
    icon: ReactNode;
  }[] = [
    {
      id: "meetings",
      label: texts.tabs.meetings,
      icon: <CalendarDays className="size-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: "cleaning",
      label: texts.tabs.cleaning,
      icon: <BrushCleaning className="size-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: "designations",
      label: texts.tabs.designations,
      icon: <UserCog className="size-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <div className="flex w-full flex-col gap-8">
      <section
        aria-labelledby="meeting-settings-title"
        className="relative overflow-hidden rounded-xl bg-surface-dark text-white"
      >
        <RouteCurve />
        <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-meeting-on-dark">
              <Settings className="size-3.5" aria-hidden="true" />
              {texts.eyebrow}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[0.62rem] text-white/75">
              <ShieldCheck className="size-3" aria-hidden="true" />
              {texts.badge}
            </span>
          </div>

          <div>
            <h1
              id="meeting-settings-title"
              className="max-w-xl text-[clamp(2rem,7vw,3rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-white"
            >
              {texts.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
              {texts.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.12em]",
                dirty
                  ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
                  : "border-meeting-on-dark/30 bg-meeting/20 text-meeting-on-dark",
              )}
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
              {dirty ? texts.unsavedBadge : texts.savedBadge}
            </span>
            <span className="text-xs text-white/60">
              {updatedAtLabel
                ? texts.updatedAt.replace("{date}", updatedAtLabel)
                : texts.neverSaved}
            </span>
          </div>
        </div>
      </section>

      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-20 -mx-4 border-b border-border/60 bg-background/95 px-4 py-2 backdrop-blur-xl supports-[backdrop-filter]:bg-background/85 md:-mx-8 md:top-[calc(4rem+env(safe-area-inset-top,0px))] md:px-8">
        <div
          role="tablist"
          aria-label={texts.tabsAriaLabel}
          onKeyDown={handleTabKeyDown}
          className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1 shadow-xs"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                id={`meeting-settings-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`meeting-settings-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  setActiveTab(tab.id);
                  vibrate("light");
                }}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-meeting-text sm:flex-row sm:gap-2 sm:text-sm",
                  isActive
                    ? "bg-meeting text-white shadow-xs"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id="meeting-settings-panel-meetings"
        aria-labelledby="meeting-settings-tab-meetings"
        hidden={activeTab !== "meetings"}
      >
        <section aria-labelledby="meeting-schedule-title">
          <SectionHeader
            id="meeting-schedule-title"
            icon={<CalendarDays className="size-5" aria-hidden="true" />}
            eyebrow={texts.scheduleEyebrow}
            title={texts.scheduleTitle}
            hint={texts.scheduleHint}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <MeetingDayCard
              idPrefix="meeting-midweek"
              icon={<CalendarDays className="size-4" aria-hidden="true" />}
              title={texts.midweekLabel}
              dayLabel={texts.dayLabel}
              timeLabel={texts.timeLabel}
              day={settings.midweekDay}
              time={settings.midweekTime}
              timeError={midweekTimeInvalid ? texts.timeInvalid : null}
              locale={locale}
              onDayChange={(day) => setMeetingField({ midweekDay: day })}
              onTimeChange={(time) => setMeetingField({ midweekTime: time })}
            />
            <MeetingDayCard
              idPrefix="meeting-weekend"
              icon={<Clock className="size-4" aria-hidden="true" />}
              title={texts.weekendLabel}
              dayLabel={texts.dayLabel}
              timeLabel={texts.timeLabel}
              day={settings.weekendDay}
              time={settings.weekendTime}
              timeError={weekendTimeInvalid ? texts.timeInvalid : null}
              locale={locale}
              onDayChange={(day) => setMeetingField({ weekendDay: day })}
              onTimeChange={(time) => setMeetingField({ weekendTime: time })}
            />
          </div>
        </section>
      </div>

      <div
        role="tabpanel"
        id="meeting-settings-panel-cleaning"
        aria-labelledby="meeting-settings-tab-cleaning"
        hidden={activeTab !== "cleaning"}
      >
        <section aria-labelledby="meeting-cleaning-title">
          <SectionHeader
            id="meeting-cleaning-title"
            icon={<BrushCleaning className="size-5" aria-hidden="true" />}
            eyebrow={texts.cleaningEyebrow}
            title={texts.cleaningTitle}
            hint={texts.cleaningHint}
          />
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-2.5">
              {MEETING_CLEANING_METHODS.map((method) => {
                const active = settings.cleaningMethods.includes(method);
                return (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCleaning(method)}
                    className={cn(
                      "flex min-h-14 w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors active:scale-[0.99] focus-visible:outline-meeting-text",
                      active
                        ? "border-meeting bg-meeting/5 dark:bg-meeting/15"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-md border transition-colors",
                        active
                          ? "border-meeting bg-meeting text-white"
                          : "border-input text-transparent",
                      )}
                    >
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">
                        {texts.cleaningMethods[method]}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        {texts.cleaningMethodDescriptions[method]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p
              role={cleaningValid ? undefined : "alert"}
              className={cn(
                "mt-3 text-xs font-medium",
                cleaningValid ? "text-muted-foreground" : "text-red-600 dark:text-red-400",
              )}
            >
              {cleaningValid
                ? texts.cleaningSelectedCount.replace(
                    "{count}",
                    String(settings.cleaningMethods.length),
                  )
                : texts.cleaningMinError}
            </p>
          </div>
        </section>
      </div>

      <div
        role="tabpanel"
        id="meeting-settings-panel-designations"
        aria-labelledby="meeting-settings-tab-designations"
        hidden={activeTab !== "designations"}
      >
        <section aria-labelledby="meeting-designations-title">
          <SectionHeader
            id="meeting-designations-title"
            icon={<UserCog className="size-5" aria-hidden="true" />}
            eyebrow={texts.designationsEyebrow}
            title={texts.designationsTitle}
            hint={texts.designationsHint}
          />

          {members.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-center">
              <span
                aria-hidden="true"
                className="grid size-12 place-items-center rounded-2xl bg-meeting/10 text-meeting-text"
              >
                <UsersRound className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-foreground">{texts.noMembersTitle}</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {texts.noMembersDescription}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="meeting-settings-search">{texts.searchLabel}</Label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="meeting-settings-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={texts.searchPlaceholder}
                      autoComplete="off"
                      className="h-11 pl-9 pr-11"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label={texts.clearSearch}
                        className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-meeting-text"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {texts.membersCount.replace("{count}", String(filteredMembers.length))}
                </p>
              </div>

              {filteredMembers.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-6 text-center text-sm text-muted-foreground">
                  {texts.noSearchResults}
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {filteredMembers.map((member) => {
                    const selected = assignments[member.personId] ?? [];
                    return (
                      <li key={member.personId}>
                        <article className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid size-10 shrink-0 place-items-center rounded-full bg-meeting/10 text-xs font-bold tracking-wide text-meeting-text"
                            >
                              {initialsOf(member.name)}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {member.name}
                              </p>
                              {member.email ? (
                                <p className="truncate text-xs text-muted-foreground">
                                  {member.email}
                                </p>
                              ) : null}
                            </div>
                            {selected.length > 0 ? (
                              <span
                                aria-hidden="true"
                                className="shrink-0 rounded-full bg-meeting/10 px-2.5 py-1 font-mono text-[0.65rem] font-semibold tabular-nums text-meeting-text"
                              >
                                {selected.length}
                              </span>
                            ) : null}
                          </div>
                          <fieldset
                            aria-label={texts.memberDesignationsAria.replace("{name}", member.name)}
                            className="m-0 mt-3 flex min-w-0 flex-wrap gap-2 border-0 p-0"
                          >
                            {MEETING_DESIGNATIONS.map((designation) => {
                              const active = selected.includes(designation);
                              return (
                                <button
                                  key={designation}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleDesignation(member.personId, designation)}
                                  className={cn(
                                    chipClass,
                                    active
                                      ? "border-meeting bg-meeting text-white"
                                      : "border-border text-foreground/80 hover:bg-muted/70",
                                  )}
                                >
                                  {active ? (
                                    <Check className="size-3.5" aria-hidden="true" />
                                  ) : null}
                                  {texts.designationsLabels[designation]}
                                </button>
                              );
                            })}
                          </fieldset>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </section>
      </div>

      <section
        aria-label={texts.save}
        className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
      >
        {error ? (
          <p role="alert" className="mb-3 text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
        {notice ? (
          <output
            aria-live="polite"
            className="mb-3 block text-sm font-medium text-emerald-600 dark:text-emerald-400"
          >
            {notice}
          </output>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                dirty ? "bg-amber-500" : "bg-emerald-500",
              )}
            />
            {dirty ? texts.unsavedChanges : texts.allSaved}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handleDiscard}
              disabled={!dirty || saving}
              className="min-h-11 rounded-full px-5"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {texts.discard}
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              aria-busy={saving}
              className="min-h-11 rounded-full bg-meeting px-5 text-white hover:bg-meeting/90 focus-visible:ring-meeting/40"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {saving ? texts.saving : texts.save}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
