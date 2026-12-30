import { getSuperAdminOrganizationsAction } from "@/features/superuser/applications/superuser.action";
import {
  OrganizationCreateButton,
  OrganizationEditButton,
} from "@/features/superuser/ui/OrganizationAdminButtons";
import { SuperAdminBreadcrumb } from "@/features/superuser/ui/SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "@/features/superuser/ui/SuperAdminMobileNav";
import { SuperAdminPageHeader } from "@/features/superuser/ui/SuperAdminPageHeader";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { Building2, CreditCard, ExternalLink, Search, UsersRound, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.superuser.orgsPageTitle };
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\p{M}]/gu, "")
    .toLowerCase()
    .trim();
}

interface Props {
  searchParams: Promise<{ q?: string | string[]; cursor?: string | string[] }>;
}

export default async function SuperAdminOrganizationsPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim().slice(0, 80);
  const rawCursor = Array.isArray(params.cursor) ? params.cursor[0] : params.cursor;

  const [t, locale, result] = await Promise.all([
    getServerDictionary(),
    getServerLocale(),
    getSuperAdminOrganizationsAction({ cursor: rawCursor, q: query }),
  ]);

  const organizations = result.items;
  const nextCursor = result.nextCursor;

  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <SuperAdminBreadcrumb
        className="mb-2"
        items={[
          { label: t.superuser.navOverview, href: "/super/admin" },
          { label: t.superuser.navOrganizations },
        ]}
      />
      <SuperAdminPageHeader
        title={t.superuser.orgsPageTitle}
        hint={t.superuser.orgsPageHint}
        action={<OrganizationCreateButton />}
      />

      <SuperAdminMobileNav className="mt-4" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          method="get"
          action="/super/admin/organizacoes"
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              defaultValue={query}
              maxLength={80}
              placeholder={t.superuser.searchOrganizationsPlaceholder}
              aria-label={t.superuser.searchOrganizationsAria}
              className="h-11 w-full rounded-full border border-input bg-card pl-11 pr-4 text-base outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/30 md:text-sm"
            />
            {query.length > 0 ? (
              <Link
                href="/super/admin/organizacoes"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                aria-label={t.superuser.clearSearch}
              >
                <span className="sr-only">{t.superuser.clearSearch}</span>
                <X className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <button
            type="submit"
            className="min-h-11 shrink-0 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            {t.common.search}
          </button>
        </form>

        <p className="text-sm text-muted-foreground sm:shrink-0" aria-live="polite">
          {t.superuser.orgsCount
            .replace("{filtered}", String(organizations.length))
            .replace("{total}", String(organizations.length))}
        </p>
      </div>

      {query ? (
        <Link
          href="/super/admin/organizacoes"
          className="mt-3 inline-flex min-h-11 items-center rounded-full px-1 text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t.superuser.orgsClearSearch}
        </Link>
      ) : null}

      {organizations.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-subtle-light text-muted-foreground dark:bg-surface-subtle-dark">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          {query ? (
            <>
              <p className="text-sm text-muted-foreground">{t.superuser.orgsSearchEmpty}</p>
              <Link
                href="/super/admin/organizacoes"
                className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t.superuser.orgsClearSearch}
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{t.superuser.emptyOrganizations}</p>
              <OrganizationCreateButton variant="outline" />
            </>
          )}
        </div>
      ) : (
        <>
          <ul className="mt-6 flex flex-col gap-3">
            {organizations.map((org) => {
              return (
                <li
                  key={org.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h2 className="min-w-0 truncate text-base font-semibold text-foreground">
                        <Link
                          href={`/super/admin/organizacoes/${org.slug}`}
                          className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {org.name}
                        </Link>
                      </h2>
                      <span className="font-mono text-xs text-muted-foreground">/{org.slug}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <UsersRound className="size-3.5" aria-hidden="true" />
                        {org.personCount === 1
                          ? t.superuser.personCountOne.replace("{count}", "1")
                          : t.superuser.personCountMany.replace("{count}", String(org.personCount))}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3.5" aria-hidden="true" />
                        {t.superuser.orgDetailsCards}: {org.cardCount}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5">
                        {org.ownerCount === 0
                          ? t.superuser.noOwners
                          : org.ownerCount === 1
                            ? t.superuser.ownersCountOne.replace("{count}", "1")
                            : t.superuser.ownersCountMany.replace(
                                "{count}",
                                String(org.ownerCount),
                              )}
                      </span>
                      <span>{new Date(org.createdAt).toLocaleDateString(dateLocale)}</span>
                    </div>

                    {org.owners.length > 0 ? (
                      <p className="mt-1.5 truncate text-xs text-muted-foreground">
                        {org.owners
                          .map((owner) => owner.name || owner.email)
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/super/admin/organizacoes/${org.slug}`}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
                    >
                      {t.superuser.viewOrganization}
                    </Link>
                    <OrganizationEditButton org={org} />
                    <Link
                      href={`/org/${org.slug}/home`}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
                    >
                      {t.superuser.enterOrg}
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>

          {result.hasMore && nextCursor ? (
            <form
              method="get"
              action="/super/admin/organizacoes"
              className="mt-6 flex items-center gap-2"
            >
              {query ? <input type="hidden" name="q" value={query} /> : null}
              <input type="hidden" name="cursor" value={nextCursor} />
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
    </div>
  );
}
