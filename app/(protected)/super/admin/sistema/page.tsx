import LogoutButton from "@/components/LogoutButton";
import { getSuperAdminOverviewAction } from "@/features/superuser/applications/superuser.action";
import { SuperAdminBreadcrumb } from "@/features/superuser/ui/SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "@/features/superuser/ui/SuperAdminMobileNav";
import { SuperAdminPageHeader } from "@/features/superuser/ui/SuperAdminPageHeader";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/server/users";
import {
  Building2,
  ChevronRight,
  Globe2,
  Languages,
  ShieldCheck,
  Ticket,
  UserRound,
  UsersRound,
  WifiOff,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.superuser.systemPageTitle };
}

export default async function SuperAdminSystemPage() {
  const [data, t, locale, overview] = await Promise.all([
    getCurrentUser(),
    getServerDictionary(),
    getServerLocale(),
    getSuperAdminOverviewAction(),
  ]);

  if (!data) redirect("/login");

  const languageLabel =
    locale === "pt" ? t.superuser.systemLanguageValuePt : t.superuser.systemLanguageValueEs;

  const shortcuts = [
    {
      href: "/super/admin/organizacoes",
      label: t.superuser.navOrganizations,
      value: overview.counts.organizations,
      icon: Building2,
    },
    {
      href: "/super/admin/usuarios",
      label: t.superuser.navUsers,
      value: overview.counts.users,
      icon: UsersRound,
    },
    {
      href: "/super/admin/tokens",
      label: t.superuser.navTokens,
      value: overview.tokenCounts.active,
      icon: Ticket,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <SuperAdminBreadcrumb
        className="mb-2"
        items={[
          { label: t.superuser.navOverview, href: "/super/admin" },
          { label: t.superuser.navSystem },
        ]}
      />
      <SuperAdminPageHeader title={t.superuser.systemPageTitle} hint={t.superuser.systemPageHint} />

      <SuperAdminMobileNav className="mt-4" />

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-subtle-light text-brand dark:bg-surface-subtle-dark">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                {t.superuser.systemAccountTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.superuser.systemAccountHint}</p>
            </div>
          </div>

          <dl className="grid gap-2 rounded-xl bg-surface-subtle-light px-4 py-3 text-sm dark:bg-surface-subtle-dark">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{t.superuser.systemAccountTitle}</dt>
              <dd className="break-all font-mono text-xs text-foreground">{data.user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t.superuser.sessionTitle}</dt>
              <dd className="min-w-0 truncate text-xs text-foreground">
                {new Date(data.session.session.expiresAt).toLocaleString(
                  locale === "pt" ? "pt-BR" : "es-419",
                )}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{t.superuser.sessionHint}</p>
            <LogoutButton className="min-h-11 w-full rounded-full sm:w-auto sm:px-6" />
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-subtle-light text-brand dark:bg-surface-subtle-dark">
              <Globe2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {t.superuser.systemAboutTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.superuser.systemAboutHint}</p>
            </div>
          </div>

          <dl className="flex flex-col divide-y divide-border rounded-xl border border-border">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Languages className="size-4" aria-hidden="true" />
                {t.superuser.systemLanguageLabel}
              </dt>
              <dd className="text-sm font-medium text-foreground">{languageLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <WifiOff className="size-4" aria-hidden="true" />
                {t.superuser.systemOfflineLabel}
              </dt>
              <dd className="text-right text-sm font-medium text-foreground">
                {t.superuser.systemOfflineValue}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <UserRound className="size-4" aria-hidden="true" />
                {t.superuser.superUserBadge}
              </dt>
              <dd className="truncate text-sm font-medium text-foreground">{data.user.name}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-foreground">
            {t.superuser.systemShortcutsTitle}
          </h2>
          <ul className="mt-4 flex flex-col gap-1.5">
            {shortcuts.map((shortcut) => {
              const Icon = shortcut.icon;
              return (
                <li key={shortcut.href}>
                  <Link
                    href={shortcut.href}
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-transparent px-4 py-2.5 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99]"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-foreground">
                      <span className="grid size-9 place-items-center rounded-xl bg-surface-subtle-light text-brand shrink-0 dark:bg-surface-subtle-dark">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      {shortcut.label}
                    </span>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <span className="font-mono tabular-nums font-medium text-foreground">
                        {shortcut.value}
                      </span>
                      <ChevronRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-foreground">
            {t.superuser.systemPrivacyTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t.superuser.systemPrivacyHint}
          </p>
        </section>
      </div>
    </div>
  );
}
