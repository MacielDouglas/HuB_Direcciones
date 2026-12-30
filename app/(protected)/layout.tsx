import Footer from "@/components/footer/Footer";
import Header from "@/components/header/Header";
import { BottomTabBar } from "@/components/navigation/BottomTabBar";
import {
  SUPER_ADMIN_ROUTE,
  WELCOME_ROUTE,
  resolveProtectedRedirect,
} from "@/domains/auth/post-login-route";
import { OfflineSyncProvider } from "@/features/pwa/core/offline-sync";
import { getCurrentUser } from "@/server/users";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, requestHeaders] = await Promise.all([getCurrentUser(), headers()]);

  if (!data) redirect("/login");

  const pathname = requestHeaders.get("x-pathname");
  if (pathname) {
    const redirectTo = resolveProtectedRedirect({
      pathname,
      isSuperUser: data.isSuperUser,
      hasPerson: Boolean(data.person),
      organizationSlug: data.activeOrganization?.slug,
    });
    if (redirectTo && redirectTo !== pathname) redirect(redirectTo);
  }

  const isFocusedScreen =
    pathname === WELCOME_ROUTE ||
    pathname === SUPER_ADMIN_ROUTE ||
    Boolean(pathname?.startsWith(`${SUPER_ADMIN_ROUTE}/`));

  const content = (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Header
        session={data.session.session}
        role={data.memberRole?.role ?? null}
        organization={data.activeOrganization}
        isSuperUser={data.isSuperUser}
        hasPerson={Boolean(data.person)}
      />
      {/* Scroll nativo do documento: o header sticky acompanha a rolagem e
          mouse, trackpad, barra de rolagem e teclado (PgUp/PgDn/Home/End)
          funcionam sem contêineres aninhados bloqueando o scroll. */}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {!isFocusedScreen && <Footer organization={data.activeOrganization} />}
      {/* Respiro para a BottomTabBar fixa (h-16 + home indicator) só no mobile */}
      {data.activeOrganization?.slug && (
        <div
          aria-hidden="true"
          className="h-[calc(4rem+env(safe-area-inset-bottom,0px))] w-full shrink-0 bg-background md:hidden"
        />
      )}
      {data.activeOrganization?.slug && <BottomTabBar orgSlug={data.activeOrganization.slug} />}
    </div>
  );

  if (!data.activeOrganization || !data.person) return content;

  return (
    <OfflineSyncProvider organizationId={data.activeOrganization.id} personId={data.person.id}>
      {content}
    </OfflineSyncProvider>
  );
}
