import { describe, expect, it } from "vitest";
import {
  PLANTILLAS_FORMATO,
  PLANTILLA_FORMATO_POR_DEFECTO,
} from "./formatos.js";
import { platoMinimo } from "./plato.fixture.js";
import { PlatoSchema } from "./plato.js";

const precio = { centavos: 100000, moneda: "ARS" } as const;

// Arma un plato con un formato por cada nombre de la plantilla.
const platoCon = (nombres: readonly string[]) => ({
  ...platoMinimo,
  formatos: nombres.map((nombre) => ({ nombre, precio })),
});

describe("PLANTILLAS_FORMATO", () => {
  it("trae las 8 plantillas pedidas, en orden", () => {
    expect(PLANTILLAS_FORMATO.map((p) => p.nombre)).toEqual([
      "Unidad",
      "Medida / Botella",
      "Copa / Botella",
      "Vaso / Jarra",
      "Simple / Doble",
      "x6 / x12 / x24",
      "Unidad / Media docena / Docena",
      "Chico / Mediano / Grande",
    ]);
  });

  it("la plantilla por defecto existe y tiene un solo formato", () => {
    const porDefecto = PLANTILLAS_FORMATO.find(
      (p) => p.id === PLANTILLA_FORMATO_POR_DEFECTO,
    );
    expect(porDefecto?.formatos).toEqual(["Unidad"]);
  });

  it("los ids no se repiten", () => {
    const ids = PLANTILLAS_FORMATO.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("el nombre visible es la lista de formatos separada por ' / '", () => {
    for (const p of PLANTILLAS_FORMATO) {
      expect(p.nombre).toBe(p.formatos.join(" / "));
    }
  });

  it.each(PLANTILLAS_FORMATO.map((p) => [p.id, p.formatos] as const))(
    "la plantilla %s da formatos que pasan el contrato",
    (_id, nombres) => {
      expect(PlatoSchema.safeParse(platoCon(nombres)).success).toBe(true);
    },
  );

  it("también se aceptan formatos escritos a mano", () => {
    const plato = platoCon(["Porción", "Fuente para 4"]);
    expect(PlatoSchema.safeParse(plato).success).toBe(true);
  });

  it("no se puede agregar ni cambiar una plantilla", () => {
    expect(() =>
      (PLANTILLAS_FORMATO as unknown[]).push({ id: "otra" }),
    ).toThrow();
    const primera = PLANTILLAS_FORMATO[0] as { nombre: string };
    expect(() => {
      primera.nombre = "Otra";
    }).toThrow();
  });

  it("no se puede tocar la lista de formatos de una plantilla", () => {
    const formatos = PLANTILLAS_FORMATO[1]?.formatos as string[];
    expect(() => formatos.push("Damajuana")).toThrow();
  });
});
