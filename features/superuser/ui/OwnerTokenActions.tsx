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
  createOwnerOnboardingTokenAction,
  revokeOwnerOnboardingTokenAction,
} from "@/features/invitations/applications/inviteToken.action";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Ban, Check, Copy, Loader2, Ticket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SHEET_DIALOG_CLASS } from "./OrganizationFormDialog";

export function CreateOwnerTokenButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate() {
    setLoading(true);
    try {
      const created = await createOwnerOnboardingTokenAction();
      setNewToken(created.token);
      setCopied(false);
      toast.success(t.superuser.tokenCreated);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setLoading(false);
    }
  }

  async function copyNewToken() {
    if (!newToken) return;
    try {
      await navigator.clipboard.writeText(newToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t.errors.generic);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          onClick={() => void handleCreate()}
          disabled={loading || newToken !== null}
          aria-busy={loading}
          className="min-h-11 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98] sm:w-auto"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Ticket className="size-4" aria-hidden="true" />
          )}
          {loading ? t.superuser.tokenCreating : t.superuser.tokenCreate}
        </Button>
        {newToken !== null && (
          <p className="text-[0.75rem] text-muted-foreground">
            {t.superuser.ownerTokens.tokenNeverShownAgain}
          </p>
        )}
      </div>

      {newToken ? (
        <section className="mt-4 rounded-2xl border border-brand/40 bg-brand/5 p-4 sm:p-6">
          <p className="text-sm font-medium text-foreground">
            {t.superuser.ownerTokens.newTokenExpires}
          </p>
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
            <code className="min-w-0 flex-1 rounded-xl border border-brand/30 bg-background px-3 py-2.5 text-center font-mono text-lg font-semibold tracking-[0.22em] text-foreground sm:text-left">
              {newToken}
            </code>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void copyNewToken()}
              aria-label={t.superuser.ownerTokens.copyToken}
              className="size-11 shrink-0 rounded-full bg-background sm:size-10"
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

interface TokenRowActionsProps {
  tokenId: string;
  token: string;
  isActive: boolean;
}

export function TokenRowActions({ tokenId, token, isActive }: TokenRowActionsProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isActive) return null;

  async function copyToken() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t.errors.generic);
    }
  }

  async function revokeToken() {
    setLoading(true);
    try {
      await revokeOwnerOnboardingTokenAction(tokenId);
      toast.success(t.superuser.tokenRevoked);
      setRevokeOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void copyToken()}
          className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-medium"
        >
          {copied ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {t.superuser.ownerTokens.copyToken}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setRevokeOpen(true)}
          className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Ban className="size-4" aria-hidden="true" />
          {t.superuser.tokenRevoke}
        </Button>
      </div>

      <AlertDialog
        open={revokeOpen}
        onOpenChange={(next) => {
          if (!loading) setRevokeOpen(next);
        }}
      >
        <AlertDialogContent className={SHEET_DIALOG_CLASS}>
          <AlertDialogHeader className="gap-2 text-left">
            <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Ban className="size-5" aria-hidden="true" />
            </span>
            <AlertDialogTitle className="text-xl font-semibold tracking-tight">
              {t.superuser.tokenRevokeTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {t.superuser.tokenRevokeConfirm.replace("{token}", token)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-1 sm:flex-row">
            <AlertDialogCancel
              disabled={loading}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={loading}
              aria-busy={loading}
              onClick={(event) => {
                event.preventDefault();
                void revokeToken();
              }}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Ban className="size-4" aria-hidden="true" />
              )}
              {t.superuser.tokenRevoke}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
