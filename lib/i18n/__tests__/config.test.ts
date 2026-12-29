import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALE_COOKIE_NAME, LOCALE_STORAGE_KEY, resolveLocale } from "@/lib/i18n/config";

const dir = dirname(fileURLToPath(import.meta.url));

describe("i18n - configuração e resolução de idioma", () => {
  it("mantém os nomes públicos de cookie e armazenamento", () => {
    expect(LOCALE_COOKIE_NAME).toBe("direcciones.locale");
    expect(LOCALE_STORAGE_KEY).toBe("direcciones.locale");
  });

  it("resolve Accept-Language quando não há preferência salva", () => {
    expect(resolveLocale(null, "es-ES,es;q=0.9")).toBe("es");
    expect(resolveLocale(undefined, "pt-BR,pt;q=0.8")).toBe("pt");
    expect(resolveLocale(null, "en-US,en;q=0.9")).toBe("pt");
    expect(resolveLocale(null, undefined)).toBe("pt");
  });

  it("mantém a preferência explícita acima do Accept-Language", () => {
    expect(resolveLocale("pt", "es-ES")).toBe("pt");
    expect(resolveLocale("es", "pt-BR")).toBe("es");
  });

  it("não importa constantes de idioma de um módulo client no servidor", () => {
    const serverSource = readFileSync(join(dir, "..", "server.ts"), "utf8");
    const configSource = readFileSync(join(dir, "..", "config.ts"), "utf8");

    expect(serverSource).toContain('from "./config"');
    expect(serverSource).not.toContain('from "./I18nProvider"');
    expect(configSource).not.toContain("use client");
    expect(configSource).toContain('LOCALE_COOKIE_NAME = "direcciones.locale"');
  });
});
