"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageSelector } from "@/components/LanguageSelector";
import DarkModeButton from "@/components/ui/DarkModeButton";
import LogoutButton from "@/components/LogoutButton";
import { useHaptic } from "@/app/hooks/useHaptic";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Settings, UserRound, Menu, X, Shield, Languages, Moon, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Fragment } from "react";
import { Logo } from "@/components/ui/Logo";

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
  hasPerson?: boolean;
}

export default function Header({
  session,
  role,
  organization,
  isSuperUser = false,
  hasPerson = false,
}: HeaderProps) {
  const { t } = useI18n();
  const router = useRouter();
  const { vibrate } = useHaptic();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const showControls = Boolean(organization?.slug) || isSuperUser || hasPerson;
  const homeHref = isSuperUser
    ? "/super/admin"
    : organization?.slug
      ? `/org/${organization.slug}/home`
      : "/welcome";

  // Garante renderização só no cliente
  useEffect(() => setMounted(true), []);

  // Focus trap, scroll lock e inert no main para mobile drawer
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const mainContent = document.getElementById("main-content");

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    mainContent?.setAttribute("inert", "");

    const firstFocusable = mobileDrawerRef.current?.querySelector<HTMLElement>(
      "a[href], button:not([disabled])",
    );
    firstFocusable?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobileMenu();
        return;
      }

      if (e.key !== "Tab") return;
      const focusables = mobileDrawerRef.current?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      root.style.overflow = "";
      body.style.overflow = "";
      mainContent?.removeAttribute("inert");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const openMobileMenu = useCallback(() => {
    vibrate("light");
    setIsMobileMenuOpen(true);
    // showModal garante top layer, backdrop nativo e focus trap do browser
    mobileDrawerRef.current?.showModal();
  }, []);

  const closeMobileMenu = useCallback(() => {
    const active = document.activeElement as HTMLElement | null;
    const isInsideDrawer = !!active && !!mobileDrawerRef.current?.contains(active);
    const isOverlay = !!active && active.tagName === "BUTTON" && active.classList.contains("fixed");
    const shouldRestoreFocus = !!active && (isInsideDrawer || isOverlay);

    setIsMobileMenuOpen(false);
    mobileDrawerRef.current?.close();

    if (shouldRestoreFocus) {
      const restore = () => {
        try {
          (active as HTMLElement).blur();
        } catch {}
        mobileMenuTriggerRef.current?.focus({ preventScroll: true });
      };
      if (typeof queueMicrotask === "function") {
        queueMicrotask(() => requestAnimationFrame(restore));
      } else {
        setTimeout(restore, 0);
      }
    }
  }, []);

  const handleNavigate = useCallback(
    (href: string) => {
      router.push(href);
      closeMobileMenu();
    },
    [router],
  );

  const userInitial = session.user.name
    ? session.user.name.trim().charAt(0).toUpperCase()
    : session.user.email.charAt(0).toUpperCase();

  // Botão hamburger (mobile) - renderizado via portal
  const MobileHamburgerButton = mounted ? (
    createPortal(
      <Button
        ref={mobileMenuTriggerRef}
        variant="ghost"
        size="icon"
        onClick={openMobileMenu}
        aria-label={t.header.menu}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-drawer"
        className="h-11 w-11 rounded-xl text-foreground hover:bg-accent active:scale-95"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </Button>,
      document.body
    )
  ) : null;

  // Drawer lateral (mobile) - renderizado via portal
  const MobileDrawer = mounted ? (
    createPortal(
      <dialog
        ref={mobileDrawerRef}
        id="mobile-drawer"
        aria-modal="true"
        aria-label={t.header.navigation}
        className="fixed inset-y-0 right-0 left-auto z-60 m-0 max-w-none flex flex-col w-[min(100vw,22rem)] border-l border-border bg-background p-0 text-foreground shadow-2xl"
        style={{
          paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))",
          paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))",
          paddingRight: "env(safe-area-inset-right, 0px)",
        }}
      >
        {/* Header do drawer */}
        <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4">
          <div>
            <p className="text-xs font-light uppercase tracking-widest text-muted-foreground">
              {t.header.menu}
            </p>
            <h2 className="mt-0.5 text-xl font-semibold">{t.header.navigation}</h2>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={closeMobileMenu}
            aria-label={t.header.closeMenu}
            className="h-11 w-11 rounded-xl text-foreground hover:bg-accent active:scale-95"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        {/* Atalhos - tema */}
        <div className="flex shrink-0 items-center justify-between px-5 pb-3">
          <DarkModeButton />
        </div>

        <div className="mx-5 h-px bg-border" aria-hidden="true" />

        {/* Nav */}
        <nav aria-label={t.header.mainMenu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2">
          <ul className="flex flex-col gap-1 px-3">
            <li>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-accent active:scale-[0.99]"
                onClick={() => handleNavigate(homeHref)}
              >
                <span className="flex items-center gap-2">
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  {t.header.home}
                </span>
              </Button>
            </li>

            {organization?.slug && (
              <>
                <li aria-hidden="true" className="mx-1 my-1 h-px bg-border" />
                <li>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-accent active:scale-[0.99]"
                    onClick={() => handleNavigate(`/org/${organization.slug}/admin`)}
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {t.header.admin}
                    </span>
                  </Button>
                </li>
              </>
            )}

            {isSuperUser && (
              <>
                <li aria-hidden="true" className="mx-1 my-1 h-px bg-border" />
                <li>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-accent active:scale-[0.99]"
                    onClick={() => handleNavigate("/super/admin")}
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {t.header.superAdmin}
                    </span>
                  </Button>
                </li>
              </>
            )}
          </ul>
        </nav>

        {/* Rodapé fixo: idioma + sair */}
        <div className="shrink-0 border-t border-border bg-background px-5 pt-4">
          <div className="flex flex-col gap-3">
            <LanguageSelector />
            <LogoutButton className="min-h-11" />
          </div>
        </div>
      </dialog>,
      document.body
    )
  ) : null;

  // Profile menu dropdown (avatar) - sem estado local, deixamos o Radix controlar
  const profileMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => vibrate("light")}
          aria-label={t.header.profile}
          className="h-11 w-11 rounded-xl text-foreground hover:bg-accent active:scale-95"
        >
          <Avatar className="h-11 w-11 size-lg">
            <AvatarImage
              src={session.user.image ?? ""}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <AvatarFallback className="bg-muted text-muted-foreground">{userInitial}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-[16rem]">
        <div className="px-2 py-1.5 border-b border-border">
          <p className="font-medium text-sm truncate">{session.user.name ?? "—"}</p>
          <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleNavigate("/user")}
          className="flex items-center gap-2"
        >
          <UserRound className="h-4 w-4" aria-hidden="true" />
          {t.header.profile}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {}}
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          {t.header.settings}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {(role === "owner" || isSuperUser) && (
          <>
            <DropdownMenuItem
              onClick={() => {
                handleNavigate(organization?.slug ? `/org/${organization.slug}/admin` : "/super/admin");
              }}
              className="flex items-center gap-2 text-brand"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              {isSuperUser ? t.header.superAdmin : t.header.admin}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          asChild
        >
          <LogoutButton className="min-h-11 w-full justify-start gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // Header principal
  return (
    <header
      className="sticky top-0 z-30 w-full border-b border-border/60 bg-background/95 shadow-[0_1px_3px_rgba(0,0,0,0.05)] supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur-xl"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-20 md:px-8">
        {/* Lado esquerdo: logo + home link */}
        <div className="flex min-w-0 items-center gap-2.5">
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

        {/* Lado direito: desktop actions + profile avatar */}
        <div className="flex items-center gap-2">
          {/* Desktop: theme + language + logout */}
          <div className="hidden md:flex items-center gap-2">
            <DarkModeButton
              className="min-h-11 min-w-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:focus-visible:outline-brand"
            />
            <LanguageSelector compact />
            {showControls && (
              <LogoutButton className="min-h-11 rounded-full" />
            )}
          </div>

          {/* Profile avatar - sempre visível */}
          {showControls && <>{profileMenu}</>}
        </div>

        {/* Mobile: hamburger button */}
        <div className="md:hidden flex items-center gap-1">
          {MobileHamburgerButton}
          {MobileDrawer}
        </div>
      </div>
    </header>
  );
}