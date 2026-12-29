import { Skeleton } from "@/components/ui/skeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function SuperAdminLoading() {
  const t = await getServerDictionary();
  return (
    <div
      aria-label={t.common.loadingLabels.superAdmin}
      aria-busy="true"
      className="mx-auto w-full max-w-5xl px-4 pb-[max(4rem,env(safe-area-inset-bottom,0px))] pt-5 md:px-8 md:pt-8"
    >
      <section className="relative overflow-hidden rounded-xl bg-surface-dark text-white">
        <Skeleton className="absolute inset-0 size-full bg-brand/10" />
        <div className="relative z-10 flex flex-col gap-7 p-6 sm:p-8 md:p-10">
          <div>
            <Skeleton className="h-5 w-1/3 rounded-md bg-brand/25" />
            <Skeleton className="mt-4 h-[clamp(2.5rem,8vw,4rem)] w-[70%] rounded-lg bg-white/20" />
            <Skeleton className="mt-4 h-4 w-[60%] rounded-md bg-white/15" />
            <Skeleton className="mt-5 h-4 w-1/3 rounded-md bg-white/10" />
          </div>

          {/* Estatísticas */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-4">
            <div className="bg-surface-dark px-4 py-3.5">
              <Skeleton className="h-5 w-1/3 rounded-md bg-white/10" />
              <Skeleton className="mt-1.5 h-6 w-24 rounded-md bg-white/10 sm:h-8 sm:w-32" />
            </div>
            <div className="bg-surface-dark px-4 py-3.5">
              <Skeleton className="h-5 w-1/3 rounded-md bg-white/10" />
              <Skeleton className="mt-1.5 h-6 w-24 rounded-md bg-white/10 sm:h-8 sm:w-32" />
            </div>
            <div className="bg-surface-dark px-4 py-3.5">
              <Skeleton className="h-5 w-1/3 rounded-md bg-white/10" />
              <Skeleton className="mt-1.5 h-6 w-24 rounded-md bg-white/10 sm:h-8 sm:w-32" />
            </div>
            <div className="bg-surface-dark px-4 py-3.5">
              <Skeleton className="h-5 w-1/3 rounded-md bg-white/10" />
              <Skeleton className="mt-1.5 h-6 w-24 rounded-md bg-white/10 sm:h-8 sm:w-32" />
            </div>
          </dl>
        </div>
      </section>

      {/* Seções de organizações, usuários e tokens */}
      <div className="mt-8 space-y-8">
        <Skeleton className="h-5 w-1/3 rounded-md bg-muted" />
        <Skeleton className="mt-4 h-[200px] w-full rounded-xl border border-border bg-card" />
        <Skeleton className="mt-8 h-[300px] w-full rounded-xl border border-border bg-card" />
        <Skeleton className="mt-8 h-[200px] w-full rounded-xl border border-border bg-card" />
      </div>

      {/* Sessão */}
      <section className="mt-10 flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <Skeleton className="h-5 w-48 rounded-md bg-muted" />
          <Skeleton className="mt-1 h-4 w-64 rounded-md bg-muted/50" />
        </div>
        <Skeleton className="h-11 w-[12rem] rounded-full bg-destructive/20" />
      </section>
    </div>
  );
}
