import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

async function loginPageSource(): Promise<string> {
  const dir = dirname(fileURLToPath(import.meta.url));
  return readFileSync(join(dir, "..", "page.tsx"), "utf8");
}

describe("Login page - cartaz editorial com mapa de rota", () => {
  it("deve exportar generateMetadata", async () => {
    const mod = await import("@/app/(public)/login/page");
    expect(mod.generateMetadata).toBeDefined();
    expect(typeof mod.generateMetadata).toBe("function");
  });

  it("deve exportar o componente default da página", async () => {
    const mod = await import("@/app/(public)/login/page");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });

  it("não deve usar imagem de background (street.webp) nem next/image", async () => {
    const sourceCode = await loginPageSource();
    expect(sourceCode).not.toContain("street.webp");
    expect(sourceCode).not.toContain("next/image");
  });

  it("não deve usar blobs flutuantes, vidro ou card genérico", async () => {
    const sourceCode = await loginPageSource();
    expect(sourceCode).not.toContain("animate-float");
    expect(sourceCode).not.toContain("backdrop-blur");
    expect(sourceCode).not.toContain("bg-card");
    expect(sourceCode).not.toContain("blur-[120px]");
  });

  it("deve usar o mapa de rota desenhado em SVG como peça central", async () => {
    const sourceCode = await loginPageSource();
    expect(sourceCode).toContain("preserveAspectRatio");
    expect(sourceCode).toContain("login-route");
    expect(sourceCode).toContain("login-pin");
  });

  it("deve compor a página com os controles reais de login, demo, idioma e tema", async () => {
    const sourceCode = await loginPageSource();
    expect(sourceCode).toContain("LoginButton");
    expect(sourceCode).toContain("LinkDemo");
    expect(sourceCode).toContain("LanguageSelector");
    expect(sourceCode).toContain("DarkModeButton");
    expect(sourceCode).toContain("t.login.welcome");
    expect(sourceCode).toContain("t.login.withGoogle");
  });

  it("deve respeitar as áreas seguras (safe-area-inset) em topo e base", async () => {
    const sourceCode = await loginPageSource();
    expect(sourceCode).toContain("env(safe-area-inset-top");
    expect(sourceCode).toContain("env(safe-area-inset-bottom");
  });

  it("deve saudar com o nome da marca em português e espanhol", async () => {
    const { dictionaries } = await import("@/lib/i18n/dictionaries");
    expect(dictionaries.pt.login.welcome).toBe("Acesso ao Direcciones");
    expect(dictionaries.es.login.welcome).toBe("Acceso a Direcciones");
  });

  it("deve definir themeColor claro e escuro coerentes com o tema do app", async () => {
    const mod = await import("@/app/(public)/login/page");
    expect(mod.viewport).toBeDefined();
    expect(JSON.stringify(mod.viewport.themeColor)).toBe(
      JSON.stringify([
        { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
        { media: "(prefers-color-scheme: dark)", color: "#161310" },
      ]),
    );
  });
});
