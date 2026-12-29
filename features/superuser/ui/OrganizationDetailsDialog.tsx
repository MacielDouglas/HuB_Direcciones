"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Building2, CreditCard, ExternalLink, Pencil, ShieldCheck, UsersRound } from "lucide-react";
import Link from "next/link";
import { organizationRoleLabel } from "../utils/roleLabel";
import { SHEET_DIALOG_CLASS } from "./OrganizationFormDialog";
import type { SuperOrg } from "./SuperUserOrganizations";

export function OrganizationDetailsDialog({
  org,
  open,
  onOpenChange,
  onEdit,
}: {
  org: SuperOrg;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (org: SuperOrg) => void;
}) {
  const { t, locale } = useI18n();
  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";
  const adminsCount = org.persons.filter(
    (person) => person.role === "owner" || person.role === "admin",
  ).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={SHEET_DIALOG_CLASS}>
        <DialogHeader className="gap-1.5 text-left">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-subtle-light px-3 py-1 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-foreground dark:bg-surface-subtle-dark">
            <Building2 className="size-3.5 text-brand" aria-hidden="true" />
            {t.superuser.viewOrganization}
          </span>
          <DialogTitle className="break-words text-2xl font-semibold tracking-tight">
            {org.name}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-xs text-foreground">/{org.slug}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t.superuser.orgDetailsCreated.replace(
                "{date}",
                new Date(org.createdAt).toLocaleDateString(dateLocale),
              )}
            </span>
          </DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-border bg-border">
          <div className="bg-card px-3 py-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
              <UsersRound className="size-3.5" aria-hidden="true" />
              {t.superuser.orgDetailsPeople}
            </dt>
            <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-foreground">
              {org.personCount}
            </dd>
          </div>
          <div className="bg-card px-3 py-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
              <CreditCard className="size-3.5" aria-hidden="true" />
              {t.superuser.orgDetailsCards}
            </dt>
            <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-foreground">
              {org.cardCount}
            </dd>
          </div>
          <div className="bg-card px-3 py-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {t.superuser.orgDetailsAdmins}
            </dt>
            <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-foreground">
              {adminsCount}
            </dd>
          </div>
        </dl>

        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {t.superuser.orgDetailsPeople}{" "}
            <span className="font-normal text-muted-foreground">({org.personCount})</span>
          </h3>

          {org.persons.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              {t.superuser.orgDetailsEmptyPersons}
            </div>
          ) : (
            <ul className="mt-3 flex max-h-60 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
              {org.persons.map((person) => {
                const role = organizationRoleLabel(person.role, {
                  owner: t.superuser.roleOwner,
                  admin: t.superuser.roleAdmin,
                  member: t.superuser.roleMember,
                });
                const isAdmin = person.role === "owner" || person.role === "admin";
                return (
                  <li
                    key={person.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-subtle-light text-xs font-semibold uppercase text-foreground dark:bg-surface-subtle-dark"
                    >
                      {person.name.charAt(0) || "?"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                      {person.email ? (
                        <p className="truncate text-xs text-muted-foreground">{person.email}</p>
                      ) : null}
                    </div>
                    {role ? (
                      <span
                        className={
                          isAdmin
                            ? "inline-flex shrink-0 items-center rounded-full bg-brand/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-brand"
                            : "inline-flex shrink-0 items-center rounded-full bg-muted px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground"
                        }
                      >
                        {role}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              onEdit(org);
            }}
            className="min-h-11 gap-2 rounded-full px-5 sm:min-w-32"
          >
            <Pencil className="size-4" aria-hidden="true" />
            {t.superuser.editOrganization}
          </Button>
          <Button asChild className="min-h-11 gap-2 rounded-full px-5 font-semibold sm:min-w-44">
            <Link href={`/org/${org.slug}/home`}>
              <ExternalLink className="size-4" aria-hidden="true" />
              {t.superuser.openOrganization}
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
