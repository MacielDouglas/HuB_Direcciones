import { BackLink } from "@/components/ui/BackLink";
import { getMeetingSettingsSnapshot } from "@/features/meetings/application/meeting-settings.service";
import type { MeetingSettingsSnapshot } from "@/features/meetings/types/meeting-settings";
import { MeetingSettingsScreen } from "@/features/meetings/ui/MeetingSettingsScreen";
import { formatSettingsUpdatedAt } from "@/features/meetings/utils/meeting-format";
import { canAccess } from "@/lib/autorize";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { getOrganizationBySlug } from "@/server/organization/organization.queries";
import { getCurrentUser } from "@/server/users";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.meetingSettings.title };
}

interface Props {
  params: Promise<{ organizationSlug: string }>;
}

export default async function MeetingSettingsPage({ params }: Props) {
  const { organizationSlug } = await params;
  const [session, locale] = await Promise.all([getCurrentUser(), getServerLocale()]);
  if (!session) redirect("/login");

  // Apenas owner, admin e super user configuram o Meeting.
  const role = session.isSuperUser ? "superuser" : (session.memberRole?.role ?? null);
  if (!role || !canAccess(role, "admin")) {
    redirect(`/org/${organizationSlug}/reuniones`);
  }

  const organization = await getOrganizationBySlug(organizationSlug);
  if (!organization) notFound();

  let snapshot: MeetingSettingsSnapshot | null = null;
  try {
    snapshot = await getMeetingSettingsSnapshot(organization.id);
  } catch {
    snapshot = null;
  }
  if (!snapshot) redirect(`/org/${organizationSlug}/reuniones`);

  const updatedAtLabel = snapshot.updatedAt
    ? formatSettingsUpdatedAt(snapshot.updatedAt, locale)
    : null;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <BackLink href={`/org/${organization.slug}/reuniones`} className="mb-3" />
      <MeetingSettingsScreen
        organizationId={organization.id}
        organizationSlug={organization.slug}
        snapshot={snapshot}
        initialUpdatedAtLabel={updatedAtLabel}
      />
    </main>
  );
}
