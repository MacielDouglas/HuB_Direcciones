"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Building2, CreditCard, Eye, Pencil, Plus, Search, UsersRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SuperUserSection } from "./SuperUserSection";

export type SuperOrganizationPerson = {
  id: string;
  name: string;
  role: string | null;
  email: string | null;
};

export type SuperOrg = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  personCount: number;
  cardCount: number;
  persons: SuperOrganizationPerson[];
};

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\p{M}]/gu, "")
    .toLowerCase()
    .trim();
}

interface Props {
  organizations: SuperOrg[];
  onCreate: () => void;
  onEdit: (org: SuperOrg) => void;
  onView: (org: SuperOrg) => void;
}

export function SuperUserOrganizations({ organizations, onCreate, onEdit, onView }: Props) {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState("");
  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";

  const filtered = useMemo(() => {
    const term = normalize(query);
    if (!term) return organizations;
    return organizations.filter(
      (org) => normalize(org.name).includes(term) || normalize(org.slug).includes(term),
    );
  }, [organizations, query]);

  return (
    <SuperUserSection
      step="01"
      title={t.superuser.panelOrganizations}
      hint={t.superuser.panelOrganizationsHint}
      action={
        <Button
          type="button"
          onClick={onCreate}
          className="min-h-11 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98] sm:w-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          {t.superuser.newOrganization}
        </Button>
      }
    >
      {organizations.length > 0 ? (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.superuser.searchOrganizationsPlaceholder}
            aria-label={t.superuser.searchOrganizationsAria}
            className="h-11 w-full rounded-full bg-card pl-11 pr-4"
          />
        </div>
      ) : null}

      {organizations.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-subtle-light text-muted-foreground dark:bg-surface-subtle-dark">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">{t.superuser.emptyOrganizations}</p>
          <Button
            type="button"
            variant="outline"
            onClick={onCreate}
            className="mt-1 min-h-11 gap-2 rounded-full"
          >
            <Plus className="size-4" aria-hidden="true" />
            {t.superuser.newOrganization}
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-center text-sm text-muted-foreground">
          {t.superuser.noOrganizationsFound}
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {filtered.map((org, index) => {
            const personLabel =
              org.personCount === 1
                ? t.superuser.personCountOne.replace("{count}", "1")
                : t.superuser.personCountMany.replace("{count}", String(org.personCount));
            return (
              <li
                key={org.id}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-subtle-light font-mono text-xs font-semibold text-foreground dark:bg-surface-subtle-dark">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-foreground">{org.name}</h3>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      /{org.slug}
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <UsersRound className="size-3.5" aria-hidden="true" />
                        {personLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3.5" aria-hidden="true" />
                        {t.superuser.orgDetailsCards}: {org.cardCount}
                      </span>
                      <span>{new Date(org.createdAt).toLocaleDateString(dateLocale)}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onView(org)}
                    className="min-h-11 gap-1.5 rounded-full px-3 text-xs font-medium sm:text-sm"
                  >
                    <Eye className="size-4" aria-hidden="true" />
                    {t.superuser.viewOrganization}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onEdit(org)}
                    className="min-h-11 gap-1.5 rounded-full px-3 text-xs font-medium sm:text-sm"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    {t.superuser.editOrganization}
                  </Button>
                  <Button
                    asChild
                    className="col-span-2 min-h-11 gap-1.5 rounded-full px-4 text-xs font-semibold sm:col-span-1 sm:text-sm"
                  >
                    <Link href={`/org/${org.slug}/home`}>{t.superuser.enterOrg}</Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SuperUserSection>
  );
}
