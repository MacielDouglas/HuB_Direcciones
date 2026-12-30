import type { MonthlyPoint } from "../domain/dashboard-metrics";

export interface OverviewGrowthPoint extends MonthlyPoint {
  label: string;
}

interface OverviewGrowthChartProps {
  title: string;
  hint: string;
  emptyText: string;
  ariaLabel: string;
  points: OverviewGrowthPoint[];
}

export function OverviewGrowthChart({
  title,
  hint,
  emptyText,
  ariaLabel,
  points,
}: OverviewGrowthChartProps) {
  const max = Math.max(1, ...points.map((point) => point.count));
  const total = points.reduce((sum, point) => sum + point.count, 0);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
        </div>
        <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{total}</p>
      </div>

      {total === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={ariaLabel}
            className="mt-6 flex h-44 items-end gap-2 sm:gap-4"
          >
            {points.map((point) => {
              const height = point.count === 0 ? 0 : Math.max(6, (point.count / max) * 100);
              const isCurrent = point === points[points.length - 1];
              return (
                <div key={point.key} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                  <span className="mb-1.5 text-center font-mono text-xs font-semibold tabular-nums text-foreground">
                    {point.count}
                  </span>
                  <div className="flex h-32 items-end justify-center">
                    <div
                      className="w-full max-w-12 rounded-t-lg bg-surface-subtle-light dark:bg-surface-subtle-dark"
                      style={{ height: `${height}%` }}
                    >
                      {point.count > 0 ? (
                        <div
                          className={
                            isCurrent
                              ? "size-full rounded-t-lg bg-brand"
                              : "size-full rounded-t-lg bg-foreground/75"
                          }
                        />
                      ) : null}
                    </div>
                  </div>
                  <span className="mt-2 truncate text-center text-xs capitalize text-muted-foreground">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>

          <ul className="sr-only">
            {points.map((point) => (
              <li key={point.key}>
                {point.label}: {point.count}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
