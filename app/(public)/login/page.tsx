import { LanguageSelector } from "@/components/LanguageSelector";
import { LinkDemo } from "@/components/LinkDemo";
import LoginButton from "@/components/LoginButton";
import DarkModeButton from "@/components/ui/DarkModeButton";
import { getServerDictionary } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { House } from "lucide-react";
import type { Metadata, Viewport } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerDictionary();
  return {
    title: t.login.title,
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Direcciones",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#161310" },
  ],
};

/**
 * Rota desenhada sobre as avenidas do mapa (viewBox 500×500).
 * Começa na borda esquerda (y=170) e termina na borda inferior (x=362),
 * os dois pontos onde o pino de destino cruza a emenda do painel.
 */
const ROUTE_PATH =
  "M -10 170 H 142 Q 158 170 158 186 V 264 Q 158 280 174 280 H 228 Q 244 280 244 296 V 324 Q 244 340 260 340 H 294 Q 310 340 310 356 V 424 Q 310 440 326 440 H 346 Q 362 440 362 456 V 520";

function BrandMark() {
  return (
    <svg
      className="h-9 w-9 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2"
        stroke="#ff6828"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 6v6m0 0 3-3m-3 3-3-3"
        stroke="#ff6828"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DestinationPin({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none select-none", className)} aria-hidden="true">
      <div className="login-dest grid size-[66px] place-items-center rounded-full border-2 border-brand bg-[var(--login-panel)] lg:size-[78px]">
        <span className="grid size-[50px] place-items-center rounded-full bg-brand text-brand-foreground lg:size-[60px]">
          <House className="size-[22px] lg:size-7" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function RouteMap() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 500 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      {/* Quadras */}
      <g>
        <rect className="login-map-block" x="104" y="80" width="44" height="40" rx="4" />
        <rect className="login-map-block" x="214" y="80" width="22" height="40" rx="4" />
        <rect className="login-map-block" x="372" y="80" width="48" height="40" rx="4" />
        <rect className="login-map-block" x="180" y="182" width="52" height="30" rx="4" />
        <rect className="login-map-block" x="322" y="182" width="32" height="30" rx="4" />
        <rect className="login-map-block" x="100" y="232" width="48" height="40" rx="4" />
        <rect className="login-map-block" x="256" y="232" width="40" height="40" rx="4" />
        <rect className="login-map-block" x="376" y="292" width="46" height="38" rx="4" />
        <rect className="login-map-block" x="104" y="352" width="42" height="38" rx="4" />
        <rect className="login-map-block" x="46" y="292" width="24" height="38" rx="4" />
        <rect className="login-map-block" x="376" y="352" width="46" height="38" rx="4" />
        <rect className="login-map-block" x="256" y="452" width="46" height="30" rx="4" />
        <rect className="login-map-block" x="444" y="452" width="24" height="30" rx="4" />
      </g>

      {/* Praça com lago */}
      <g>
        <path
          className="login-map-park"
          d="M172 372C176 352 204 346 222 356c16 10 18 36 8 54-10 18-38 22-52 8-12-12-12-30-6-46Z"
        />
        <ellipse
          className="login-map-pond"
          cx="204"
          cy="392"
          rx="17"
          ry="10"
          transform="rotate(-18 204 392)"
        />
        <circle className="login-map-tree" cx="183" cy="365" r="2.2" />
        <circle className="login-map-tree" cx="224" cy="414" r="2.2" />
        <circle className="login-map-tree" cx="185" cy="422" r="2" />
      </g>

      {/* Ruas secundárias */}
      <path
        className="login-map-line"
        d="M40 -20V520M206 -20V520M430 -20V520M480 -20V520M-20 70H520M-20 130H520M-20 220H520M-20 400H520M-20 490H520"
      />

      {/* Avenidas (a rota corre sobre elas) */}
      <path
        className="login-map-avenue"
        d="M90 -20V520M158 -20V520M244 -20V520M310 -20V520M362 -20V520M-20 170H520M-20 280H520M-20 340H520M-20 440H520"
      />

      {/* Rota percorrida */}
      <path className="login-route" d={ROUTE_PATH} />

      {/* Pins com os estados reais do mapa: confirmado, pendente e sugerido */}
      <g className="login-pin login-pin-1">
        <text className="login-map-label" x="154" y="151" textAnchor="middle">
          31
        </text>
        <circle className="login-pin-solid" cx="154" cy="174" r="9.5" />
        <path className="login-pin-check" d="M149.8 174.2l2.9 2.9 5.3-6" />
      </g>
      <g className="login-pin login-pin-2">
        <text className="login-map-label" x="173" y="230" textAnchor="start">
          27
        </text>
        <circle className="login-pin-hollow" cx="158" cy="226" r="8.5" />
      </g>
      <g className="login-pin login-pin-3">
        <text className="login-map-label" x="202" y="259" textAnchor="middle">
          24
        </text>
        <circle className="login-pin-dashed" cx="202" cy="280" r="8.5" />
      </g>
      <g className="login-pin login-pin-4">
        <text className="login-map-label" x="325" y="392" textAnchor="start">
          18
        </text>
        <circle className="login-pin-solid" cx="310" cy="388" r="9.5" />
        <path className="login-pin-check" d="M305.8 388.2l2.9 2.9 5.3-6" />
      </g>
    </svg>
  );
}

export default async function LoginPage() {
  const t = await getServerDictionary();
  const welcomeWords = t.login.welcome.trim().split(/\s+/);
  const lastWord = welcomeWords.pop() ?? "";
  const firstLine = welcomeWords.join(" ");

  return (
    <div className="login-root relative flex min-h-dvh flex-col bg-background text-foreground lg:grid lg:grid-cols-12">
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 pl-5 pr-5 pt-[calc(env(safe-area-inset-top,0px)+0.9rem)] sm:pl-8 sm:pr-8 lg:pl-12 lg:pr-6 lg:pt-[calc(env(safe-area-inset-top,0px)+1.75rem)] xl:pl-20 xl:pr-8">
        <div className="login-enter flex items-center gap-2.5 text-foreground lg:text-foreground">
          <BrandMark />
          <span className="text-[17px] font-semibold tracking-tight">Direcciones</span>
        </div>
        <div
          className="login-enter flex items-center gap-2 text-foreground"
          style={{
            animationDelay: "80ms",
            ...(typeof matchMedia === "function" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
              ? { animationDelay: "0ms" }
              : {}),
          }}
        >
          <DarkModeButton
            className="size-11 min-h-11 min-w-11 rounded-full border border-border/60 text-foreground hover:bg-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            iconClassName="text-current"
          />
          <LanguageSelector
            compact
            className="border-border/60 text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
        </div>
      </header>

      {/* Painel do mapa: no mobile fica no topo; no desktop, à direita */}
      <div className="relative lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:min-h-dvh">
        <div className="login-panel relative h-[clamp(12rem,30svh,60vw)] overflow-hidden rounded-xl lg:absolute lg:inset-0 lg:h-auto lg:rounded-none">
          <RouteMap />
        </div>
        <DestinationPin className="absolute bottom-0 left-[72.4%] z-10 -translate-x-1/2 translate-y-1/2 lg:hidden" />
        <DestinationPin className="absolute left-0 top-[34%] z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block" />
      </div>
      {/* Conteúdo editorial e ações */}
      <section
        aria-labelledby="login-title"
        className="relative z-10 flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.75rem)] pt-14 sm:px-8 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:min-h-dvh lg:justify-center lg:px-12 lg:pb-16 lg:pt-32 xl:px-20 mx-auto"
      >
        <div className="w-full max-w-[30rem] lg:max-w-[44rem]">
          <h1
            id="login-title"
            className="mt-6 text-[clamp(2.5rem,8vw,3.5rem)] font-bold leading-[0.95] tracking-tight lg:mt-8"
          >
            <span
              className="login-enter block"
              style={{
                animationDelay: "120ms",
                ...(typeof matchMedia === "function" &&
                matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? { animationDelay: "0ms" }
                  : {}),
              }}
            >
              {firstLine}
            </span>
            {lastWord && (
              <span
                className="login-enter login-outline block"
                style={{
                  animationDelay: "220ms",
                  ...(typeof matchMedia === "function" &&
                  matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? { animationDelay: "0ms" }
                    : {}),
                }}
              >
                {lastWord}
              </span>
            )}
          </h1>

          <p
            className="login-enter mt-5 max-w-[30ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base lg:mt-7 lg:max-w-[34ch] lg:text-lg"
            style={{
              animationDelay: "320ms",
              ...(typeof matchMedia === "function" &&
              matchMedia("(prefers-reduced-motion: reduce)").matches
                ? { animationDelay: "0ms" }
                : {}),
            }}
          >
            {t.login.withGoogle}
          </p>

          <div
            className="login-enter mt-7 w-full max-w-[21.5rem] lg:mt-9 lg:max-w-[23rem]"
            style={{
              animationDelay: "420ms",
              ...(typeof matchMedia === "function" &&
              matchMedia("(prefers-reduced-motion: reduce)").matches
                ? { animationDelay: "0ms" }
                : {}),
            }}
          >
            <LoginButton />
          </div>

          <div
            className="login-enter mt-2 w-full max-w-[21.5rem] lg:mt-2.5 lg:max-w-[23rem]"
            style={{
              animationDelay: "500ms",
              ...(typeof matchMedia === "function" &&
              matchMedia("(prefers-reduced-motion: reduce)").matches
                ? { animationDelay: "0ms" }
                : {}),
            }}
          >
            <LinkDemo />
          </div>

          <p
            className="login-enter mt-4 max-w-[21.5rem] text-[13px] leading-relaxed text-muted-foreground lg:mt-4 lg:text-sm"
            style={{
              animationDelay: "600ms",
              ...(typeof matchMedia === "function" &&
              matchMedia("(prefers-reduced-motion: reduce)").matches
                ? { animationDelay: "0ms" }
                : {}),
            }}
          >
            {t.login.afterLoginHint}
          </p>
        </div>
      </section>
    </div>
  );
}
