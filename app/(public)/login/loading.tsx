import { Skeleton } from "@/components/ui/skeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function LoginLoading() {
  const t = await getServerDictionary();
  return (
    <div
      aria-label={t.common.loadingLabels.login}
      aria-busy="true"
      className="login-root relative flex min-h-dvh flex-col bg-background lg:grid lg:grid-cols-12"
    >
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between pl-5 pr-5 pt-[calc(env(safe-area-inset-top,0px)+0.9rem)] sm:pl-8 sm:pr-8 lg:pl-12 lg:pr-6 lg:pt-[calc(env(safe-area-inset-top,0px)+1.75rem)] xl:pl-20 xl:pr-8">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-9 rounded-xl bg-brand/25" />
          <Skeleton className="h-4 w-24 rounded-lg bg-muted" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="size-11 rounded-full bg-muted" />
          <Skeleton className="h-11 w-[4.4rem] rounded-full bg-muted" />
        </div>
      </div>

      <div className="relative lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:min-h-dvh">
        <div className="login-panel relative h-[clamp(12rem,30svh,60vw)] overflow-hidden rounded-xl lg:absolute lg:inset-0 lg:h-auto lg:rounded-none">
          <Skeleton className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25" />
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.75rem)] pt-14 sm:px-8 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:min-h-dvh lg:justify-center lg:px-12 lg:pb-16 lg:pt-32 xl:px-20 mx-auto">
        <div className="w-full max-w-[30rem] lg:max-w-[44rem]">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-[clamp(2.5rem,8vw,3.5rem)] w-[60%] rounded-lg bg-muted" />
            <Skeleton className="h-[clamp(2.5rem,8vw,3.5rem)] w-[82%] rounded-lg bg-muted" />
          </div>
          <Skeleton className="mt-5 h-5 w-[72%] max-w-[18rem] rounded-md bg-muted/70" />
          <Skeleton className="mt-7 h-12 w-full max-w-[21.5rem] rounded-full bg-brand/80 lg:h-16 lg:max-w-[23rem]" />
          <Skeleton className="mt-2 h-5 w-44 rounded-md bg-muted/70" />
          <Skeleton className="mt-4 h-4 w-40 rounded-md bg-muted/70" />
        </div>
      </div>
    </div>
  );
}
