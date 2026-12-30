import { getSuperAdminOverviewAction } from "@/features/superuser/applications/superuser.action";
import { buildMonthlyOrganizationSeries } from "@/features/superuser/domain/dashboard-metrics";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import {
  ArrowUpRight,
  Building2,
  ChevronRight,
  ShieldCheck,
  Ticket,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { OrganizationCreateButton } from "./OrganizationAdminButtons";
import { OverviewGrowthChart } from "./OverviewGrowthChart";
import { RouteCurve } from "./RouteCurve";
import { SuperAdminBreadcrumb } from "./SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "./SuperAdminMobileNav";
import { TokenStatusBadge } from "./TokenStatusBadge";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default async function SuperUserPanel({ email }: { email: string }) {
  const [t, locale, overview] = await Promise.all([
    getServerDictionary(),
    getServerLocale(),
    getSuperAdminOverviewAction(),
  ]);

  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";
  const numberLocale = dateLocale;
  const monthFormatter = new Intl.DateTimeFormat(dateLocale, { month: "short", timeZone: "UTC" });

  const series = buildMonthlyOrganizationSeries(
    overview.organizations.map((org) => org.createdAt),
    new Date(),
    6,
  ).map((point) => ({
    ...point,
    label: capitalize(
      monthFormatter.format(new Date(Date.UTC(point.year, point.month - 1, 1))).replace(".", ""),
    ),
  }));

  const stats = [
    {
      label: t.superuser.statsOrganizations,
      value: overview.counts.organizations,
      href: "/super/admin/organizacoes",
      icon: Building2,
    },
    {
      label: t.superuser.statsUsersWithoutOrg,
      value: overview.counts.usersWithoutOrg,
      href: "/super/admin/usuarios?filtro=sem",
      icon: UsersRound,
    },
    {
      label: t.superuser.statsActiveTokens,
      value: overview.tokenCounts.active,
      href: "/super/admin/tokens",
      icon: Ticket,
    },
  ];

  const recentOrganizations = [...overview.organizations].reverse().slice(0, 3);
  const recentTokens = overview.tokens.slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <SuperAdminBreadcrumb items={[{ label: t.superuser.navOverview }]} className="mb-2" />

      <section
        aria-labelledby="super-panel-title"
        className="relative overflow-hidden rounded-xl bg-surface-dark text-white"
      >
        <RouteCurve className="absolute -bottom-[60px] left-0 right-0 h-[320px] pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-7 p-6 sm:p-8 md:p-10">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-brand">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {t.superuser.eyebrow}
            </p>
            <h1
              id="super-panel-title"
              className="mt-3 max-w-2xl text-[clamp(2.25rem,7vw,3.75rem)] font-semibold leading-[0.98] tracking-tight text-white"
            >
              {t.superuser.panelTitle}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
              {t.superuser.subtitle}
            </p>
            <p className="mt-4 truncate font-mono text-xs text-white/90">
              {t.superuser.signedInAs.replace("{email}", email)}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.99]"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-medium text-white/75">
                      <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                      {stat.label}
                    </span>
                    <span className="mt-1.5 block text-4xl font-semibold leading-none tabular-nums text-white">
                      {stat.value.toLocaleString(numberLocale)}
                    </span>
                  </span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition-colors group-hover:bg-white/10 group-hover:text-white">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <SuperAdminMobileNav className="mt-4" />

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OverviewGrowthChart
            title={t.superuser.overviewGrowthTitle}
            hint={t.superuser.overviewGrowthHint}
            emptyText={t.superuser.overviewGrowthEmpty}
            ariaLabel={t.superuser.overviewChartAria}
            points={series}
          />
        </div>

        <section
          aria-labelledby="overview-pending-title"
          className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="overview-pending-title" className="text-base font-semibold text-foreground">
                {t.superuser.overviewPendingTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.superuser.overviewPendingHint}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-surface-subtle-light px-2.5 py-1 font-mono text-sm font-semibold tabular-nums text-foreground dark:bg-surface-subtle-dark">
              {overview.counts.usersWithoutOrg.toLocaleString(numberLocale)}
            </span>
          </div>

          {overview.usersWithoutOrg.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              {t.superuser.overviewPendingEmpty}
            </p>
          ) : (
            <ul className="mt-4 flex flex-1 flex-col divide-y divide-border">
              {overview.usersWithoutOrg.map((user) => (
                <li key={user.id} className="flex min-w-0 items-center gap-3 py-2.5">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-subtle-light text-xs font-semibold text-foreground uppercase dark:bg-surface-subtle-dark"
                  >
                    {(user.name.trim().charAt(0) || user.email.charAt(0) || "?").toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/super/admin/usuarios?filtro=sem"
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t.superuser.overviewManageUsers}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="overview-orgs-title"
          className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="overview-orgs-title" className="text-base font-semibold text-foreground">
                {t.superuser.overviewRecentTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.superuser.overviewRecentHint}
              </p>
            </div>
            <Link
              href="/super/admin/organizacoes"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.overviewSeeAll}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {recentOrganizations.length === 0 ? (
            <div className="mt-5 flex flex-1 flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <Building2 className="size-6 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">{t.superuser.emptyOrganizations}</p>
              <OrganizationCreateButton variant="outline" />
            </div>
          ) : (
            <ul className="mt-3 flex flex-1 flex-col divide-y divide-border">
              {recentOrganizations.map((org) => {
                const ownerLabel =
                  org.ownerCount === 0
                    ? t.superuser.noOwners
                    : org.ownerCount === 1
                      ? t.superuser.ownersCountOne.replace("{count}", "1")
                      : t.superuser.ownersCountMany.replace("{count}", String(org.ownerCount));
                return (
                  <li key={org.id}>
                    <Link
                      href={`/super/admin/organizacoes/${org.slug}`}
                      className="group flex min-h-11 items-center justify-between gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{org.name}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                          <span className="font-mono">/{org.slug}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {org.personCount === 1
                              ? t.superuser.personCountOne.replace("{count}", "1")
                              : t.superuser.personCountMany.replace(
                                  "{count}",
                                  String(org.personCount),
                                )}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{ownerLabel}</span>
                        </p>
                      </div>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="overview-tokens-title"
          className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="overview-tokens-title" className="text-base font-semibold text-foreground">
                {t.superuser.overviewTokensTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.superuser.overviewTokensHint}
              </p>
            </div>
            <Link
              href="/super/admin/tokens"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.overviewManageTokens}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
            <div className="bg-card px-3 py-2.5">
              <dt className="text-xs text-muted-foreground">{t.superuser.statsActiveTokens}</dt>
              <dd className="mt-0.5 text-xl font-semibold tabular-nums text-foreground">
                {overview.tokenCounts.active}
              </dd>
            </div>
            <div className="bg-card px-3 py-2.5">
              <dt className="text-xs text-muted-foreground">{t.superuser.statsTokensUsed}</dt>
              <dd className="mt-0.5 text-xl font-semibold tabular-nums text-foreground">
                {overview.tokenCounts.used}
              </dd>
            </div>
            <div className="bg-card px-3 py-2.5">
              <dt className="text-xs text-muted-foreground">{t.superuser.statsTokensInvalid}</dt>
              <dd className="mt-0.5 text-xl font-semibold tabular-nums text-foreground">
                {overview.tokenCounts.invalid}
              </dd>
            </div>
          </dl>

          {recentTokens.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              {t.superuser.overviewTokensEmpty}
            </p>
          ) : (
            <ul className="mt-3 flex flex-1 flex-col divide-y divide-border">
              {recentTokens.map((token) => (
                <li
                  key={token.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <code className="font-mono text-sm font-semibold tracking-[0.14em] text-foreground">
                      {token.token}
                    </code>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t.superuser.ownerTokens.createdOn.replace(
                        "{date}",
                        new Date(token.createdAt).toLocaleDateString(dateLocale),
                      )}
                      {token.usedBy
                        ? ` · ${t.superuser.ownerTokens.usedBy.replace(
                            "{name}",
                            token.usedBy.name ?? token.usedBy.email ?? "—",
                          )}`
                        : ""}
                    </p>
                  </div>
                  <TokenStatusBadge
                    status={token.status}
                    labels={{
                      active: t.superuser.tokenStatusActive,
                      used: t.superuser.tokenStatusUsed,
                      invalid: t.superuser.tokenStatusInvalid,
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
