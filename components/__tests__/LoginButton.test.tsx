import { describe, expect, it } from "bun:test";

describe("LoginButton - estilo premiado, divertido", () => {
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

  it("deve usar cor harmônica com o logo (#D05523) como fundo do botão", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toContain("bg-[#D05523]");
  });

  it("deve ter feedback de pressão (escala ao pressionar)", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).toMatch(/active:scale-\[0\.\d+\]/);
  });

  it("não deve usar estilos de vidro/blur sobre imagem", async () => {
    const mod = await import("@/components/LoginButton");
    const sourceCode = mod.default.toString();
    expect(sourceCode).not.toContain("backdrop-blur");
    expect(sourceCode).not.toContain("bg-white/10");
    expect(sourceCode).not.toContain("border-white");
  });
});
