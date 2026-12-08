import { describe, expect, it } from "vitest";
import { ITEMS_NAVEGACION, itemsVisibles } from "./navegacion.js";

const etiquetas = (ctx: Parameters<typeof itemsVisibles>[0]) =>
  itemsVisibles(ctx).map((i) => i.etiqueta);

describe("itemsVisibles", () => {
  it("el dueño ve las 5 secciones en orden", () => {
    expect(etiquetas({ rol: "dueno", cantidadLocales: 2 })).toEqual([
      "Inicio",
      "Carta",
      "Nuevo plato",
      "Datos",
      "Equipo",
    ]);
  });

  it("el encargado también ve las 5", () => {
    expect(etiquetas({ rol: "encargado", cantidadLocales: 1 })).toHaveLength(5);
  });

  it("el colaborador solo ve Inicio, Carta y Equipo", () => {
    expect(etiquetas({ rol: "colaborador", cantidadLocales: 1 })).toEqual([
      "Inicio",
      "Carta",
      "Equipo",
    ]);
  });

  it("el colaborador no ve Nuevo plato ni Datos", () => {
    const rutas = itemsVisibles({ rol: "colaborador", cantidadLocales: 1 }).map(
      (i) => i.ruta,
    );
    expect(rutas).not.toContain("/nuevo-plato");
    expect(rutas).not.toContain("/datos");
  });

  it("no muestra secciones que no están en la lista", () => {
    const rutas = itemsVisibles({ rol: "dueno", cantidadLocales: 2 }).map(
      (i) => i.ruta,
    );
    expect(rutas).not.toContain("/locales");
    expect(rutas).not.toContain("/ingreso");
  });

  it("las rutas no se repiten", () => {
    const rutas = ITEMS_NAVEGACION.map((i) => i.ruta);
    expect(new Set(rutas).size).toBe(rutas.length);
  });
});
