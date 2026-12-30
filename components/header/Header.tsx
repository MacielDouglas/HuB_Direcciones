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
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const showControls = Boolean(organization?.slug) || isSuperUser || hasPerson;
  const homeHref = isSuperUser
    ? "/super/admin"
    : organization?.slug
      ? `/org/${organization.slug}/home`
      : "/welcome";

  // Garante renderização só no cliente
  useEffect(() => setMounted(true), []);

  // Focus trap e scroll lock para mobile drawer
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const root = document.documentElement;
    const body = document.body;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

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
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = useCallback(() => {
    const active = document.activeElement as HTMLElement | null;
    const isInsideDrawer = !!active && !!mobileDrawerRef.current?.contains(active);
    const isOverlay = !!active && active.tagName === "BUTTON" && active.classList.contains("fixed");
    const shouldRestoreFocus = !!active && (isInsideDrawer || isOverlay);

    setIsMobileMenuOpen(false);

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

  const closeProfileMenu = useCallback(() => {
    setIsProfileMenuOpen(false);
    profileMenuTriggerRef.current?.focus({ preventScroll: true });
  }, []);

  const handleNavigate = useCallback(
    (href: string) => {
      router.push(href);
      closeMobileMenu();
      closeProfileMenu();
    },
    [router],
  );

  const handleSignOut = async () => {
    closeProfileMenu();
  };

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
        onClick={() => {
          vibrate("light");
          setIsMobileMenuOpen(true);
        }}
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
  const MobileDrawer = mounted && isMobileMenuOpen ? (
    createPortal(
      <Fragment>
        {/* Overlay */}
        <button
          type="button"
          aria-label={t.header.closeMenu}
          onClick={closeMobileMenu}
          tabIndex={-1}
          aria-hidden={!isMobileMenuOpen}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 opacity-100"
        />

        {/* Drawer */}
        <dialog
          ref={mobileDrawerRef}
          open
          id="mobile-drawer"
          aria-modal="true"
          aria-label={t.header.navigation}
          className="fixed inset-y-0 right-0 left-auto z-60 m-0 max-w-none flex flex-col w-[min(100vw,22rem)] border-l border-border bg-background p-0 text-foreground shadow-2xl transition-transform duration-300 ease-out will-change-transform translate-x-0"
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

          {/* Atalhos - tema e sessão */}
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
        </dialog>
      </Fragment>,
      document.body
    )
  ) : null;

  // Profile menu dropdown (avatar)
  const profileMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={profileMenuTriggerRef}
          variant="ghost"
          size="icon"
          onClick={() => {
            vibrate("light");
            setIsProfileMenuOpen(true);
          }}
          aria-label={t.header.profile}
          aria-expanded={isProfileMenuOpen}
          className="h-11 w-11 rounded-xl text-foreground hover:bg-accent active:scale-95"
        >
          <Avatar className="h-11 w-11 size-lg">
            {session.user.image ? (
              <AvatarImage src={session.user.image} alt="" />
            ) : (
              <AvatarFallback>{userInitial}</AvatarFallback>
            )}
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
          onClick={() => {
            handleNavigate("/user");
            closeProfileMenu();
          }}
          className="flex items-center gap-2"
        >
          <UserRound className="h-4 w-4" aria-hidden="true" />
          {t.header.profile}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            closeProfileMenu();
          }}
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          {t.header.settings}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2">
          <Languages className="h-4 w-4" aria-hidden="true" />
          {t.header.language}
          <LanguageSelector compact />
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <Moon className="h-4 w-4" aria-hidden="true" />
          {t.header.theme}
          <DarkModeButton />
        </DropdownMenuItem>
        {(role === "owner" || isSuperUser) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                handleNavigate(organization?.slug ? `/org/${organization.slug}/admin` : "/super/admin");
                closeProfileMenu();
              }}
              className="flex items-center gap-2 text-brand"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              {isSuperUser ? t.header.superAdmin : t.header.admin}
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSignOut}
          className="flex items-center gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t.common.logout}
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
        {/* Lado esquerdo: logo + home link (mobile) */}
        <div className="flex min-w-0 items-center gap-2.5">
          {showControls ? (
            <a
              href={homeHref}
              className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              aria-label={t.header.goToHome}
            >
              <Logo />
            </a>
          ) : (
            <Logo />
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

function Logo() {
  return (
    <svg
      className="h-8 w-8 shrink-0 md:h-10 md:w-10"
      viewBox="0 0 108 108"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="logo-bg" x1="54" y1="0" x2="54" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2A2A2A" />
          <stop offset="1" stopColor="#1A1A1A" />
        </linearGradient>
        <linearGradient id="logo-fg" x1="54" y1="17" x2="54" y2="83" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D05523" />
          <stop offset="1" stopColor="#C44917" />
        </linearGradient>
      </defs>
      <rect x="4" width="100" height="100" rx="10" fill="url(#logo-bg)" />
      <path
        fill="url(#logo-fg)"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M82.6585 49.3173C81.8366 49.3174 81.0332 49.0736 80.3498 48.6167C79.6664 48.1597 79.1337 47.5102 78.8191 46.7502C78.5045 45.9901 78.4221 45.1538 78.5823 44.3469C78.7425 43.54 79.1382 42.7988 79.7193 42.2171C80.3004 41.6353 81.0408 41.2391 81.8468 41.0785C82.6528 40.918 83.4883 41.0003 84.2476 41.3151C85.0069 41.6299 85.6559 42.163 86.1125 42.847C86.5691 43.531 86.8128 43.3352 86.8128 45.1579C86.8116 46.2605 86.3735 47.3176 85.5947 48.0974C84.8159 48.8771 83.76 49.3158 82.6585 49.3173ZM51.5766 62.2693C49.2334 62.2701 46.9427 61.5752 44.994 60.2727C43.0454 58.9701 41.5264 57.1183 40.6291 54.9515C39.7319 52.7848 39.4967 50.4003 39.9534 48.0997C40.4101 45.7991 41.538 43.6858 43.1946 42.0269C44.8512 40.3681 46.9621 39.2383 49.2602 38.7804C51.5583 38.3225 53.9404 38.5572 56.1053 39.4546C58.2702 40.352 60.1206 41.8719 61.4225 43.8222C62.7243 45.7724 63.4192 48.0652 63.4192 50.4108C63.4157 53.5541 62.167 56.5678 59.947 58.7908C57.7269 61.0138 54.7168 62.2648 51.5766 62.2693ZM76.0759 69.0921C77.2305 69.0921 78.3591 69.4348 79.3192 70.0769C80.2792 70.719 81.0274 71.6317 81.4692 72.6995C81.9111 73.7672 82.0267 74.9422 81.8014 76.0758C81.5762 77.2093 81.0202 78.2506 80.2038 79.0678C79.3874 79.885 78.3472 80.4416 77.2148 80.6671C76.0824 80.8926 74.9086 80.7768 73.8419 80.3345C72.7752 79.8923 71.8635 79.1433 71.222 78.1823C70.5805 77.2213 70.2382 76.0915 70.2382 74.9357C70.2396 73.3863 70.8551 71.9008 71.9496 70.8052C73.0441 69.7097 74.5281 69.0935 76.0759 69.0921ZM25.3761 78.0389C24.5543 78.0389 23.751 77.795 23.0676 77.3379C22.3843 76.8809 21.8518 76.2313 21.5373 75.4713C21.2228 74.7112 21.1405 73.8749 21.3008 73.0681C21.4611 72.2613 21.8569 71.5201 22.438 70.9384C23.0191 70.3567 23.7595 69.9606 24.5655 69.8001C25.3715 69.6396 26.207 69.722 26.9662 70.0368C27.7255 70.3516 28.3744 70.8847 28.831 71.5687C29.2876 72.2527 29.5312 73.0569 29.5312 73.8795C29.5302 74.9824 29.0921 76.0397 28.3131 76.8195C27.5341 77.5993 26.4778 78.0379 25.3761 78.0389ZM24.5084 38.3717C23.8558 38.3717 23.2178 38.178 22.6752 37.8151C22.1325 37.4522 21.7096 36.9363 21.4598 36.3328C21.21 35.7292 21.1446 35.0651 21.2719 34.4244C21.3992 33.7836 21.7134 33.1951 22.1748 32.7331C22.6362 32.2711 23.2241 31.9564 23.8641 31.8289C24.5042 31.7013 25.1677 31.7666 25.7706 32.0165C26.3736 32.2664 26.889 32.6897 27.2517 33.2328C27.6144 33.7759 27.8081 34.4145 27.8082 35.0677C27.8076 35.9437 27.4598 36.7836 26.8411 37.403C26.2224 38.0225 25.3834 38.3709 24.5084 38.3717ZM65.1733 19.2055C65.9951 19.2055 66.7985 19.4495 67.4818 19.9065C68.1651 20.3635 68.6977 21.0131 69.0122 21.7732C69.3267 22.5332 69.4089 23.3695 69.2486 24.1763C69.0883 24.9832 68.6926 25.7243 68.1115 26.306C67.5303 26.8877 66.79 27.2838 65.984 27.4443C65.1779 27.6048 64.3425 27.5224 63.5832 27.2076C62.824 26.8928 62.175 26.3597 61.7185 25.6757C61.2619 24.9917 61.0182 24.1875 61.0182 23.3649C61.0196 22.2622 61.4579 21.2051 62.2368 20.4254C63.0157 19.6457 64.0718 19.207 65.1733 19.2055ZM82.6585 38.8091C80.9839 38.8111 79.3779 39.4754 78.1903 40.6572C77.0026 41.839 76.3296 43.4427 76.3177 45.119L65.1897 47.001C64.285 43.4085 62.0038 40.3169 58.8396 38.3951L63.3415 29.4444C64.8629 29.906 66.5019 29.7798 67.9349 29.0907C69.3679 28.4016 70.4907 27.1997 71.0816 25.7223C71.6725 24.2449 71.6885 22.5995 71.1264 21.1108C70.5644 19.6222 69.4652 18.3987 68.0459 17.6818C66.6265 16.9649 64.9903 16.8068 63.4602 17.2387C61.9301 17.6706 60.6174 18.6611 59.7813 20.0146C58.9452 21.3681 58.6465 22.9863 58.9441 24.5495C59.2418 26.1128 60.1142 27.5075 61.3891 28.4582L56.8879 37.4105C53.8729 36.1745 50.522 36.0282 47.411 36.9969C44.3 37.9656 41.6232 39.9888 39.8405 42.7186L29.7062 36.8244C30.144 35.5321 30.0866 34.1231 29.5451 32.8707C29.0037 31.6184 28.0169 30.612 26.7761 30.0468C25.5353 29.4816 24.129 29.398 22.8301 29.8121C21.5312 30.2262 20.4322 31.1085 19.7464 32.2879C19.0607 33.4672 18.837 34.8595 19.1188 36.1947C19.4006 37.5298 20.1678 38.7125 21.2715 39.5134C22.3752 40.3143 23.7368 40.6762 25.0921 40.529C26.4473 40.3817 27.6996 39.7358 28.606 38.7165L38.7847 44.6318C37.743 46.9407 37.3456 49.4889 37.6346 52.0058C37.9236 54.5227 38.8882 56.9143 40.426 58.9264L29.2988 68.8983C28.0521 67.916 26.4828 67.4374 24.9007 67.5569C23.3187 67.6763 21.8389 68.3852 20.7535 69.5435C19.6681 70.7019 19.056 72.2255 19.038 73.8135C19.0201 75.4016 19.5976 76.9386 20.6565 78.1213C21.7155 79.3039 23.1789 80.0461 24.7578 80.2014C26.3367 80.3566 27.9164 79.9137 29.185 78.9599C30.4536 78.0062 31.3189 76.611 31.61 75.0498C31.9011 73.4886 31.5969 71.8749 30.7574 70.5273L41.8816 60.5625C44.3928 62.9698 47.7086 64.3563 51.1844 64.4526C54.6601 64.5488 58.0474 63.3478 60.6877 61.0831L69.6846 70.0852C68.4526 71.7099 67.8829 73.7422 68.0904 75.7713C68.298 77.8003 69.2674 79.6748 70.8027 81.0159C72.338 82.3569 74.3247 83.0644 76.3612 82.9954C78.3976 82.9264 80.3319 82.086 81.7731 80.644C83.2143 79.2021 84.0548 77.2663 84.1248 75.2278C84.1948 73.1893 83.489 71.2003 82.1501 69.6627C80.8112 68.1252 78.9391 67.1538 76.9122 66.945C74.8852 66.7362 72.8547 67.3056 71.2311 68.5379L62.2374 59.5351C64.4159 56.9955 65.6124 53.7582 65.6095 50.4108C65.6095 49.9882 65.5885 49.5718 65.5528 49.1585L76.6816 47.2788C77.0701 48.3754 77.7522 49.3441 78.6534 50.0789C79.5546 50.8138 80.6402 51.2865 81.7917 51.4455C82.9431 51.6046 84.1161 51.4438 85.1824 50.9807C86.2487 50.5176 87.1674 49.77 87.838 48.8197C88.5087 47.8693 88.9055 46.7528 88.9851 45.592C89.0647 44.4312 88.8241 43.2708 88.2895 42.2376C87.755 41.2044 86.947 40.3382 85.9539 39.7336C84.9608 39.1289 83.8208 38.8091 82.6585 38.8091Z"
      />
    </svg>
  );
}