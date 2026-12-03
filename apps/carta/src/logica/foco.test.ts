import { describe, expect, it } from "vitest";
import { anilloAlDevolverFoco, modalidadDeEvento } from "./foco.js";

describe("modalidadDeEvento", () => {
  it("una tecla es teclado", () => {
    expect(modalidadDeEvento("keydown")).toBe("teclado");
  });

  it("mouse, toque y puntero son puntero", () => {
    expect(modalidadDeEvento("pointerdown")).toBe("puntero");
    expect(modalidadDeEvento("mousedown")).toBe("puntero");
    expect(modalidadDeEvento("touchstart")).toBe("puntero");
  });

  it("otros eventos no cambian nada", () => {
    expect(modalidadDeEvento("keyup")).toBeNull();
    expect(modalidadDeEvento("scroll")).toBeNull();
    expect(modalidadDeEvento("")).toBeNull();
  });
});

describe("anilloAlDevolverFoco", () => {
  it("con teclado se ve el anillo", () => {
    expect(anilloAlDevolverFoco("teclado")).toBe(true);
  });

  it("con mouse o toque no se ve", () => {
    expect(anilloAlDevolverFoco("puntero")).toBe(false);
  });

  it("sin interacción previa no se ve", () => {
    expect(anilloAlDevolverFoco(null)).toBe(false);
  });
});
