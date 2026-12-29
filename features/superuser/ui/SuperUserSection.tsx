import type { ReactNode } from "react";

interface SuperUserSectionProps {
  step: string;
  title: string;
  hint: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SuperUserSection({ step, title, hint, action, children }: SuperUserSectionProps) {
  return (
    <section className="mt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-brand">
            {step}
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{hint}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
