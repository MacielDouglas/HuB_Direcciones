"use client";

import LogoutButton from "@/components/LogoutButton";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Building2, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { useState } from "react";
import type { OwnerOnboardingToken } from "../utils/ownerToken";
import { OrganizationDetailsDialog } from "./OrganizationDetailsDialog";
import { CreateOrganizationDialog, EditOrganizationDialog } from "./OrganizationFormDialog";
import { OwnerTokenGenerator } from "./OwnerTokenGenerator";
import { type SuperOrg, SuperUserOrganizations } from "./SuperUserOrganizations";
import { SuperUserSection } from "./SuperUserSection";
import { type SuperUserRow, SuperUserUsers } from "./SuperUserUsers";

interface Props {
  email: string;
  organizations: SuperOrg[];
  users: SuperUserRow[];
  tokens: OwnerOnboardingToken[];
}

export function SuperUserConsole({ email, organizations, users, tokens }: Props) {
  const { t, locale } = useI18n();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);

  const editingOrg = editingId ? (organizations.find((org) => org.id === editingId) ?? null) : null;
  const viewingOrg = viewingId ? (organizations.find((org) => org.id === viewingId) ?? null) : null;

  const totalPeople = organizations.reduce((sum, org) => sum + org.personCount, 0);
  const withoutOrganization = users.filter(
    (user) => !user.organization && !user.isSuperUser,
  ).length;
  const numberLocale = locale === "pt" ? "pt-BR" : "es-419";

  const stats = [
    {
      label: t.superuser.statsOrganizations,
      value: organizations.length,
      icon: Building2,
      accent: false,
    },
    {
      label: t.superuser.statsPeople,
      value: totalPeople,
      icon: UsersRound,
      accent: false,
    },
    {
      label: t.superuser.statsUsers,
      value: users.length,
      icon: UserRound,
      accent: false,
    },
    {
      label: t.superuser.statsWithoutOrg,
      value: withoutOrganization,
      icon: ShieldCheck,
      accent: withoutOrganization > 0,
    },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-5xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
        <section
          aria-labelledby="super-panel-title"
          className="relative overflow-hidden rounded-[2rem] bg-surface-dark text-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 800 420"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1" className="text-white/10">
              <path d="M-60 70 C 100 10 210 150 370 100 S 640 20 880 130" />
              <path d="M-60 130 C 100 75 220 210 380 160 S 650 80 880 190" />
              <path d="M-60 200 C 110 150 230 270 390 225 S 660 150 880 250" />
              <path d="M-60 360 C 120 310 240 420 410 360 S 680 280 880 360" />
            </g>
            <path
              d="M-20 318 C 130 270 200 352 342 282 S 590 196 840 268"
              fill="none"
              stroke="#ff6828"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="342" cy="282" r="6.5" fill="#ff6828" />
            <circle
              cx="342"
              cy="282"
              r="16"
              fill="none"
              stroke="#ff6828"
              strokeOpacity="0.35"
              strokeWidth="2"
            />
          </svg>

          <div className="relative flex flex-col gap-7 p-6 sm:p-8 md:p-10">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-brand">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                {t.superuser.eyebrow}
              </p>
              <h1
                id="super-panel-title"
                className="mt-4 max-w-xl text-[2.35rem] font-semibold leading-[0.95] tracking-[-0.04em] text-white sm:text-5xl md:text-6xl"
              >
                {t.superuser.panelTitle}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65 md:text-base">
                {t.superuser.subtitle}
              </p>
              <p className="mt-5 truncate font-mono text-[0.7rem] text-white/45">
                {t.superuser.signedInAs.replace("{email}", email)}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="bg-surface-dark px-4 py-3.5">
                    <dt className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-white/45">
                      <Icon className="size-3.5" aria-hidden="true" />
                      {stat.label}
                    </dt>
                    <dd
                      className={
                        stat.accent
                          ? "mt-1.5 text-2xl font-semibold tabular-nums text-brand sm:text-3xl"
                          : "mt-1.5 text-2xl font-semibold tabular-nums text-white sm:text-3xl"
                      }
                    >
                      {stat.value.toLocaleString(numberLocale)}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        <SuperUserOrganizations
          organizations={organizations}
          onCreate={() => setCreateOpen(true)}
          onEdit={(org) => setEditingId(org.id)}
          onView={(org) => setViewingId(org.id)}
        />

        <SuperUserUsers users={users} organizations={organizations} />

        <SuperUserSection
          step="03"
          title={t.superuser.tokenSectionTitle}
          hint={t.superuser.tokenSectionHint}
        >
          <OwnerTokenGenerator initialTokens={tokens} />
        </SuperUserSection>

        <section
          aria-labelledby="super-session-title"
          className="mt-10 flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div>
            <h2 id="super-session-title" className="text-base font-semibold text-foreground">
              {t.superuser.sessionTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.superuser.sessionHint}</p>
          </div>
          <LogoutButton className="min-h-11 w-full rounded-full sm:w-auto sm:px-8" />
        </section>
      </div>

      {createOpen ? <CreateOrganizationDialog open onOpenChange={setCreateOpen} /> : null}

      {editingOrg ? (
        <EditOrganizationDialog
          key={editingOrg.id}
          org={editingOrg}
          open
          onOpenChange={(next) => {
            if (!next) setEditingId(null);
          }}
        />
      ) : null}

      {viewingOrg ? (
        <OrganizationDetailsDialog
          org={viewingOrg}
          open
          onOpenChange={(next) => {
            if (!next) setViewingId(null);
          }}
          onEdit={(org) => {
            setViewingId(null);
            setEditingId(org.id);
          }}
        />
      ) : null}
    </>
  );
}
