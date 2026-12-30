"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSlug } from "@/domains/organization/utils/createSlug";
import {
  superuserCreateOrganizationAction,
  superuserUpdateOrganizationAction,
} from "@/features/superuser/applications/superuser.action";
import {
  organizationAdminCreateSchema,
  organizationAdminUpdateSchema,
  sanitizeOrganizationSlugInput,
} from "@/features/superuser/domain/organization-admin.schema";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Loader2, Plus, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export type OrganizationFormTarget = { id: string; name: string; slug: string };

export const SHEET_DIALOG_CLASS =
  "fixed inset-x-0 bottom-0 top-auto left-0 z-50 max-h-[90svh] w-full max-w-none translate-x-0 translate-y-0 gap-5 overflow-y-auto rounded-t-3xl rounded-b-none border-x-0 border-b-0 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85svh] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:p-6";

type InvalidField = "name" | "slug" | null;

function OrganizationFormFields({
  idPrefix,
  name,
  slug,
  onNameChange,
  onSlugChange,
  invalidField,
  error,
}: {
  idPrefix: string;
  name: string;
  slug: string;
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  invalidField: InvalidField;
  error: string | null;
}) {
  const { t } = useI18n();
  const nameId = `${idPrefix}-name`;
  const slugId = `${idPrefix}-slug`;
  const errorId = `${idPrefix}-error`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={nameId}>{t.superuser.orgNameLabel}</Label>
        <Input
          id={nameId}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder={t.superuser.orgNamePlaceholder}
          maxLength={50}
          autoComplete="off"
          autoFocus
          aria-invalid={invalidField === "name" || undefined}
          aria-describedby={invalidField === "name" && error ? errorId : undefined}
          className="h-11"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={slugId}>{t.superuser.orgSlugLabel}</Label>
        <Input
          id={slugId}
          value={slug}
          onChange={(event) => onSlugChange(sanitizeOrganizationSlugInput(event.target.value))}
          placeholder="congregacao_centro"
          maxLength={50}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={invalidField === "slug" || undefined}
          aria-describedby={invalidField === "slug" && error ? errorId : `${slugId}-hint`}
          className="h-11 font-mono text-base md:text-sm"
        />
        <p id={`${slugId}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {t.superuser.orgSlugHint}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          /org/<span className="text-foreground">{slug || "..."}</span>/home
        </p>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm leading-relaxed text-destructive"
        >
          {error}
        </p>
      ) : null}
    </>
  );
}

export function CreateOrganizationDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<InvalidField>(null);

  const autoSlug = createSlug(name);
  const slugValue = slugTouched ? slug : autoSlug;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInvalidField(null);

    const parsed = organizationAdminCreateSchema.safeParse({
      name,
      slug: slugValue,
    });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      if (firstIssue?.path[0] === "slug") {
        setInvalidField("slug");
        setError(t.superuser.invalidOrgSlug);
      } else {
        setInvalidField("name");
        setError(t.superuser.invalidOrgName);
      }
      return;
    }

    setLoading(true);
    try {
      await superuserCreateOrganizationAction(parsed.data);
      toast.success(t.superuser.orgCreated);
      router.refresh();
      onOpenChange(false);
    } catch (err) {
      setError(resolveActionError(err, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className={SHEET_DIALOG_CLASS} showCloseButton={!loading}>
        <DialogHeader className="gap-1.5 text-left">
          <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-brand">
            {t.superuser.eyebrow}
          </p>
          <DialogTitle className="text-2xl font-semibold tracking-tight">
            {t.superuser.createOrganizationTitle}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            {t.superuser.createOrganizationDescription}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <OrganizationFormFields
            idPrefix="create-org"
            name={name}
            slug={slugValue}
            onNameChange={(value) => {
              setName(value);
              if (!slugTouched) setSlug(createSlug(value));
            }}
            onSlugChange={(value) => {
              setSlugTouched(value.length > 0);
              setSlug(value);
            }}
            invalidField={invalidField}
            error={error}
          />

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold active:scale-[0.98] sm:min-w-44"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {loading ? t.superuser.creatingOrg : t.superuser.createOrgSubmit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditOrganizationDialog({
  org,
  open,
  onOpenChange,
}: {
  org: OrganizationFormTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [name, setName] = useState(org.name);
  const [slug, setSlug] = useState(org.slug);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<InvalidField>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInvalidField(null);

    const parsed = organizationAdminUpdateSchema.safeParse({
      organizationId: org.id,
      name,
      slug,
    });
    if (!parsed.success) {
      if (parsed.error.issues.some((issue) => issue.path[0] === "name")) {
        setInvalidField("name");
        setError(t.superuser.invalidOrgName);
      } else {
        setInvalidField("slug");
        setError(t.superuser.invalidOrgSlug);
      }
      return;
    }

    setLoading(true);
    try {
      await superuserUpdateOrganizationAction(parsed.data);
      toast.success(t.superuser.orgUpdated);
      router.refresh();
      onOpenChange(false);
    } catch (err) {
      setError(resolveActionError(err, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className={SHEET_DIALOG_CLASS} showCloseButton={!loading}>
        <DialogHeader className="gap-1.5 text-left">
          <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-brand">
            {t.superuser.editOrganization}
          </p>
          <DialogTitle className="text-2xl font-semibold tracking-tight">
            {t.superuser.editOrganizationTitle}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            {t.superuser.editOrganizationDescription}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <OrganizationFormFields
            idPrefix="edit-org"
            name={name}
            slug={slug}
            onNameChange={setName}
            onSlugChange={setSlug}
            invalidField={invalidField}
            error={error}
          />

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="min-h-11 rounded-full px-5 sm:min-w-28"
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="min-h-11 gap-2 rounded-full px-6 font-semibold active:scale-[0.98] sm:min-w-44"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {loading ? t.superuser.saving : t.superuser.saveChanges}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
