import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));

function read(relativePath: string): string {
  return readFileSync(join(dir, relativePath), "utf8");
}

describe("WelcomeScreen — token alfanumérico de 9 caracteres", () => {
  it("usa InputOTP com 9 posições e aceita letras e números", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain("maxLength={9}");
    expect(source).toContain("REGEXP_ONLY_DIGITS_AND_CHARS");
    expect(source).toContain("[0, 1, 2].map");
    expect(source).not.toContain("maxLength={6}");
    expect(source).not.toContain("REGEXP_ONLY_DIGITS ");
  });

  it("normaliza a entrada para maiúsculas e remove caracteres inválidos", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain(".toUpperCase()");
    expect(source).toContain('replace(/[^A-Z0-9]/g, "")');
    expect(source).toContain(".slice(0, 9)");
  });

  it("valida com accessTokenSchema antes de enviar", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain("accessTokenSchema.safeParse(token)");
    expect(source).toContain("redeemWelcomeTokenAction");
  });

  it("leva o usuário para a home da organização", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain("router.push(`/org/${successOrg.slug}/home`)");
  });

  it("oferece sair e excluir conta com clareza", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain("LogoutButton");
    expect(source).toContain("DeleteAccountButton");
    expect(source).toContain("welcomeSessionTitle");
    expect(source).toContain("welcomeSessionHint");
  });

  it("trata o primeiro acesso de owner pedindo o nome da organização", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain('result.kind === "owner_needs_name"');
    expect(source).toContain("welcomeOrgNameTitle");
    expect(source).toContain("welcomeChangeToken");
  });

  it("respeita a área segura inferior", () => {
    const source = read("../screens/WelcomeScreen.tsx");
    expect(source).toContain("env(safe-area-inset-bottom");
  });
});

describe("Páginas protegidas pós-login", () => {
  it("página /welcome redireciona quem já pode entrar direto", () => {
    const source = read("../../../../app/(protected)/welcome/page.tsx");
    expect(source).toContain("resolvePostLoginRoute");
    expect(source).toContain("WELCOME_ROUTE");
    expect(source).toContain("redirect(route)");
    expect(source).toContain("WelcomeScreen");
  });

  it("página /super/admin exige super usuário e renderiza o painel", () => {
    const source = read("../../../../app/(protected)/super/admin/page.tsx");
    expect(source).toContain("resolvePostLoginRoute");
    expect(source).toContain("if (!data.isSuperUser)");
    expect(source).toContain("SuperUserPanel");
    expect(source).toContain("t.superuser.panelTitle");
  });

  it("home da organização redireciona para /welcome quem não tem organização", () => {
    const source = read("../../../../app/(protected)/org/[organizationSlug]/home/page.tsx");
    expect(source).toContain('redirect("/welcome")');
    expect(source).toContain("HomeDashboard");
  });
});
