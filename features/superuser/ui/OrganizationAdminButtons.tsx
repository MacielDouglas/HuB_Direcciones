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
import { superuserDeleteOrganizationAction } from "@/features/superuser/applications/superuser.action";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  CreateOrganizationDialog,
  EditOrganizationDialog,
  SHEET_DIALOG_CLASS,
} from "./OrganizationFormDialog";

export function OrganizationCreateButton({
  variant = "primary",
  className,
}: {
  variant?: "primary" | "outline";
  className?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant === "outline" ? "outline" : "default"}
        onClick={() => setOpen(true)}
        className={cn(
          "min-h-11 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98] sm:w-auto",
          className,
        )}
      >
        <Plus className="size-4" aria-hidden="true" />
        {t.superuser.newOrganization}
      </Button>
      {open ? <CreateOrganizationDialog open onOpenChange={setOpen} /> : null}
    </>
  );
}

export function OrganizationEditButton({
  org,
  className,
}: {
  org: { id: string; name: string; slug: string };
  className?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className={cn(
          "min-h-11 gap-1.5 rounded-full px-4 text-sm font-medium active:scale-[0.98]",
          className,
        )}
      >
        <Pencil className="size-4" aria-hidden="true" />
        {t.superuser.editOrganization}
      </Button>
      {open ? <EditOrganizationDialog org={org} open onOpenChange={setOpen} /> : null}
    </>
  );
}

export function OrganizationDeleteButton({
  organizationId,
  organizationName,
  redirectTo,
  variant = "destructive",
  className,
  resourceCounts,
}: {
  organizationId: string;
  organizationName: string;
  redirectTo?: string;
  variant?: "outline" | "destructive";
  className?: string;
  resourceCounts?: {
    addresses: number;
    cards: number;
    surveys: number;
    events: number;
    tokens: number;
    persons: number;
  };
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      await superuserDeleteOrganizationAction({ organizationId });
      toast.success(t.superuser.orgDeleted, {
        action: {
          label: t.superuser.undo,
          onClick: () => void router.refresh(),
        },
      });
      setOpen(false);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (err) {
      toast.error(resolveActionError(err, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        onClick={() => setOpen(true)}
        className={cn(
          "min-h-11 gap-1.5 rounded-full px-4 text-sm font-medium active:scale-[0.98]",
          variant === "destructive"
            ? "bg-destructive text-destructive hover:bg-destructive/90 active:scale-[0.98]"
            : "border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive",
          className,
        )}
      >
        <Trash2 className="size-4" aria-hidden="true" />
        {t.superuser.deleteOrganization}
      </Button>

      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (!loading) setOpen(next);
        }}
      >
        <AlertDialogContent className={SHEET_DIALOG_CLASS}>
          <AlertDialogHeader className="gap-2 text-left">
            <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden="true" />
            </span>
            <AlertDialogTitle className="text-xl font-semibold tracking-tight">
              {t.superuser.deleteOrganizationTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {t.superuser.deleteOrganizationConfirm.replace("{name}", organizationName)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {resourceCounts ? (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourcePeople}</div>
                <div className="font-semibold text-foreground">{resourceCounts.persons}</div>
              </div>
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourceAddresses}</div>
                <div className="font-semibold text-foreground">{resourceCounts.addresses}</div>
              </div>
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourceCards}</div>
                <div className="font-semibold text-foreground">{resourceCounts.cards}</div>
              </div>
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourceSurveys}</div>
                <div className="font-semibold text-foreground">{resourceCounts.surveys}</div>
              </div>
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourceEvents}</div>
                <div className="font-semibold text-foreground">{resourceCounts.events}</div>
              </div>
              <div className="rounded-xl border border-border bg-card/50 p-2">
                <div className="text-muted-foreground">{t.superuser.resourceTokens}</div>
                <div className="font-semibold text-foreground">{resourceCounts.tokens}</div>
              </div>
            </div>
          ) : null}
          <p className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
            {t.superuser.deleteOrganizationWarning}
          </p>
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
                void handleDelete();
              }}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {t.superuser.deleteOrganization}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
