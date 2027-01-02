import {
  getCurrentWeekProgram,
  getStoredMeetingWeek,
  listMeetingWeeks,
} from "@/features/meetings/application/meeting.service";
import { MeetingRetryButton } from "@/features/meetings/ui/MeetingRetryButton";
import { MeetingWeekView } from "@/features/meetings/ui/MeetingWeekView";
import { meetingSettingsPath } from "@/features/meetings/utils/meeting-routes";
import { OfflineSyncButton } from "@/features/pwa/ui/OfflineSyncButton";
import { canAccess } from "@/lib/autorize";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { getOrganizationBySlug } from "@/server/organization/organization.queries";
import { getCurrentUser } from "@/server/users";
import { CalendarX, Settings, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.meetings.title };
}

interface Props {
  params: Promise<{ organizationSlug: string }>;
  searchParams: Promise<{ week?: string | string[] }>;
}

export default async function ReunioesPage({ params, searchParams }: Props) {
  const { organizationSlug } = await params;
  const { week: requestedWeek } = await searchParams;
  const [session, t, locale] = await Promise.all([
    getCurrentUser(),
    getServerDictionary(),
    getServerLocale(),
  ]);
  if (!session) redirect("/login");

  const organization = await getOrganizationBySlug(organizationSlug);
  if (!organization) notFound();

  const role = session.isSuperUser ? "superuser" : (session.memberRole?.role ?? null);
  const canConfigure = Boolean(role && canAccess(role, "admin"));

  const state = await getCurrentWeekProgram(organization.id);
  const weeks =
    state.connected && !("error" in state) ? await listMeetingWeeks(organization.id) : [];
  // Deep-link ?week=AAAA-MM-DD: abre direto a semana salva (ignora inválida).
  const requestedStart = Array.isArray(requestedWeek) ? requestedWeek[0] : requestedWeek;
  const initialWeek =
    state.connected &&
    !("error" in state) &&
    typeof requestedStart === "string" &&
    requestedStart !== state.week.weekStart &&
    weeks.some((item) => item.weekStart === requestedStart)
      ? ((await getStoredMeetingWeek(organization.id, requestedStart)) ?? null)
      : null;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:py-10">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t.meetings.title}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{t.meetings.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canConfigure ? (
            <Link
              href={meetingSettingsPath(organization.slug)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-meeting/30 bg-card px-4 text-sm font-semibold text-meeting-text transition-colors hover:bg-meeting/5 active:scale-[0.98] focus-visible:outline-meeting-text"
            >
              <Settings className="size-4" aria-hidden="true" />
              {t.meetingSettings.open}
            </Link>
          ) : null}
          <OfflineSyncButton />
        </div>
      </header>

      {!state.connected ? (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-meeting/10 text-meeting-text"
            >
              <CalendarX className="size-5" aria-hidden="true" />
            </span>
            <h2 className="min-w-0 flex-1 text-base font-semibold tracking-tight text-foreground">
              {t.meetings.notConnectedTitle}
            </h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t.meetings.notConnectedDescription}</p>
        </div>
      ) : "error" in state ? (
        <div role="alert" className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-meeting/10 text-meeting-text"
            >
              <TriangleAlert className="size-5" aria-hidden="true" />
            </span>
            <h2 className="min-w-0 flex-1 text-base font-semibold tracking-tight text-foreground">
              {t.meetings.loadErrorTitle}
            </h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t.meetings.loadErrorDescription}</p>
          <div className="mt-4">
            <MeetingRetryButton />
          </div>
        </div>
      ) : (
        <MeetingWeekView
          week={state.week}
          weeks={weeks}
          initialWeek={initialWeek}
          organizationId={organization.id}
          texts={t.meetings}
          locale={locale}
        />
      )}
    </main>
  );
}
