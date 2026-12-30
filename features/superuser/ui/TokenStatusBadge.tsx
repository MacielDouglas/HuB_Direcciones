import { Ban, CheckCheck, CircleDot } from "lucide-react";
import type { TokenStatus } from "../domain/token-status";

interface TokenStatusBadgeProps {
  status: TokenStatus;
  labels: { active: string; used: string; invalid: string };
}

export function TokenStatusBadge({ status, labels }: TokenStatusBadgeProps) {
  if (status === "used") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
        <CheckCheck className="size-3.5" aria-hidden="true" />
        {labels.used}
      </span>
    );
  }
  if (status === "invalid") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
        <Ban className="size-3.5" aria-hidden="true" />
        {labels.invalid}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/50 bg-brand/20 px-2.5 py-1 text-xs font-semibold text-foreground">
      <CircleDot className="size-3.5 text-brand" aria-hidden="true" />
      {labels.active}
    </span>
  );
}
