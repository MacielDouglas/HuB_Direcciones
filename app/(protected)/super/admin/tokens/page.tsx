import { getOwnerOnboardingTokensAction } from "@/features/invitations/applications/inviteToken.action";
import type { TokenStatus } from "@/features/superuser/domain/token-status";
import { CreateOwnerTokenButton, TokenRowActions } from "@/features/superuser/ui/OwnerTokenActions";
import { SuperAdminBreadcrumb } from "@/features/superuser/ui/SuperAdminBreadcrumb";
import { SuperAdminMobileNav } from "@/features/superuser/ui/SuperAdminMobileNav";
import { SuperAdminPageHeader } from "@/features/superuser/ui/SuperAdminPageHeader";
import { TokenStatusBadge } from "@/features/superuser/ui/TokenStatusBadge";
import { toOwnerOnboardingToken } from "@/features/superuser/utils/ownerToken";
import { getServerDictionary, getServerLocale } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { Search, Ticket, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return { title: t.superuser.tokensPageTitle };
}

type StatusFilter = "all" | TokenStatus;
const STATUS_FILTERS: StatusFilter[] = ["all", "active", "used", "invalid"];

interface Props {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    cursor?: string | string[];
  }>;
}

export default async function SuperAdminTokensPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim().slice(0, 40).toUpperCase();
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const statusFilter: StatusFilter = STATUS_FILTERS.includes(rawStatus as StatusFilter)
    ? (rawStatus as StatusFilter)
    : "all";
  const rawCursor = Array.isArray(params.cursor) ? params.cursor[0] : params.cursor;

  const [t, locale, tokensResult] = await Promise.all([
    getServerDictionary(),
    getServerLocale(),
    getOwnerOnboardingTokensAction({ cursor: rawCursor }),
  ]);

  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";
  const now = new Date();
  const tokens = tokensResult.items.map((token) => toOwnerOnboardingToken(token, now));

  const counts: Record<StatusFilter, number> = {
    all: tokens.length,
    active: tokens.filter((token) => token.status === "active").length,
    used: tokens.filter((token) => token.status === "used").length,
    invalid: tokens.filter((token) => token.status === "invalid").length,
  };

  const filtered = tokens.filter((token) => {
    if (statusFilter !== "all" && token.status !== statusFilter) return false;
    if (!query) return true;
    return token.token.toUpperCase().includes(query);
  });

  const statusLabels: Record<TokenStatus, string> = {
    active: t.superuser.tokenStatusActive,
    used: t.superuser.tokenStatusUsed,
    invalid: t.superuser.tokenStatusInvalid,
  };

  const filterOptions: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: t.superuser.filterAll, count: counts.all },
    { value: "active", label: t.superuser.tokenStatusActive, count: counts.active },
    { value: "used", label: t.superuser.tokenStatusUsed, count: counts.used },
    { value: "invalid", label: t.superuser.tokenStatusInvalid, count: counts.invalid },
  ];

  function statusHref(value: StatusFilter): string {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (value !== "all") search.set("status", value);
    const qs = search.toString();
    return qs ? `/super/admin/tokens?${qs}` : "/super/admin/tokens";
  }

  const hasActiveFilter = statusFilter !== "all" || query.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <SuperAdminBreadcrumb
        className="mb-2"
        items={[
          { label: t.superuser.navOverview, href: "/super/admin" },
          { label: t.superuser.navTokens },
        ]}
      />
      <SuperAdminPageHeader
        title={t.superuser.tokensPageTitle}
        hint={t.superuser.tokensPageHint}
        action={<CreateOwnerTokenButton />}
      />

      <SuperAdminMobileNav className="mt-4" />

      <div className="mt-6 flex flex-col gap-3">
        <form method="get" action="/super/admin/tokens" className="flex min-w-0 items-center gap-2">
          {statusFilter !== "all" ? (
            <input type="hidden" name="status" value={statusFilter} />
          ) : null}
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              defaultValue={query}
              maxLength={40}
              placeholder={t.superuser.tokenSearchPlaceholder}
              aria-label={t.superuser.tokenSearchAria}
              className="h-11 w-full rounded-full border border-input bg-card pl-11 pr-4 font-mono text-base uppercase outline-none transition-[color,box-shadow] placeholder:font-sans placeholder:normal-case placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/30 md:text-sm"
            />
            {query.length > 0 ? (
              <Link
                href={
                  statusFilter !== "all"
                    ? `/super/admin/tokens?status=${statusFilter}`
                    : "/super/admin/tokens"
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
          {filterOptions.map((item) => {
            const active = statusFilter === item.value;
            return (
              <Link
                key={item.value}
                href={statusHref(item.value)}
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
                  {item.count}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <p aria-live="polite">
            {t.superuser.tokensCount
              .replace("{filtered}", String(filtered.length))
              .replace("{total}", String(tokens.length))}
          </p>
          {hasActiveFilter ? (
            <Link
              href="/super/admin/tokens"
              className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t.superuser.tokensClearSearch}
            </Link>
          ) : null}
        </div>
      </div>

      {tokens.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-subtle-light text-muted-foreground dark:bg-surface-subtle-dark">
            <Ticket className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">{t.superuser.ownerTokens.empty}</p>
          <p className="max-w-md text-xs text-muted-foreground">
            {t.superuser.ownerTokens.tokenHint}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center text-sm text-muted-foreground">
          {t.superuser.tokensFilterEmpty}
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {filtered.map((token) => {
            const usedName = token.usedBy?.name ?? token.usedBy?.email ?? "—";
            return (
              <li
                key={token.id}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-start sm:gap-1">
                      <code className="text-lg font-semibold tracking-[0.2em] text-foreground truncate">
                        {token.token}
                      </code>
                      <TokenStatusBadge status={token.status} labels={statusLabels} />
                    </div>
                    <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                      <span>
                        {t.superuser.ownerTokens.createdOn.replace(
                          "{date}",
                          new Date(token.createdAt).toLocaleString(dateLocale),
                        )}
                      </span>
                      {token.status === "active" ? (
                        <span>
                          {t.superuser.tokenExpiresOn.replace(
                            "{date}",
                            new Date(token.expiresAt).toLocaleString(dateLocale),
                          )}
                        </span>
                      ) : null}
                      {token.usedAt ? (
                        <span>
                          {t.superuser.tokenUsedOn
                            .replace("{date}", new Date(token.usedAt).toLocaleString(dateLocale))
                            .replace("{name}", usedName)}
                        </span>
                      ) : null}
                      {token.status === "invalid" ? (
                        <span>{t.superuser.tokenInvalidHint}</span>
                      ) : null}
                      {token.createdBy ? (
                        <span>{t.superuser.tokenCreatedBy.replace("{name}", token.createdBy)}</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-3">
                  <TokenRowActions
                    tokenId={token.id}
                    token={token.token}
                    isActive={token.status === "active"}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
