"use client";

import LogoutButton from "@/components/LogoutButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { accessTokenSchema } from "@/features/invitations/domain/access-token";
import { DeleteAccountButton } from "@/features/user/ui/components/DeleteAccountButton";
import { resolveActionError } from "@/lib/action-error";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  KeyRound,
  Loader2,
  MapPinned,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { redeemWelcomeTokenAction } from "../../applications/inviteToken.action";

interface WelcomeScreenProps {
  userEmail: string;
}

type SuccessOrg = { name: string; slug: string };

const ERROR_TOAST = {
  invalid: "tokenInvalid",
  used: "tokenUsed",
  expired: "tokenExpired",
  already_in_org: "alreadyInOrg",
  unauthorized: "tokenError",
  rate_limited: "tooManyAttempts",
  other: "tokenError",
} as const;

function formatToken(token: string): string {
  return token.replace(/(.{3})(?=.)/g, "$1 ");
}

export function WelcomeScreen({ userEmail }: WelcomeScreenProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [token, setToken] = useState("");
  const [needsOrgName, setNeedsOrgName] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [orgNameError, setOrgNameError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successOrg, setSuccessOrg] = useState<SuccessOrg | null>(null);

  // O botão só fica ativo quando o Zod confirma que o token tem exatamente
  // 9 caracteres alfanuméricos (sem ambíguos).
  const tokenValid = useMemo(() => accessTokenSchema.safeParse(token).success, [token]);

  async function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    const parsedToken = accessTokenSchema.safeParse(token);
    if (!parsedToken.success) {
      toast.error(t.invitations.tokenInvalidFormat);
      return;
    }

    if (needsOrgName && orgName.trim().length < 2) {
      setOrgNameError(t.invitations.orgNameInvalid);
      return;
    }
    setOrgNameError(null);

    setLoading(true);
    try {
      const result = await redeemWelcomeTokenAction({
        token: parsedToken.data,
        name: needsOrgName ? orgName.trim() : undefined,
      });

      if (result.kind === "owner_needs_name") {
        setNeedsOrgName(true);
        return;
      }

      if (result.kind === "error") {
        toast.error(t.invitations[ERROR_TOAST[result.code]]);
        return;
      }

      setSuccessOrg(result.org);
    } catch (error) {
      toast.error(resolveActionError(error, t));
    } finally {
      setLoading(false);
    }
  }

  const goToOrg = () => {
    if (!successOrg) return;
    router.push(`/org/${successOrg.slug}/home`);
    router.refresh();
  };

  const sessionFooter = (
    <div className="mt-6 border-t border-border pt-5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-surface-subtle-light text-foreground dark:bg-surface-subtle-dark">
          <UserRound className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            {t.invitations.welcomeSessionTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t.invitations.welcomeSessionHint}
          </p>
          <p className="mt-1.5 truncate font-mono text-[0.65rem] text-muted-foreground">
            {t.invitations.welcomeSignedInAs.replace("{email}", userEmail)}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <LogoutButton className="min-h-11 rounded-full" />
        <DeleteAccountButton userEmail={userEmail} />
      </div>
    </div>
  );

  const steps = [
    t.invitations.welcomeStep1,
    t.invitations.welcomeStep2,
    t.invitations.welcomeStep3,
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
        <section
          aria-labelledby="welcome-title"
          className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-surface-dark p-6 text-white sm:p-8"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 500 500"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1" className="text-white/10">
              <path d="M-40 90 C 80 30 180 150 300 100 S 460 40 560 120" />
              <path d="M-40 170 C 90 110 190 230 310 180 S 470 120 560 200" />
              <path d="M-40 400 C 100 340 210 450 340 390 S 480 330 560 400" />
            </g>
            <path
              d="M40 420 C 120 370 160 430 230 320 S 350 250 450 110"
              fill="none"
              stroke="#ff6828"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="2 10"
            />
            <circle cx="230" cy="320" r="7" fill="#ff6828" />
            <circle
              cx="230"
              cy="320"
              r="17"
              fill="none"
              stroke="#ff6828"
              strokeOpacity="0.35"
              strokeWidth="2"
            />
          </svg>

          <div className="relative">
            <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-brand">
              <MapPinned className="size-3.5" aria-hidden="true" />
              {t.invitations.welcomeEyebrow}
            </p>
            <h1
              id="welcome-title"
              className="mt-4 max-w-md text-[2.4rem] font-semibold leading-[0.95] tracking-[-0.04em] text-white sm:text-5xl"
            >
              {t.invitations.welcomeHeadline}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">
              {t.invitations.welcomeLead}
            </p>
          </div>

          <div className="relative mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-white/45">
                {t.invitations.welcomeStepsTitle}
              </h2>
              <span className="rounded-full border border-brand/40 px-3 py-1 font-mono text-[0.62rem] text-brand">
                {t.invitations.welcomeTokenBadge}
              </span>
            </div>
            <ol className="mt-4 flex flex-col gap-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 font-mono text-[0.65rem] font-semibold text-brand">
                    {index + 1}
                  </span>
                  <p className="pt-0.5 text-sm leading-relaxed text-white/75">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="welcome-form-title"
          className="flex flex-col justify-between rounded-[2rem] border border-border bg-card p-5 sm:p-7"
        >
          {successOrg ? (
            <div className="flex flex-col gap-5">
              <div>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-brand">
                  {t.invitations.welcomeCardTitle}
                </p>
                <h2
                  id="welcome-form-title"
                  className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                >
                  {t.invitations.welcomeReadyTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t.invitations.goToOrgHint}
                </p>
              </div>
              <Button
                type="button"
                onClick={goToOrg}
                autoFocus
                className="min-h-12 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98]"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
                {t.invitations.goToOrg.replace("{orgName}", successOrg.name)}
              </Button>
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-brand">
                    {t.invitations.welcomeEyebrow}
                  </p>
                  <h2
                    id="welcome-form-title"
                    className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                  >
                    {needsOrgName
                      ? t.invitations.welcomeOrgNameTitle
                      : t.invitations.welcomeFormTitle}
                  </h2>
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
                  {needsOrgName ? (
                    <Building2 className="size-5" aria-hidden="true" />
                  ) : (
                    <KeyRound className="size-5" aria-hidden="true" />
                  )}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {needsOrgName ? t.invitations.welcomeNextStep : t.invitations.welcomeFormHint}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
                {needsOrgName ? (
                  <>
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand/25 bg-brand/5 px-4 py-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
                          {t.invitations.tokenLabel}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-sm font-semibold tracking-[0.14em] text-foreground">
                          {formatToken(token)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setNeedsOrgName(false);
                          setOrgNameError(null);
                        }}
                        className="min-h-11 shrink-0 gap-1.5 rounded-full px-3 text-xs font-medium"
                      >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        {t.invitations.welcomeChangeToken}
                      </Button>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="welcome-org-name">{t.invitations.orgNameLabel}</Label>
                      <Input
                        id="welcome-org-name"
                        value={orgName}
                        onChange={(event) => {
                          setOrgName(event.target.value);
                          if (orgNameError) setOrgNameError(null);
                        }}
                        placeholder={t.invitations.orgNamePlaceholder}
                        maxLength={50}
                        autoComplete="organization"
                        autoFocus
                        aria-invalid={Boolean(orgNameError) || undefined}
                        aria-describedby={orgNameError ? "welcome-org-name-error" : undefined}
                        className="h-12"
                      />
                      {orgNameError ? (
                        <p
                          id="welcome-org-name-error"
                          role="alert"
                          className="text-sm text-destructive"
                        >
                          {orgNameError}
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 max-w-xs mx-auto">
                    <Label htmlFor="welcome-token">{t.invitations.tokenLabel}</Label>
                    <InputOTP
                      id="welcome-token"
                      maxLength={9}
                      value={token}
                      onChange={(value) =>
                        setToken(
                          value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, "")
                            .slice(0, 9),
                        )
                      }
                      inputMode="text"
                      pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                      autoComplete="one-time-code"
                      autoCapitalize="characters"
                      spellCheck={false}
                      autoFocus
                      containerClassName="gap-2"
                      aria-label={t.invitations.tokenLabel}
                      aria-describedby="welcome-token-hint"
                      className="w-full max-w-xs"
                    >
                      {[0, 1, 2].map((group) => (
                        <InputOTPGroup key={group} className="rounded-xl">
                          {[0, 1, 2].map((slot) => (
                            <InputOTPSlot
                              key={slot}
                              index={group * 3 + slot}
                              className="h-12 w-8 font-mono text-base font-semibold uppercase sm:w-10 sm:text-lg"
                            />
                          ))}
                        </InputOTPGroup>
                      ))}
                    </InputOTP>
                    <p
                      id="welcome-token-hint"
                      className="text-xs leading-relaxed text-muted-foreground text-center"
                    >
                      {t.invitations.tokenHint}
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={!tokenValid || loading}
                  aria-busy={loading}
                  className="min-h-12 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98]"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : needsOrgName ? (
                    <Building2 className="size-4" aria-hidden="true" />
                  ) : (
                    <KeyRound className="size-4" aria-hidden="true" />
                  )}
                  {loading
                    ? needsOrgName
                      ? t.invitations.creatingOrg
                      : t.invitations.entering
                    : needsOrgName
                      ? t.organizations.createOrg
                      : t.invitations.enterWithToken}
                </Button>
              </form>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                {t.invitations.welcomeNeedHelp}
              </p>
            </div>
          )}

          {sessionFooter}
        </section>
      </div>
    </div>
  );
}
