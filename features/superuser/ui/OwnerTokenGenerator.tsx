"use client";

import { Button } from "@/components/ui/button";
import {
  createOwnerOnboardingTokenAction,
  getOwnerOnboardingTokensAction,
} from "@/features/invitations/applications/inviteToken.action";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Check, Copy, Loader2, Ticket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { type OwnerOnboardingToken, toOwnerOnboardingToken } from "../utils/ownerToken";

export function OwnerTokenGenerator({
  initialTokens,
}: {
  initialTokens: OwnerOnboardingToken[];
}) {
  const { locale, t } = useI18n();
  const tokensI18n = t.superuser.ownerTokens;
  const dateLocale = locale === "pt" ? "pt-BR" : "es-419";
  const [tokens, setTokens] = useState<OwnerOnboardingToken[]>(initialTokens);
  const [loading, setLoading] = useState(false);
  const [newToken, setNewToken] = useState<OwnerOnboardingToken | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    try {
      const created = await createOwnerOnboardingTokenAction();
      const list = await getOwnerOnboardingTokensAction();
      const mapped = list.map(toOwnerOnboardingToken);
      setTokens(mapped);
      setNewToken(mapped.find((item) => item.id === created.id) ?? null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tokensI18n.error);
    } finally {
      setLoading(false);
    }
  }

  async function copyToken(id: string, token: string) {
    try {
      await navigator.clipboard.writeText(token);
    } catch {
      toast.error(t.errors.generic);
      return;
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1500);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Ticket className="size-4 shrink-0 text-brand" aria-hidden="true" />
          {tokensI18n.tokenHint}
        </p>
        <Button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          aria-busy={loading}
          className="min-h-11 w-full gap-2 rounded-full px-5 font-semibold active:scale-[0.98] sm:w-auto"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Ticket className="size-4" aria-hidden="true" />
          )}
          {loading ? tokensI18n.generating : tokensI18n.generate}
        </Button>
      </div>

      {newToken ? (
        <div className="rounded-2xl border border-brand/35 bg-brand/5 p-4">
          <p className="text-sm font-medium text-foreground">{tokensI18n.newTokenExpires}</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="min-w-0 flex-1 rounded-xl border border-brand/25 bg-background px-3 py-2.5 text-center font-mono text-lg font-semibold tracking-[0.22em] text-foreground sm:text-left">
              {newToken.token}
            </code>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => copyToken(newToken.id, newToken.token)}
              aria-label={tokensI18n.copyToken}
              className="size-11 shrink-0 rounded-full bg-background"
            >
              {copiedId === newToken.id ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {tokens.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {tokensI18n.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tokens.map((token) => {
            const isUsed = Boolean(token.usedAt);
            const isExpired = !isUsed && new Date(token.expiresAt).getTime() <= Date.now();
            const status = isUsed
              ? tokensI18n.usedBy.replace(
                  "{name}",
                  token.usedBy?.name ?? token.usedBy?.email ?? "—",
                )
              : isExpired
                ? tokensI18n.expired
                : tokensI18n.available;
            return (
              <li
                key={token.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <code className="font-mono text-base font-semibold tracking-[0.18em] text-foreground">
                    {token.token}
                  </code>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "font-medium",
                        isUsed
                          ? "text-muted-foreground"
                          : isExpired
                            ? "text-destructive"
                            : "text-brand",
                      )}
                    >
                      {status}
                    </span>
                    {" · "}
                    {tokensI18n.createdOn.replace(
                      "{date}",
                      new Date(token.createdAt).toLocaleDateString(dateLocale),
                    )}
                  </p>
                </div>
                {!isUsed && !isExpired ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => copyToken(token.id, token.token)}
                    className="min-h-11 shrink-0 gap-1.5 rounded-full px-3 text-xs font-medium"
                  >
                    {copiedId === token.id ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    {tokensI18n.copyToken}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
