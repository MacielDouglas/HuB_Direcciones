import { describe, expect, it } from "bun:test";
import {
  MEETING_SETTINGS_DEFAULTS,
  meetingSettingsInputSchema,
  weekdayLabel,
} from "../meeting-settings";

const validInput = {
  organizationId: "org-1",
  midweekDay: 3,
  midweekTime: "19:30",
  weekendDay: 0,
  weekendTime: "09:00",
  cleaningMethods: ["groups", "sectors"],
  assignments: [
    { personId: "person-1", designations: ["president", "reader"] },
    { personId: "person-2", designations: ["sound"] },
  ],
};

describe("meetingSettingsInputSchema", () => {
  it("aceita uma configuração completa e válida", () => {
    const parsed = meetingSettingsInputSchema.safeParse(validInput);
    expect(parsed.success).toBe(true);
  });

  it("aceita lista de designações vazia (nenhum usuário designado)", () => {
    expect(meetingSettingsInputSchema.safeParse({ ...validInput, assignments: [] }).success).toBe(
      true,
    );
  });

  it("rejeita organizationId vazio, ausente ou com payload malicioso", () => {
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, organizationId: "" }).success,
    ).toBe(false);
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, organizationId: "<script>" }).success,
    ).toBe(false);
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, organizationId: "x".repeat(200) })
        .success,
    ).toBe(false);
  });

  it("rejeita dias da semana fora de 0–6, fracionados ou de outro tipo", () => {
    for (const midweekDay of [-1, 7, 1.5, "3", null]) {
      expect(meetingSettingsInputSchema.safeParse({ ...validInput, midweekDay }).success).toBe(
        false,
      );
    }
    for (const weekendDay of [-1, 7, 2.2]) {
      expect(meetingSettingsInputSchema.safeParse({ ...validInput, weekendDay }).success).toBe(
        false,
      );
    }
  });

  it("rejeita horários inválidos", () => {
    for (const midweekTime of [
      "",
      "25:00",
      "19:60",
      "9:30",
      "19:30:00",
      "<script>",
      "x".repeat(80),
    ]) {
      expect(meetingSettingsInputSchema.safeParse({ ...validInput, midweekTime }).success).toBe(
        false,
      );
    }
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, weekendTime: "24:00" }).success,
    ).toBe(false);
  });

  it("normaliza espaços ao redor do horário", () => {
    const parsed = meetingSettingsInputSchema.safeParse({
      ...validInput,
      midweekTime: " 19:30 ",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.midweekTime).toBe("19:30");
  });

  it("exige pelo menos um método de limpeza válido", () => {
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, cleaningMethods: [] }).success,
    ).toBe(false);
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, cleaningMethods: ["unknown"] }).success,
    ).toBe(false);
  });

  it("rejeita métodos de limpeza duplicados", () => {
    expect(
      meetingSettingsInputSchema.safeParse({
        ...validInput,
        cleaningMethods: ["groups", "groups"],
      }).success,
    ).toBe(false);
  });

  it("rejeita usuário repetido na lista de designações", () => {
    const duplicated = [
      { personId: "person-1", designations: ["reader"] },
      { personId: "person-1", designations: ["sound"] },
    ];
    expect(
      meetingSettingsInputSchema.safeParse({ ...validInput, assignments: duplicated }).success,
    ).toBe(false);
  });

  it("rejeita designações vazias, duplicadas ou desconhecidas", () => {
    expect(
      meetingSettingsInputSchema.safeParse({
        ...validInput,
        assignments: [{ personId: "person-1", designations: [] }],
      }).success,
    ).toBe(false);
    expect(
      meetingSettingsInputSchema.safeParse({
        ...validInput,
        assignments: [{ personId: "person-1", designations: ["sound", "sound"] }],
      }).success,
    ).toBe(false);
    expect(
      meetingSettingsInputSchema.safeParse({
        ...validInput,
        assignments: [{ personId: "person-1", designations: ["hacker"] }],
      }).success,
    ).toBe(false);
  });

  it("rejeita personId vazio, malicioso ou gigante", () => {
    for (const personId of ["", "' OR 1=1--", "<script>alert(1)</script>", "x".repeat(200)]) {
      expect(
        meetingSettingsInputSchema.safeParse({
          ...validInput,
          assignments: [{ personId, designations: ["reader"] }],
        }).success,
      ).toBe(false);
    }
  });

  it("rejeita payload com quantidade excessiva de designações", () => {
    const assignments = Array.from({ length: 5000 }, (_, index) => ({
      personId: `person-${index}`,
      designations: ["reader"],
    }));
    expect(meetingSettingsInputSchema.safeParse({ ...validInput, assignments }).success).toBe(
      false,
    );
  });

  it("configuração padrão passa na validação", () => {
    const parsed = meetingSettingsInputSchema.safeParse({
      ...MEETING_SETTINGS_DEFAULTS,
      organizationId: "org-1",
      assignments: [],
    });
    expect(parsed.success).toBe(true);
  });
});

describe("weekdayLabel", () => {
  it("retorna o dia da semana em português e espanhol", () => {
    expect(weekdayLabel(0, "pt")).toBe("Domingo");
    expect(weekdayLabel(3, "pt")).toBe("Quarta-feira");
    expect(weekdayLabel(6, "es")).toBe("Sábado");
    expect(weekdayLabel(1, "es")).toBe("Lunes");
  });
});
