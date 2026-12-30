"use client";

import { useHaptic } from "@/app/hooks/useHaptic";
import { LanguageSelector } from "@/components/LanguageSelector";
import LogoutButton from "@/components/LogoutButton";
import DarkModeButton from "@/components/ui/DarkModeButton";
import { Logo } from "@/components/ui/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Languages, Moon, Settings, Shield, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";

interface HeaderProps {
  session: {
    user: {
      name: string | null;
      email: string;
      image?: string | null | undefined;
    };
  };
  role?: string | null;
  organization: { slug: string; name: string } | null;
  isSuperUser?: boolean;
}

export default function Header({ session, role, organization, isSuperUser = false }: HeaderProps) {
  const { t } = useI18n();
  const router = useRouter();
  const { vibrate } = useHaptic();

  // showControls: só se tem organização ativa OU é superuser
  // hasPerson removido - se não tem org ativa, não mostra controles
  const showControls = Boolean(organization?.slug) || isSuperUser;
  const homeHref = isSuperUser
    ? "/super/admin"
    : organization?.slug
      ? `/org/${organization.slug}/home`
      : "/welcome";

  const userInitial = session.user.name
    ? session.user.name.trim().charAt(0).toUpperCase()
    : session.user.email.charAt(0).toUpperCase();

  // Profile menu dropdown (avatar) - Radix controla o estado
  const profileMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          onClick={() => vibrate("light")}
          aria-label={t.header.profile}
          className="h-11 w-11 rounded-full text-foreground hover:bg-accent active:scale-95 transition-colors"
        >
          <Avatar className="h-11 w-11 rounded-full">
            <AvatarImage
              src={session.user.image ?? ""}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <AvatarFallback className="bg-muted text-muted-foreground font-medium">
              {userInitial}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-[18rem]">
        <div className="px-3 py-2.5 border-b border-border">
          <p className="font-medium text-sm truncate">{session.user.name ?? "—"}</p>
          <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/user")}
          className="flex items-center gap-2 px-2 py-1.5 text-sm"
        >
          <UserRound className="h-4 w-4" aria-hidden="true" />
          {t.header.profile}
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="flex items-center gap-2 px-2 py-1.5 text-sm">
          <Settings className="h-4 w-4" aria-hidden="true" />
          {t.header.settings}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2 px-2 py-1.5 text-sm">
          <Languages className="h-4 w-4" aria-hidden="true" />
          {t.header.language}
          <LanguageSelector compact />
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2 px-2 py-1.5 text-sm">
          <Moon className="h-4 w-4" aria-hidden="true" />
          {t.header.theme}
          <DarkModeButton className="ml-auto" />
        </DropdownMenuItem>
        {(role === "owner" || isSuperUser) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                router.push(
                  organization?.slug ? `/org/${organization.slug}/admin` : "/super/admin",
                );
              }}
              className="flex items-center gap-2 px-2 py-1.5 text-sm text-brand font-medium"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              {isSuperUser ? t.header.superAdmin : t.header.admin}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild>
          <LogoutButton className="w-full justify-start gap-2 px-2 py-1.5 text-sm text-destructive focus:bg-destructive/10 focus:text-destructive" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // Header principal - MINIMALISTA, avatar à DIREITA (circular)
  return (
    <header
      className="sticky top-0 z-30 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-16 md:px-6">
        {/* Lado ESQUERDO: Logo */}
        <div className="flex min-w-0 items-center gap-3">
          {/* Logo / Home link */}
          {showControls ? (
            <a
              href={homeHref}
              className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              aria-label={t.header.goToHome}
            >
              <Logo size="md" />
            </a>
          ) : (
            <Logo size="md" />
          )}
        </div>

        {/* Centro: Ações desktop (theme, language) */}
        <div className="hidden md:flex items-center gap-1">
          <DarkModeButton className="h-10 w-10 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:focus-visible:outline-brand" />
          <LanguageSelector compact />
        </div>

        {/* Lado DIREITO: 
           - Mobile: apenas Avatar (dropdown já tem logout)
           - Desktop: Avatar + LogoutButton visível */}
        <div className="flex items-center gap-2">
          {/* Desktop: LogoutButton visível para acesso rápido */}
          <div className="hidden md:flex">
            {showControls && <LogoutButton className="h-10 min-w-[90px] rounded-xl px-3" />}
          </div>
          {/* Mobile + Desktop: Avatar sempre visível */}
          {showControls && <>{profileMenu}</>}
        </div>
      </div>
    </header>
  );
}
