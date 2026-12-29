import { Skeleton } from "@/components/ui/skeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function OrgHomeLoading() {
  const t = await getServerDictionary();
  return (
    <div
      aria-label={t.common.loadingLabels.home}
      aria-busy="true"
      className="mx-auto w-full max-w-3xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8"
    >
      <section className="relative overflow-hidden rounded-xl bg-surface-dark text-white">
        <Skeleton className="absolute inset-0 size-full bg-brand/10" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-1/3 rounded-md bg-brand/25" />
            <Skeleton className="h-[clamp(1.5rem,5vw,2rem)] w-[60%] rounded-lg bg-white/20" />
          </div>
          <Skeleton className="mt-3 h-4 w-1/2 rounded-md bg-white/15" />
        </div>
      </section>

      <div className="mt-8 space-y-8">
        {/* Cartões */}
        <section className="flex flex-col gap-4">
          <Skeleton className="h-5 w-1/3 rounded-md bg-muted" />
          <Skeleton className="mt-4 h-[200px] w-full rounded-xl border border-border bg-card" />
        </section>

        {/* Cadastrar endereço */}
        <Skeleton className="h-12 w-full rounded-full bg-brand/80" />

        {/* Agenda */}
        <section aria-hidden>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-40 rounded-md bg-muted" />
            <Skeleton className="h-4 w-32 rounded-md bg-muted" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <Skeleton className="h-9 w-9 shrink-0 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded-md bg-muted" />
                <Skeleton className="h-3 w-1/2 rounded-md bg-muted" />
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <Skeleton className="h-9 w-9 shrink-0 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded-md bg-muted" />
                <Skeleton className="h-3 w-1/2 rounded-md bg-muted" />
              </div>
            </div>
          </div>
        </section>

        {/* Administração */}
        <Skeleton className="mt-8 h-11 w-full rounded-full border border-border bg-card" />

        {/* Reuniões */}
        <Skeleton className="mt-8 h-48 rounded-xl border border-meeting/25 bg-meeting/20" />
      </div>
    </div>
  );
}
