import { describe, expect, it } from "bun:test";

describe("Login page - design premiado sem card", () => {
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

  it("não deve usar imagem de background (street.webp)", async () => {
    const mod = await import("@/app/(public)/login/page");
    const sourceCode = mod.default.toString();
    expect(sourceCode).not.toContain("street.webp");
    expect(sourceCode).not.toContain("next/image");
  });

  it("não deve usar card (sem bg-card, sem backdrop-blur, sem border como card)", async () => {
    const mod = await import("@/app/(public)/login/page");
    const sourceCode = mod.default.toString();
    expect(sourceCode).not.toContain("bg-card");
    expect(sourceCode).not.toContain("backdrop-blur");
    // border só pode aparecer no LanguageSelector/LinkDemo, não como card container
    expect(sourceCode).not.toContain("border border-input");
    expect(sourceCode).not.toContain("rounded-lg border");
  });

  it("deve usar fundo com cor de marca emocional (gradiente orgânico com brand)", async () => {
    const mod = await import("@/app/(public)/login/page");
    const sourceCode = mod.default.toString();
    // Não pode ser bg-stone-950 (fundo escuro morto)
    expect(sourceCode).not.toContain("bg-stone-950");
    // Deve ter cor de marca no fundo (gradiente orgânico)
    expect(sourceCode).toContain("bg-brand");
    // Deve ter elementos flutuantes (animação emocional)
    expect(sourceCode).toContain("animate-float");
  });

  it("deve definir themeColor claro (branco) e dark via CSS", async () => {
    const mod = await import("@/app/(public)/login/page");
    expect(mod.viewport).toBeDefined();
    expect(mod.viewport.themeColor).toBe("#ffffff");
  });
});
