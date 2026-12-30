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
import { Loader2, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SHEET_DIALOG_CLASS } from "./OrganizationFormDialog";

interface UserPendingActionsProps {
  userId: string;
  userName: string;
  organizations: { id: string; name: string }[];
}

export function UserPendingActions({ userId, userName, organizations }: UserPendingActionsProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [busy, setBusy] = useState<"send" | "delete" | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const hasOrganizations = organizations.length > 0;

  async function sendToOrg() {
    if (!selectedOrgId) {
      toast.error(t.superuser.selectOrgToSend);
      return;
    }
    setBusy("send");
    try {
      await superuserSendUserToOrganizationAction(userId, selectedOrgId);
      toast.success(t.superuser.userSent, {
        action: {
          label: t.superuser.undo,
          onClick: () => void router.refresh(),
        },
      });
      setSelectedOrgId("");
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setBusy(null);
    }
  }

  async function deleteUser() {
    setBusy("delete");
    try {
      await superuserDeleteUserAction(userId);
      toast.success(t.superuser.userDeleted, {
        action: {
          label: t.superuser.undo,
          onClick: () => void router.refresh(),
        },
      });
      setDeleteOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        {hasOrganizations ? (
          <>
            <div className="flex-1 min-w-0">
              <Select
                value={selectedOrgId}
                onValueChange={setSelectedOrgId}
                disabled={busy !== null}
              >
                <SelectTrigger
                  className="h-11 w-full rounded-xl"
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
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => void sendToOrg()}
              disabled={busy !== null || !selectedOrgId}
              aria-busy={busy === "send"}
              className="min-h-11 shrink-0 gap-1.5 rounded-full px-5 font-semibold sm:w-auto"
            >
              {busy === "send" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              {t.superuser.sendToOrg}
            </Button>
          </>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          onClick={() => setDeleteOpen(true)}
          disabled={busy !== null}
          className="min-h-11 shrink-0 gap-1.5 rounded-full px-5 text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
        >
          {busy === "delete" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {t.superuser.deleteUser}
        </Button>
      </div>

      <AlertDialog
        open={deleteOpen}
        onOpenChange={(next) => {
          if (busy !== "delete") setDeleteOpen(next);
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
              {t.superuser.deleteUserConfirm.replace("{name}", userName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-1 sm:flex-row">
            <AlertDialogCancel
              disabled={busy === "delete"}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy === "delete"}
              aria-busy={busy === "delete"}
              onClick={(event) => {
                event.preventDefault();
                void deleteUser();
              }}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold"
            >
              {busy === "delete" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {t.superuser.deleteUser}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
