import {
  getMinimalOrganizationsAction,
  getSuperAdminUsersAction,
} from "@/features/superuser/applications/superuser.action";
import { SuperAdminBreadcrumb } from "@/features/superuser/ui/SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "@/features/superuser/ui/SuperAdminMobileNav";
import { SuperAdminPageHeader } from "@/features/superuser/ui/SuperAdminPageHeader";
import { UserPendingActions } from "@/features/superuser/ui/UserPendingActions";
import { organizationRoleLabel } from "@/features/superuser/utils/roleLabel";
import { getServerDictionary } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { Building2, Search, ShieldCheck, UserRoundX, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.superuser.usersPageTitle };
}

type FilterValue = "all" | "com" | "sem" | "owners" | "super";
const FILTER_VALUES: FilterValue[] = ["all", "com", "sem", "owners", "super"];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\p{M}]/gu, "")
    .toLowerCase()
    .trim();
}

interface Props {
  searchParams: Promise<{
    q?: string | string[];
    filtro?: string | string[];
    cursor?: string | string[];
  }>;
}

export default async function SuperAdminUsersPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim().slice(0, 80);
  const rawFilter = Array.isArray(params.filtro) ? params.filtro[0] : params.filtro;
  const filter: FilterValue = FILTER_VALUES.includes(rawFilter as FilterValue)
    ? (rawFilter as FilterValue)
    : "all";
  const rawCursor = Array.isArray(params.cursor) ? params.cursor[0] : params.cursor;

  const [t, usersResult, minimalOrganizations] = await Promise.all([
    getServerDictionary(),
    getSuperAdminUsersAction({ cursor: rawCursor }),
    getMinimalOrganizationsAction(),
  ]);

  const users = usersResult.items;
  const nextCursor = usersResult.nextCursor;

  const counts: Record<FilterValue, number> = {
    all: users.length,
    com: users.filter((user) => Boolean(user.organization)).length,
    sem: users.filter((user) => !user.isSuperUser && !user.organization).length,
    owners: users.filter((user) => user.role === "owner").length,
    super: users.filter((user) => user.isSuperUser).length,
  };

  const term = normalize(query);
  const filtered = users.filter((user) => {
    if (filter === "com" && !user.organization) return false;
    if (filter === "sem" && (user.isSuperUser || user.organization)) return false;
    if (filter === "owners" && user.role !== "owner") return false;
    if (filter === "super" && !user.isSuperUser) return false;
    if (!term) return true;
    return normalize(user.name ?? "").includes(term) || normalize(user.email ?? "").includes(term);
  });

  const filterOptions: { value: FilterValue; label: string }[] = [
    { value: "all", label: t.superuser.filterAll },
    { value: "com", label: t.superuser.filterWithOrg },
    { value: "sem", label: t.superuser.filterWithoutOrg },
    { value: "owners", label: t.superuser.filterOwners },
    { value: "super", label: t.superuser.filterSuperUser },
  ];

  function filterHref(value: FilterValue): string {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (value !== "all") search.set("filtro", value);
    const qs = search.toString();
    return qs ? `/super/admin/usuarios?${qs}` : "/super/admin/usuarios";
  }

  const hasActiveFilter = filter !== "all" || query.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <SuperAdminBreadcrumb
        className="mb-2"
        items={[
          { label: t.superuser.navOverview, href: "/super/admin" },
          { label: t.superuser.navUsers },
        ]}
      />
      <SuperAdminPageHeader title={t.superuser.usersPageTitle} hint={t.superuser.usersPageHint} />

      <SuperAdminMobileNav className="mt-4" />

      <div className="mt-6 flex flex-col gap-3">
        <form
          method="get"
          action="/super/admin/usuarios"
          className="flex min-w-0 items-center gap-2"
        >
          {filter !== "all" ? <input type="hidden" name="filtro" value={filter} /> : null}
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
              placeholder={t.superuser.searchUsersPlaceholder}
              aria-label={t.superuser.searchUsersAria}
              className="h-11 w-full rounded-full border border-input bg-card pl-11 pr-4 text-base outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/30 md:text-sm"
            />
            {query.length > 0 ? (
              <Link
                href={
                  filter !== "all"
                    ? `/super/admin/usuarios?filtro=${filter}`
                    : "/super/admin/usuarios"
                }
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

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {filterOptions
            .filter((item) => item.value === "all" || item.value === "com" || item.value === "sem")
            .map((item) => {
              const active = filter === item.value;
              return (
                <Link
                  key={item.value}
                  href={filterHref(item.value)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "font-mono text-xs tabular-nums",
                      active ? "text-background/70" : "text-muted-foreground",
                    )}
                  >
                    {counts[item.value]}
                  </span>
                </Link>
              );
            })}
        </div>
        {filter === "all" && query.length === 0 && (
          <p className="text-[0.75rem] text-muted-foreground">
            {t.superuser.usersFiltersMore}{" "}
            <Link
              href={filterHref("owners")}
              className="font-medium text-foreground underline underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.filterOwners}
            </Link>
            {", "}
            <Link
              href={filterHref("super")}
              className="font-medium text-foreground underline underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.filterSuperUser}
            </Link>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <p aria-live="polite">
            {t.superuser.usersCount
              .replace("{filtered}", String(filtered.length))
              .replace("{total}", String(users.length))}
          </p>
          {hasActiveFilter ? (
            <Link
              href="/super/admin/usuarios"
              className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.usersClearFilters}
            </Link>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center text-sm text-muted-foreground">
          {users.length === 0 ? t.superuser.noUsersFound : t.superuser.noUsersWithFilters}
        </div>
      ) : (
        <>
          <ul className="mt-4 flex flex-col gap-3">
            {filtered.map((user) => {
              const role = organizationRoleLabel(user.role, {
                owner: t.superuser.roleOwner,
                admin: t.superuser.roleAdmin,
                member: t.superuser.roleMember,
              });
              const isPending = !user.organization && !user.isSuperUser;

              return (
                <li key={user.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-subtle-light text-sm font-semibold text-foreground uppercase dark:bg-surface-subtle-dark"
                      >
                        {(
                          user.name?.trim().charAt(0) ||
                          user.email?.charAt(0) ||
                          "U"
                        ).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {user.name || "—"}
                          </p>
                          {user.isSuperUser ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-brand bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                              <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
                              {t.superuser.superUserBadge}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {user.organization ? (
                            <>
                              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-surface-subtle-light px-2.5 py-1 text-xs font-medium text-foreground dark:bg-surface-subtle-dark">
                                <Building2
                                  className="size-3.5 shrink-0 text-brand"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{user.organization.name}</span>
                              </span>
                              {role ? (
                                <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                                  {role}
                                </span>
                              ) : null}
                            </>
                          ) : isPending ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                              <UserRoundX className="size-3.5" aria-hidden="true" />
                              {t.superuser.userPendingOrgBadge}
                              <span className="ml-0.5 text-[0.75rem]">
                                {t.superuser.userPendingOrgHint}
                              </span>
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {user.organization ? (
                      <Link
                        href={`/super/admin/organizacoes/${user.organization.slug}`}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
                      >
                        {t.superuser.viewOrg}
                      </Link>
                    ) : null}
                  </div>

                  {isPending ? (
                    <div className="mt-4 border-t border-border pt-4">
                      <p className="mb-2 text-xs font-medium text-muted-foreground">
                        {t.superuser.userSendTitle}
                      </p>
                      <UserPendingActions
                        userId={user.id}
                        userName={user.name?.trim() || user.email || "—"}
                        organizations={minimalOrganizations}
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {usersResult.hasMore && nextCursor ? (
            <form
              method="get"
              action="/super/admin/usuarios"
              className="mt-6 flex items-center gap-2"
            >
              {query ? <input type="hidden" name="q" value={query} /> : null}
              {filter !== "all" ? <input type="hidden" name="filtro" value={filter} /> : null}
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
