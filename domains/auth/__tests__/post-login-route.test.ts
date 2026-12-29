import { describe, expect, it } from "bun:test";
import {
  SUPER_ADMIN_ROUTE,
  WELCOME_ROUTE,
  orgHomeRoute,
  resolvePostLoginRoute,
  resolveProtectedRedirect,
} from "../post-login-route";

describe("resolvePostLoginRoute", () => {
  it("envia o super usuÃ¡rio para o painel de administraÃ§Ã£o", () => {
    expect(
      resolvePostLoginRoute({
        isSuperUser: true,
        hasPerson: true,
        organizationSlug: "centro",
      }),
    ).toBe(SUPER_ADMIN_ROUTE);
  });

  it("envia usuÃ¡rio com pessoa e organizaÃ§Ã£o para a home da organizaÃ§Ã£o", () => {
    expect(
      resolvePostLoginRoute({
        isSuperUser: false,
        hasPerson: true,
        organizationSlug: "centro",
      }),
    ).toBe("/org/centro/home");
  });

  it("envia usuÃ¡rio sem pessoa para as boas-vindas", () => {
    expect(
      resolvePostLoginRoute({
        isSuperUser: false,
        hasPerson: false,
        organizationSlug: "centro",
      }),
    ).toBe(WELCOME_ROUTE);
  });

  it("envia pessoa sem organizaÃ§Ã£o para as boas-vindas", () => {
    expect(
      resolvePostLoginRoute({
        isSuperUser: false,
        hasPerson: true,
        organizationSlug: null,
      }),
    ).toBe(WELCOME_ROUTE);
  });

  it("trata slug vazio como ausÃªncia de organizaÃ§Ã£o", () => {
    expect(
      resolvePostLoginRoute({
        isSuperUser: false,
        hasPerson: true,
        organizationSlug: "   ",
      }),
    ).toBe(WELCOME_ROUTE);
  });
});

describe("orgHomeRoute", () => {
  it("monta a rota da home da organizaÃ§Ã£o", () => {
    expect(orgHomeRoute("congregacao_centro")).toBe("/org/congregacao_centro/home");
  });
});

describe("resolveProtectedRedirect", () => {
  const superUser = {
    isSuperUser: true,
    hasPerson: true,
    organizationSlug: null,
  };

  const orgUser = {
    isSuperUser: false,
    hasPerson: true,
    organizationSlug: "centro",
  };

  const userWithoutOrg = {
    isSuperUser: false,
    hasPerson: true,
    organizationSlug: null,
  };

  it("nÃ£o redireciona o super usuÃ¡rio dentro do painel nem vendo uma organizaÃ§Ã£o", () => {
    expect(resolveProtectedRedirect({ ...superUser, pathname: "/super/admin" })).toBe(null);
    expect(resolveProtectedRedirect({ ...superUser, pathname: "/org/centro/home" })).toBe(null);
  });

  it("tira o super usuÃ¡rio das boas-vindas e da raiz", () => {
    expect(resolveProtectedRedirect({ ...superUser, pathname: "/welcome" })).toBe(
      SUPER_ADMIN_ROUTE,
    );
    expect(resolveProtectedRedirect({ ...superUser, pathname: "/" })).toBe(SUPER_ADMIN_ROUTE);
  });

  it("usuÃ¡rio sem organizaÃ§Ã£o sÃ³ pode permanecer nas boas-vindas", () => {
    expect(resolveProtectedRedirect({ ...userWithoutOrg, pathname: "/welcome" })).toBe(null);
    expect(resolveProtectedRedirect({ ...userWithoutOrg, pathname: "/org/centro/home" })).toBe(
      WELCOME_ROUTE,
    );
    expect(resolveProtectedRedirect({ ...userWithoutOrg, pathname: "/condition" })).toBe(
      WELCOME_ROUTE,
    );
    expect(resolveProtectedRedirect({ ...userWithoutOrg, pathname: "/super/admin" })).toBe(
      WELCOME_ROUTE,
    );
  });

  it("usuÃ¡rio com organizaÃ§Ã£o nÃ£o fica parado nas boas-vindas nem no painel do super usuÃ¡rio", () => {
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/welcome" })).toBe("/org/centro/home");
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/super/admin" })).toBe(
      "/org/centro/home",
    );
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/" })).toBe("/org/centro/home");
  });

  it("usuÃ¡rio com organizaÃ§Ã£o pode navegar nas pÃ¡ginas da sua organizaÃ§Ã£o e nas condiÃ§Ãµes", () => {
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/org/centro/home" })).toBe(null);
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/org/centro/admin/gestao" })).toBe(
      null,
    );
    expect(resolveProtectedRedirect({ ...orgUser, pathname: "/condition" })).toBe(null);
  });
});
