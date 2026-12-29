"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearOfflineSession } from "@/features/pwa/core/offline-store";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { deleteAccountAction } from "@/server/organization/delete-account.action";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

const confirmEmailSchema = z.string().email();

export function DeleteAccountButton({ userEmail }: { userEmail: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  // Validação Zod: o email digitado deve corresponder ao email da conta
  const emailValidation = useMemo(() => confirmEmailSchema.safeParse(confirmText), [confirmText]);
  const isConfirmed = emailValidation.success && confirmText === userEmail;

  async function handleDelete() {
    if (!isConfirmed) return;
    try {
      setIsLoading(true);
      await deleteAccountAction();
    } catch (error) {
      if (isRedirectError(error)) {
        await clearOfflineSession();
        throw error;
      }
      toast.error(resolveActionError(error, t));
      setIsLoading(false);
      setOpen(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="min-h-11 w-full gap-2 rounded-full sm:w-auto">
          <Trash2 className="size-4" aria-hidden />
          {t.user.deleteAccount}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogOverlay className="bg-black/80" />
      <AlertDialogContent className="bg-transparent rounded-3xl p-0 sm:p-6 border-none shadow-none">
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface-dark text-white p-6 sm:p-8 text-center">
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </div>
          <AlertDialogHeader className="gap-1.5">
            <AlertDialogTitle className="text-2xl font-semibold tracking-tight">
              {t.user.deleteAccountTitle}
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-3 text-white/85 text-sm leading-relaxed">
            <p>{t.user.deleteAccountLgpd}</p>
            <p className="font-medium">{t.user.deleteAccountData.replace("{email}", userEmail)}</p>
          </div>
        </div>

        <div className="rounded-3xl bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-3">
            <Label htmlFor="confirm-email" className="text-sm font-medium text-foreground">
              {t.user.confirmEmailLabel}{" "}
              <span className="font-mono text-foreground">{userEmail}</span>
            </Label>
            <Input
              id="confirm-email"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={userEmail}
              autoComplete="off"
              className="h-11"
            />
          </div>

          <AlertDialogFooter className="gap-2 pt-1 sm:flex-row">
            <AlertDialogCancel disabled={isLoading} onClick={() => setConfirmText("")}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={!isConfirmed || isLoading}
              className="flex items-center justify-center gap-2 bg-destructive hover:bg-destructive/90 rounded-full px-6 py-3"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Trash2 className="size-4" aria-hidden />
              )}
              <span className="text-sm font-medium">{t.user.deletePermanently}</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
