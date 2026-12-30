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
import { Button } from "@/components/ui/button";
import {
  superuserRemoveOrganizationMemberAction,
  superuserSetOrganizationOwnerAction,
} from "@/features/superuser/applications/superuser.action";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Loader2, ShieldCheck, ShieldOff, UserRoundMinus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SHEET_DIALOG_CLASS } from "./OrganizationFormDialog";

type PendingAction = "remove" | "revoke" | "promote" | null;

interface MemberRowActionsProps {
  organizationId: string;
  person: { id: string; name: string; role: string | null };
  ownerCount: number;
}

export function MemberRowActions({ organizationId, person, ownerCount }: MemberRowActionsProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState<"promote" | "remove" | "revoke" | null>(null);
  const [pending, setPending] = useState<PendingAction>(null);

  const isOwner = person.role === "owner";
  const isLastOwner = isOwner && ownerCount <= 1;

  async function promote() {
    setPending("promote");
  }

  async function confirmPending() {
    if (!pending) return;
    const action = pending;
    setBusy(action);
    try {
      if (action === "promote") {
        await superuserSetOrganizationOwnerAction({
          organizationId,
          personId: person.id,
          makeOwner: true,
        });
        toast.success(t.superuser.ownerPromoted, {
          action: {
            label: t.superuser.undo,
            onClick: () => {
              void superuserSetOrganizationOwnerAction({
                organizationId,
                personId: person.id,
                makeOwner: false,
              });
              router.refresh();
            },
          },
        });
      } else if (action === "revoke") {
        await superuserSetOrganizationOwnerAction({
          organizationId,
          personId: person.id,
          makeOwner: false,
        });
        toast.success(t.superuser.ownerRevoked, {
          action: {
            label: t.superuser.undo,
            onClick: () => {
              void superuserSetOrganizationOwnerAction({
                organizationId,
                personId: person.id,
                makeOwner: true,
              });
              router.refresh();
            },
          },
        });
      } else {
        await superuserRemoveOrganizationMemberAction({
          organizationId,
          personId: person.id,
        });
        toast.success(t.superuser.memberRemoved, {
          action: {
            label: t.superuser.undo,
            onClick: () => void router.refresh(),
          },
        });
      }
      setPending(null);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setBusy(null);
    }
  }

  const anyBusy = busy !== null;
  const pendingBusy = busy === "remove" || busy === "revoke";

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {isOwner ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLastOwner || anyBusy}
            title={isLastOwner ? t.superuser.orgNeedsOwner : undefined}
            onClick={() => setPending("revoke")}
            className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-medium"
          >
            {busy === "revoke" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldOff className="size-4" aria-hidden="true" />
            )}
            {t.superuser.revokeOwner}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={anyBusy}
            onClick={() => setPending("promote")}
            className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-medium"
          >
            {busy === "promote" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-4" aria-hidden="true" />
            )}
            {t.superuser.promoteOwner}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={anyBusy || isLastOwner}
          title={isLastOwner ? t.superuser.orgNeedsOwner : undefined}
          onClick={() => setPending("remove")}
          className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          {busy === "remove" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <UserRoundMinus className="size-4" aria-hidden="true" />
          )}
          {t.superuser.removeMember}
        </Button>
      </div>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(next) => {
          if (!pendingBusy) setPending(next ? pending : null);
        }}
      >
        <AlertDialogContent className={SHEET_DIALOG_CLASS}>
          <AlertDialogHeader className="gap-2 text-left">
            <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              {pending === "revoke" ? (
                <ShieldOff className="size-5" aria-hidden="true" />
              ) : pending === "promote" ? (
                <ShieldCheck className="size-5" aria-hidden="true" />
              ) : (
                <UserRoundMinus className="size-5" aria-hidden="true" />
              )}
            </span>
            <AlertDialogTitle className="text-xl font-semibold tracking-tight">
              {pending === "revoke"
                ? t.superuser.revokeOwner
                : pending === "promote"
                  ? t.superuser.promoteOwner
                  : t.superuser.removeMember}
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {pending === "revoke"
                ? t.superuser.revokeOwnerConfirm
                : pending === "promote"
                  ? t.superuser.promoteOwnerConfirm.replace("{name}", person.name)
                  : t.superuser.removeMemberConfirm.replace("{name}", person.name)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-1 sm:flex-row">
            <AlertDialogCancel
              disabled={pendingBusy}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pendingBusy}
              aria-busy={pendingBusy}
              onClick={(event) => {
                event.preventDefault();
                void confirmPending();
              }}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold"
            >
              {pendingBusy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : pending === "revoke" ? (
                <ShieldOff className="size-4" aria-hidden="true" />
              ) : pending === "promote" ? (
                <ShieldCheck className="size-4" aria-hidden="true" />
              ) : (
                <UserRoundMinus className="size-4" aria-hidden="true" />
              )}
              {pending === "revoke"
                ? t.superuser.revokeOwner
                : pending === "promote"
                  ? t.superuser.promoteOwner
                  : t.superuser.removeMember}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
