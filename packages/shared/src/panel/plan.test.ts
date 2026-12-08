import { describe, expect, it } from "vitest";
import { limiteMiembros, PlanSchema, tieneDatos, tieneMatriz } from "./plan.js";

describe("PlanSchema", () => {
  it.each(["carta", "carta_datos", "datos_pro"])("acepta %s", (plan) => {
    expect(PlanSchema.safeParse(plan).success).toBe(true);
  });

  it.each(["pro", "datos", "Carta", ""])("rechaza %s", (plan) => {
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });
});

describe("tieneDatos", () => {
  it("es verdadero en carta_datos y datos_pro", () => {
    expect(tieneDatos("carta_datos")).toBe(true);
    expect(tieneDatos("datos_pro")).toBe(true);
  });

  it("es falso en carta", () => {
    expect(tieneDatos("carta")).toBe(false);
  });
});

describe("tieneMatriz", () => {
  it("es verdadero solo en datos_pro", () => {
    expect(tieneMatriz("datos_pro")).toBe(true);
  });

  it("es falso en carta y carta_datos", () => {
    expect(tieneMatriz("carta")).toBe(false);
    expect(tieneMatriz("carta_datos")).toBe(false);
  });
});

describe("limiteMiembros", () => {
  it.each(PlanSchema.options)(
    "en %s permite 3 encargados y 3 colaboradores",
    (plan) => {
      expect(limiteMiembros(plan, "encargado")).toBe(3);
      expect(limiteMiembros(plan, "colaborador")).toBe(3);
    },
  );

  it("no acepta el rol dueño (lo controla el tipo)", () => {
    // @ts-expect-error: el dueño no se invita, así que no tiene límite en el panel
    expect(limiteMiembros("carta", "dueno")).toBeUndefined();
  });
});
