import { Skeleton } from "@/components/ui/skeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function WelcomeLoading() {
  const t = await getServerDictionary();
  return (
    <div
      aria-label={t.common.loadingLabels.welcome}
      aria-busy="true"
      className="mx-auto w-full max-w-5xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8"
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
        {/* Cartaz editorial esquerdo */}
        <section className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-dark p-6 text-white sm:p-8">
          <Skeleton className="absolute inset-0 size-full bg-brand/10" />
          <div className="relative z-10 flex flex-col gap-4">
            <Skeleton className="h-5 w-1/3 rounded-md bg-white/20" />
            <Skeleton className="mt-3 h-[2.4rem] w-[80%] rounded-lg bg-white/20" />
            <Skeleton className="mt-4 h-4 w-[60%] rounded-md bg-white/15" />
            <Skeleton className="mt-8 h-4 w-1/3 rounded-md bg-white/10" />
            <ol className="mt-4 flex flex-col gap-3">
              {Array.from({ length: 3 }, (_, i) => i + 1).map((step) => (
                <li key={step} className="flex items-start gap-3">
                  <Skeleton className="size-7 shrink-0 rounded-full bg-white/10" />
                  <Skeleton className="h-5 w-full rounded-md bg-white/10" />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Formulário direito */}
        <section className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 sm:p-7">
          <div className="relative z-10 flex flex-col gap-4">
            <Skeleton className="h-5 w-1/3 rounded-md bg-muted" />
            <Skeleton className="mt-3 h-[2rem] w-[70%] rounded-lg bg-muted" />
            <Skeleton className="mt-4 h-4 w-[50%] rounded-md bg-muted/50" />
            <Skeleton className="mt-5 h-12 w-full rounded-full bg-brand/80" />
            <Skeleton className="mt-4 h-4 w-1/2 rounded-md bg-muted/70" />
          </div>
        </section>
      </div>
    </div>
  );
}
