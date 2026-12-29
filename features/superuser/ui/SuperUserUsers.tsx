"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  superuserDeleteUserAction,
  superuserSendUserToOrganizationAction,
} from "@/features/superuser/applications/superuser.action";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import {
  Building2,
  Loader2,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserRoundX,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { organizationRoleLabel } from "../utils/roleLabel";
import { SHEET_DIALOG_CLASS } from "./OrganizationFormDialog";
import type { SuperOrg } from "./SuperUserOrganizations";
import { SuperUserSection } from "./SuperUserSection";

export type SuperUserRow = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  createdAt: string;
  isSuperUser: boolean;
  role: string | null;
  organization: { id: string; name: string; slug: string } | null;
};

type FilterValue = "all" | "with" | "without";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\p{M}]/gu, "")
    .toLowerCase()
    .trim();
}

export function SuperUserUsers({
  users,
  organizations,
}: {
  users: SuperUserRow[];
  organizations: Pick<SuperOrg, "id" | "name" | "slug">[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [selectedOrgId, setSelectedOrgId] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<{ id: string; kind: "send" | "delete" } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SuperUserRow | null>(null);

  const counts = useMemo(
    () => ({
      all: users.length,
      with: users.filter((user) => Boolean(user.organization)).length,
      without: users.filter((user) => !user.organization).length,
    }),
    [users],
  );

  const filtered = useMemo(() => {
    const term = normalize(query);
    return users.filter((user) => {
      if (filter === "with" && !user.organization) return false;
      if (filter === "without" && user.organization) return false;
      if (!term) return true;
      return (
        normalize(user.name ?? "").includes(term) || normalize(user.email ?? "").includes(term)
      );
    });
  }, [users, query, filter]);

  const sendToOrg = async (user: SuperUserRow) => {
    const organizationId = selectedOrgId[user.id];
    if (!organizationId) {
      toast.error(t.superuser.selectOrgToSend);
      return;
    }
    setBusy({ id: user.id, kind: "send" });
    try {
      await superuserSendUserToOrganizationAction(user.id, organizationId);
      toast.success(t.superuser.userSent);
      setSelectedOrgId((prev) => {
        const next = { ...prev };
        delete next[user.id];
        return next;
      });
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setBusy(null);
    }
  };

  const deleteUser = async () => {
    if (!pendingDelete) return;
    const user = pendingDelete;
    setBusy({ id: user.id, kind: "delete" });
    try {
      await superuserDeleteUserAction(user.id);
      toast.success(t.superuser.userDeleted);
      setPendingDelete(null);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setBusy(null);
    }
  };

  const pendingDeleteName = pendingDelete
    ? pendingDelete.name?.trim() || pendingDelete.email || "—"
    : "";

  const filters: { value: FilterValue; label: string; count: number }[] = [
    { value: "all", label: t.superuser.filterAll, count: counts.all },
    { value: "with", label: t.superuser.filterWithOrg, count: counts.with },
    { value: "without", label: t.superuser.filterWithoutOrg, count: counts.without },
  ];

  return (
    <SuperUserSection
      step="02"
      title={t.superuser.usersSectionTitle}
      hint={t.superuser.usersSectionHint}
    >
      {users.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-subtle-light text-muted-foreground dark:bg-surface-subtle-dark">
            <UsersRound className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">{t.superuser.noUsersFound}</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.superuser.searchUsersPlaceholder}
                aria-label={t.superuser.searchUsersAria}
                className="h-11 w-full rounded-full bg-card pl-11 pr-4"
              />
            </div>

            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 overscroll-x-contain">
              {filters.map((item) => {
                const active = filter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item.value)}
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
                        "font-mono text-[0.7rem] tabular-nums",
                        active ? "text-background/65" : "text-muted-foreground",
                      )}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-center text-sm text-muted-foreground">
              {t.superuser.noUsersFound}
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {filtered.map((user) => {
                const isBusy = busy?.id === user.id;
                const isPending = !user.organization && !user.isSuperUser;
                const role = organizationRoleLabel(user.role, {
                  owner: t.superuser.roleOwner,
                  admin: t.superuser.roleAdmin,
                  member: t.superuser.roleMember,
                });

                return (
                  <li
                    key={user.id}
                    className="rounded-2xl border border-border bg-card p-4 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="size-11 shrink-0">
                        <AvatarImage src={user.image ?? undefined} alt="" />
                        <AvatarFallback>
                          {(
                            user.name?.trim().charAt(0) ||
                            user.email?.charAt(0) ||
                            "U"
                          ).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {user.name ?? "—"}
                          </p>
                          {user.isSuperUser ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide text-brand">
                              <ShieldCheck className="size-3" aria-hidden="true" />
                              {t.superuser.superUserBadge}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {user.email ?? ""}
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
                                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">
                                  {role}
                                </span>
                              ) : null}
                            </>
                          ) : user.isSuperUser ? null : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                              <UserRoundX className="size-3.5" aria-hidden="true" />
                              {t.superuser.userWithoutOrg}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isPending ? (
                      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-center">
                        <Select
                          value={selectedOrgId[user.id] ?? ""}
                          onValueChange={(value) =>
                            setSelectedOrgId((prev) => ({ ...prev, [user.id]: value }))
                          }
                          disabled={isBusy}
                        >
                          <SelectTrigger
                            className="h-11 w-full rounded-xl sm:w-56"
                            aria-label={t.superuser.selectOrgToSend}
                          >
                            <SelectValue placeholder={t.superuser.selectOrgPlaceholder} />
                          </SelectTrigger>
                          <SelectContent>
                            {organizations.map((org) => (
                              <SelectItem key={org.id} value={org.id}>
                                {org.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => sendToOrg(user)}
                          disabled={isBusy || !selectedOrgId[user.id]}
                          aria-busy={isBusy && busy?.kind === "send"}
                          className="min-h-11 gap-1.5 rounded-full"
                        >
                          {isBusy && busy?.kind === "send" ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Send className="size-4" aria-hidden="true" />
                          )}
                          {t.superuser.sendToOrg}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setPendingDelete(user)}
                          disabled={isBusy}
                          className="min-h-11 gap-1.5 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          {isBusy && busy?.kind === "delete" ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-4" aria-hidden="true" />
                          )}
                          {t.superuser.deleteUser}
                        </Button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => {
          if (!next && busy?.kind !== "delete") setPendingDelete(null);
        }}
      >
        <AlertDialogContent className={SHEET_DIALOG_CLASS}>
          <AlertDialogHeader className="gap-2 text-left">
            <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden="true" />
            </span>
            <AlertDialogTitle className="text-xl font-semibold tracking-tight">
              {t.superuser.deleteUser}
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {t.superuser.deleteUserConfirm.replace("{name}", pendingDeleteName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-1 sm:flex-row">
            <AlertDialogCancel
              disabled={busy?.kind === "delete"}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy?.kind === "delete"}
              aria-busy={busy?.kind === "delete"}
              onClick={(event) => {
                event.preventDefault();
                void deleteUser();
              }}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold"
            >
              {busy?.kind === "delete" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {t.superuser.deleteUser}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SuperUserSection>
  );
}
