import {
  getOrganizationResourceCountsAction,
  getSuperAdminOrganizationAction,
} from "@/features/superuser/applications/superuser.action";
import { MemberRowActions } from "@/features/superuser/ui/MemberRowActions";
import {
  OrganizationDeleteButton,
  OrganizationEditButton,
} from "@/features/superuser/ui/OrganizationAdminButtons";
import { SuperAdminBreadcrumb } from "@/features/superuser/ui/SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "@/features/superuser/ui/SuperAdminMobileNav";
import { SuperAdminPageHeader } from "@/features/superuser/ui/SuperAdminPageHeader";
import { organizationRoleLabel } from "@/features/superuser/utils/roleLabel";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { CreditCard, ExternalLink, ShieldCheck, UserCog, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ memberCursor?: string | string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, t] = await Promise.all([params, getServerDictionary()]);
  return { title: `${t.superuser.orgsPageTitle} · ${decodeURIComponent(slug)}` };
}

export default async function SuperAdminOrganizationDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { memberCursor: rawMemberCursor } = await searchParams;
  const memberCursor = Array.isArray(rawMemberCursor) ? rawMemberCursor[0] : rawMemberCursor;

  const [t, locale, org] = await Promise.all([
    getServerDictionary(),
    getServerLocale(),
    getSuperAdminOrganizationAction(slug, memberCursor),
  ]);

  if (!org) notFound();

  const resourceCounts = await getOrganizationResourceCountsAction(org.id);

  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";
  const stats = [
    { label: t.superuser.orgDetailsPeople, value: org.personCount, icon: UsersRound },
    { label: t.superuser.orgDetailsCards, value: org.cardCount, icon: CreditCard },
    { label: t.superuser.statsOwners, value: org.ownerCount, icon: ShieldCheck },
    { label: t.superuser.roleAdmin, value: org.adminCount, icon: UserCog },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-4 md:px-8 md:pt-6">
      <SuperAdminBreadcrumb
        className="mb-2"
        items={[
          { label: t.superuser.navOverview, href: "/super/admin" },
          { label: t.superuser.navOrganizations, href: "/super/admin/organizacoes" },
          { label: org.name },
        ]}
      />
      <SuperAdminPageHeader
        title={org.name}
        hint={t.superuser.orgDetailHint}
        action={
          <Link
            href={`/org/${org.slug}/home`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.98] sm:w-auto"
          >
            {t.superuser.openOrganization}
            <ExternalLink className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <SuperAdminMobileNav className="mt-4" />

      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
        <span className="font-mono text-foreground">/{org.slug}</span>
        <span aria-hidden="true">·</span>
        <span>
          {t.superuser.orgDetailsCreated.replace(
            "{date}",
            new Date(org.createdAt).toLocaleDateString(dateLocale),
          )}
        </span>
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-card px-4 py-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Icon className="size-3.5 text-brand" aria-hidden="true" />
                {stat.label}
              </dt>
              <dd className="mt-1.5 text-3xl font-semibold tabular-nums text-foreground">
                {stat.value}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <section
          aria-labelledby="org-members-title"
          className="rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div>
              <h2 id="org-members-title" className="text-base font-semibold text-foreground">
                {t.superuser.orgDetailMembersTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.superuser.orgDetailMembersHint}
              </p>
            </div>
            <span className="font-mono text-sm tabular-nums text-muted-foreground">
              {t.superuser.orgDetailMembersCount
                .replace("{filtered}", String(org.members.length))
                .replace("{total}", String(org.personCount))}
            </span>
          </div>

          {org.members.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              {t.superuser.orgDetailMembersEmpty}
            </p>
          ) : (
            <>
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {org.members.map((member) => {
                  const roleLabel = organizationRoleLabel(member.role, {
                    owner: t.superuser.roleOwner,
                    admin: t.superuser.roleAdmin,
                    member: t.superuser.roleMember,
                  });
                  const isOwner = member.role === "owner";
                  const isAdmin = member.role === "admin";
                  return (
                    <li
                      key={member.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-subtle-light text-sm font-semibold text-foreground uppercase dark:bg-surface-subtle-dark"
                        >
                          {(
                            member.name.trim().charAt(0) ||
                            member.email?.charAt(0) ||
                            "?"
                          ).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {member.name}
                            </p>
                            {roleLabel ? (
                              <span
                                className={cn(
                                  "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                  isOwner
                                    ? "border border-brand/50 bg-brand/10 text-foreground"
                                    : isAdmin
                                      ? "bg-surface-subtle-light text-foreground dark:bg-surface-subtle-dark"
                                      : "border border-border text-muted-foreground",
                                )}
                              >
                                {roleLabel}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {member.email ?? t.superuser.userNoPerson}
                          </p>
                        </div>
                      </div>

                      <MemberRowActions
                        organizationId={org.id}
                        person={{ id: member.id, name: member.name, role: member.role }}
                        ownerCount={org.ownerCount}
                      />
                    </li>
                  );
                })}
              </ul>

              {org.memberHasMore && org.memberNextCursor ? (
                <form
                  method="get"
                  action={`/super/admin/organizacoes/${slug}`}
                  className="mt-4 flex items-center gap-2"
                >
                  <input type="hidden" name="memberCursor" value={org.memberNextCursor} />
                  <button
                    type="submit"
                    className="min-h-11 shrink-0 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
                  >
                    {t.superuser.loadMore}
                  </button>
                </form>
              ) : null}
            </>
          )}
        </section>

        <section
          aria-labelledby="org-settings-title"
          className="flex h-fit flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div>
            <h2 id="org-settings-title" className="text-base font-semibold text-foreground">
              {t.superuser.orgDetailSettingsTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t.superuser.orgDetailSettingsHint}
            </p>
          </div>

          <dl className="flex flex-col gap-2 rounded-xl bg-surface-subtle-light px-4 py-3 text-sm dark:bg-surface-subtle-dark">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t.superuser.orgNameLabel}</dt>
              <dd className="min-w-0 truncate font-medium text-foreground">{org.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t.superuser.orgSlugLabel}</dt>
              <dd className="truncate font-mono text-xs text-foreground">/{org.slug}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2">
            <OrganizationEditButton org={org} className="w-full justify-center" />
            <Link
              href={`/org/${org.slug}/home`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
            >
              {t.superuser.enterOrg}
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
            <OrganizationDeleteButton
              organizationId={org.id}
              organizationName={org.name}
              redirectTo="/super/admin/organizacoes"
              variant="destructive"
              className="w-full justify-center"
              resourceCounts={resourceCounts}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
