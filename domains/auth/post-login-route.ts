export const SUPER_ADMIN_ROUTE = "/super/admin";
export const WELCOME_ROUTE = "/welcome";

export type PostLoginRouteInput = {
  isSuperUser: boolean;
  hasPerson: boolean;
  organizationSlug?: string | null;
};

export type ProtectedRedirectInput = PostLoginRouteInput & {
  pathname: string;
};

export function orgHomeRoute(organizationSlug: string): string {
  return `/org/${organizationSlug}/home`;
}

/**
 * Destino pós-login: super usuário → painel; pessoa com organização → home da organização;
 * demais casos (sem pessoa ou sem organização) → boas-vindas.
 */
export function resolvePostLoginRoute(input: PostLoginRouteInput): string {
  if (input.isSuperUser) return SUPER_ADMIN_ROUTE;

  const slug = input.organizationSlug?.trim();
  if (input.hasPerson && slug) return orgHomeRoute(slug);

  return WELCOME_ROUTE;
}

function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const clean = pathname.replace(/\/+$/, "");
  return clean || "/";
}

/**
 * Guarda central das rotas protegidas. Retorna o destino do redirect ou null quando a rota é permitida.
 */
export function resolveProtectedRedirect(input: ProtectedRedirectInput): string | null {
  const path = normalizePath(input.pathname);
  const home = resolvePostLoginRoute(input);

  if (input.isSuperUser) {
    if (path === "/" || path === WELCOME_ROUTE) return SUPER_ADMIN_ROUTE;
    return null;
  }

  const hasOrganization = Boolean(input.hasPerson && input.organizationSlug?.trim());

  if (!hasOrganization) {
    // Sem pessoa/organização, a única tela acessível é a de boas-vindas.
    if (path === WELCOME_ROUTE) return null;
    return WELCOME_ROUTE;
  }

  if (path === "/" || path === WELCOME_ROUTE) return home;
  if (path === SUPER_ADMIN_ROUTE || path.startsWith(`${SUPER_ADMIN_ROUTE}/`)) return home;
  if (path === "/organizations" || path.startsWith("/organizations/")) return home;

  return null;
}
