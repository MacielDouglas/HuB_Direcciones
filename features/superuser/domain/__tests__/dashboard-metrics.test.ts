import { describe, expect, it } from "bun:test";
import { buildMonthlyOrganizationSeries, percentShare } from "../dashboard-metrics";
import { getTokenStatus } from "../token-status";

describe("getTokenStatus", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");

  it("marca como usado quando usedAt está preenchido", () => {
    expect(
      getTokenStatus({ usedAt: new Date("2026-06-01T10:00:00.000Z"), expiresAt: now }, now),
    ).toBe("used");
  });

  it("marca como inválido quando expirou sem uso", () => {
    expect(
      getTokenStatus({ usedAt: null, expiresAt: new Date("2026-06-15T12:00:00.000Z") }, now),
    ).toBe("invalid");
    expect(getTokenStatus({ usedAt: null, expiresAt: "2026-06-14T12:00:00.000Z" }, now)).toBe(
      "invalid",
    );
  });

  it("marca como ativo quando ainda não expirou nem foi usado", () => {
    expect(
      getTokenStatus({ usedAt: null, expiresAt: new Date("2026-06-18T12:00:00.000Z") }, now),
    ).toBe("active");
  });

  it("prioriza usado mesmo se a data de expiração já passou", () => {
    expect(
      getTokenStatus(
        { usedAt: "2026-06-01T10:00:00.000Z", expiresAt: "2026-06-02T10:00:00.000Z" },
        now,
      ),
    ).toBe("used");
  });
});

describe("buildMonthlyOrganizationSeries", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");

  it("retorna os últimos 6 meses em ordem cronológica, incluindo meses zerados", () => {
    const series = buildMonthlyOrganizationSeries(
      [
        "2025-12-20T10:00:00.000Z",
        "2026-01-05T10:00:00.000Z",
        "2026-03-10T10:00:00.000Z",
        "2026-03-25T10:00:00.000Z",
        "2026-06-01T10:00:00.000Z",
      ],
      now,
    );

    expect(JSON.stringify(series.map((point) => point.key))).toBe(
      JSON.stringify(["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"]),
    );
    expect(JSON.stringify(series.map((point) => point.count))).toBe(
      JSON.stringify([1, 0, 2, 0, 0, 1]),
    );
  });

  it("ignora datas fora da janela e aceita objetos Date", () => {
    const series = buildMonthlyOrganizationSeries(
      [new Date("2024-01-01T00:00:00.000Z"), new Date("2026-05-31T23:00:00.000Z")],
      now,
      3,
    );

    expect(JSON.stringify(series.map((point) => point.key))).toBe(
      JSON.stringify(["2026-04", "2026-05", "2026-06"]),
    );
    expect(JSON.stringify(series.map((point) => point.count))).toBe(JSON.stringify([0, 1, 0]));
  });

  it("lida com lista vazia", () => {
    const series = buildMonthlyOrganizationSeries([], now, 2);
    expect(series.length).toBe(2);
    expect(series.every((point) => point.count === 0)).toBe(true);
  });
});

describe("percentShare", () => {
  it("arredonda a participação percentual", () => {
    expect(percentShare(1, 3)).toBe(33);
    expect(percentShare(2, 3)).toBe(67);
    expect(percentShare(10, 10)).toBe(100);
  });

  it("retorna 0 quando o total é zero ou inválido", () => {
    expect(percentShare(0, 0)).toBe(0);
    expect(percentShare(5, 0)).toBe(0);
    expect(percentShare(-1, 10)).toBe(0);
  });
});
