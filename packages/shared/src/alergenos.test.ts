import { describe, expect, it } from "vitest";
import {
  ALERGENOS_COMUNES,
  AlergenoSchema,
  ETIQUETAS_ALERGENO,
} from "./alergenos.js";

describe("ALERGENOS_COMUNES", () => {
  it("son gluten, lácteos, huevo, frutos secos y crustáceos, en ese orden", () => {
    expect(ALERGENOS_COMUNES).toEqual([
      "gluten",
      "lacteos",
      "huevo",
      "frutos_de_cascara",
      "crustaceos",
    ]);
  });

  it("todos son ids válidos del enum", () => {
    for (const id of ALERGENOS_COMUNES) {
      expect(AlergenoSchema.safeParse(id).success).toBe(true);
    }
  });

  it("no se puede modificar", () => {
    expect(() => (ALERGENOS_COMUNES as string[]).push("palta")).toThrow();
  });
});

describe("ETIQUETAS_ALERGENO", () => {
  it("tiene una etiqueta para cada uno de los 14 y nada más", () => {
    expect(Object.keys(ETIQUETAS_ALERGENO).sort()).toEqual(
      [...AlergenoSchema.options].sort(),
    );
  });

  it("las etiquetas van en español con tildes", () => {
    expect(ETIQUETAS_ALERGENO.lacteos).toBe("Lácteos");
    expect(ETIQUETAS_ALERGENO.frutos_de_cascara).toBe("Frutos de cáscara");
    expect(ETIQUETAS_ALERGENO.mani).toBe("Maní");
  });

  it("ninguna etiqueta es el id crudo ni está vacía", () => {
    for (const [id, etiqueta] of Object.entries(ETIQUETAS_ALERGENO)) {
      expect(etiqueta).not.toBe(id);
      expect(etiqueta.length).toBeGreaterThan(0);
    }
  });

  it("no se puede modificar", () => {
    expect(() => {
      (ETIQUETAS_ALERGENO as Record<string, string>).gluten = "x";
    }).toThrow();
  });
});
