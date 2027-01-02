import { Skeleton } from "@/components/ui/skeleton";

export default function MeetingSettingsLoading() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-16 pt-5 md:px-8 md:pt-8"
    >
      <Skeleton className="h-11 w-24 rounded-full" />

      <div className="relative overflow-hidden rounded-xl bg-surface-dark p-6 sm:p-8">
        <Skeleton className="h-3 w-44 bg-white/20" />
        <Skeleton className="mt-5 h-10 w-4/5 bg-white/25" />
        <Skeleton className="mt-3 h-4 w-full bg-white/15" />
        <Skeleton className="mt-2 h-4 w-2/3 bg-white/15" />
        <div className="mt-5 flex flex-wrap gap-2">
          <Skeleton className="h-7 w-28 rounded-full bg-white/15" />
          <Skeleton className="h-7 w-40 rounded-full bg-white/10" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1">
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="h-12 rounded-xl" />
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-5 w-56 max-w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((card) => (
            <div key={card} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-xl" />
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_7.5rem]">
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-11 w-full rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-11 w-full rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-3 w-28" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Skeleton className="h-11 w-full rounded-full sm:w-28" />
            <Skeleton className="h-11 w-full rounded-full sm:w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}
