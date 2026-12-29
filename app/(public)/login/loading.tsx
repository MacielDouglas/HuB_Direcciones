import { Skeleton } from "@/components/ui/skeleton";
import { getServerDictionary } from "@/lib/i18n/server";

export default async function LoginLoading() {
  const t = await getServerDictionary();
  return (
    <div
      aria-label={t.common.loadingLabels.login}
      aria-busy="true"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center bg-background px-4 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] dark:bg-[#000000] overflow-hidden"
    >
      {/* Elementos orgânicos flutuantes no loading */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-brand/10 blur-[120px] animate-float"
          style={{ animationDuration: "8s", animationDelay: "0s" }}
          aria-hidden="true"
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-brand/5 blur-[100px] animate-float"
          style={{ animationDuration: "10s", animationDelay: "2s" }}
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6 text-center">
        <header className="flex flex-col items-center gap-3">
          <Skeleton
            className="size-24 rounded-3xl bg-brand animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          />
          <div className="flex flex-col items-center gap-2">
            <Skeleton
              className="h-10 w-60 bg-muted animate-fade-in-up"
              style={{ animationDelay: "0.2s" }}
            />
            <Skeleton
              className="h-5 w-64 bg-muted animate-fade-in-up"
              style={{ animationDelay: "0.3s" }}
            />
          </div>
        </header>

        <Skeleton
          className="h-11 w-full rounded-full bg-brand animate-fade-in-up"
          style={{ animationDelay: "0.4s" }}
        />

        <div className="flex w-full flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-center">
          <Skeleton
            className="h-11 w-full rounded-full bg-muted/50 sm:w-36 animate-fade-in-up"
            style={{ animationDelay: "0.5s" }}
          />
          <Skeleton
            className="h-11 w-full rounded-full bg-muted/50 sm:w-28 animate-fade-in-up"
            style={{ animationDelay: "0.6s" }}
          />
        </div>
      </div>
    </div>
  );
}
