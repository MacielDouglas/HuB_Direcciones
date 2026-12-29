import { describe, expect, it } from "bun:test";

describe("LoginButton - pílula primária da marca", () => {
  it("deve exportar o componente LoginButton como default", async () => {
    const mod = await import("@/components/LoginButton");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });

  it("deve usar o componente Button do shadcn/ui", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toContain("Button");
  });

  it("deve usar o laranja da marca com texto escuro (contraste WCAG)", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toContain("bg-brand");
    expect(sourceCode).toContain("text-brand-foreground");
  });

  it("deve ter feedback de pressão (escala ao pressionar)", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toMatch(/active:scale-\[0\.97\]/);
  });

  it("deve ter alvo de toque confortável e foco visível", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toContain("h-14");
    expect(sourceCode).toContain("focus-visible:outline");
  });

  it("não deve usar vidro/blur, sombra decorativa ou cinzas frios", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).not.toContain("backdrop-blur");
    expect(sourceCode).not.toContain("bg-white/10");
    expect(sourceCode).not.toContain("border-white");
    expect(sourceCode).not.toContain("shadow-lg");
    expect(sourceCode).not.toContain("bg-stone");
  });
});
