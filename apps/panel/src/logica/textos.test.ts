import { describe, expect, it } from "vitest";
import { ETIQUETA_ROL, iniciales, inicialLocal } from "./textos.js";

describe("iniciales", () => {
  it("toma la primera letra de las dos primeras palabras", () => {
    expect(iniciales("Laura G.")).toBe("LG");
    expect(iniciales("ana maría pérez")).toBe("AM");
  });

  it("con una sola palabra devuelve una letra", () => {
    expect(iniciales("Laura")).toBe("L");
  });

  it("con texto vacío o solo espacios devuelve vacío", () => {
    expect(iniciales("")).toBe("");
    expect(iniciales("   ")).toBe("");
  });
});

describe("inicialLocal", () => {
  it("devuelve la primera letra en mayúscula", () => {
    expect(inicialLocal("Brasa & Copa")).toBe("B");
    expect(inicialLocal("ámbar")).toBe("Á");
  });

  it("saltea signos del principio", () => {
    expect(inicialLocal("¡Ole!")).toBe("O");
  });

  it("sin letras ni números devuelve vacío", () => {
    expect(inicialLocal("&&")).toBe("");
  });
});

describe("ETIQUETA_ROL", () => {
  it("tiene una etiqueta por rol y ninguna es Supervisor", () => {
    expect(Object.values(ETIQUETA_ROL)).toEqual([
      "Dueño",
      "Encargado",
      "Colaborador",
    ]);
  });
});
