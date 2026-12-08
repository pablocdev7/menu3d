import { describe, expect, it } from "vitest";
import {
  almacenDelNavegador,
  CLAVE_PLEGADO,
  guardarPlegado,
  leerPlegado,
} from "./plegado.js";

function almacenEnMemoria() {
  const datos = new Map<string, string>();
  return {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
  };
}

const almacenRoto = {
  getItem: () => {
    throw new Error("SecurityError");
  },
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
};

describe("plegado de la barra lateral", () => {
  it("guarda y lee el estado plegado", () => {
    const almacen = almacenEnMemoria();
    guardarPlegado(almacen, true);
    expect(almacen.getItem(CLAVE_PLEGADO)).toBe("1");
    expect(leerPlegado(almacen)).toBe(true);
    guardarPlegado(almacen, false);
    expect(leerPlegado(almacen)).toBe(false);
  });

  it("sin nada guardado arranca abierta", () => {
    expect(leerPlegado(almacenEnMemoria())).toBe(false);
  });

  it("con un valor raro arranca abierta", () => {
    const almacen = almacenEnMemoria();
    almacen.setItem(CLAVE_PLEGADO, "quizas");
    expect(leerPlegado(almacen)).toBe(false);
  });

  it("si el almacenamiento falla, no rompe y arranca abierta", () => {
    expect(leerPlegado(almacenRoto)).toBe(false);
    expect(() => guardarPlegado(almacenRoto, true)).not.toThrow();
  });

  it("sin almacenamiento disponible no rompe", () => {
    expect(leerPlegado(undefined)).toBe(false);
    expect(() => guardarPlegado(undefined, true)).not.toThrow();
  });

  it("fuera del navegador no hay almacenamiento", () => {
    expect(almacenDelNavegador()).toBeUndefined();
  });
});
