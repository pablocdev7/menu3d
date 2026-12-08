import { describe, expect, it } from "vitest";
import { AccionSchema, puede, type Accion } from "./permisos.js";
import type { Rol } from "./rol.js";

const UN_LOCAL = { cantidadLocales: 1 };
const DOS_LOCALES = { cantidadLocales: 2 };

// La tabla de DECISIONES-PANEL.md, fila por fila (con un solo local).
const ESPERADO: Record<Accion, Record<Rol, boolean>> = {
  ver_inicio_y_carta: { dueno: true, encargado: true, colaborador: true },
  marcar_sin_stock_y_publicar: {
    dueno: true,
    encargado: true,
    colaborador: true,
  },
  cambiar_precios: { dueno: true, encargado: true, colaborador: false },
  pedir_platos: { dueno: true, encargado: true, colaborador: false },
  ver_datos: { dueno: true, encargado: true, colaborador: false },
  ver_equipo: { dueno: true, encargado: true, colaborador: true },
  gestionar_encargados: { dueno: true, encargado: false, colaborador: false },
  gestionar_colaboradores: { dueno: true, encargado: true, colaborador: false },
  ver_multilocal: { dueno: false, encargado: false, colaborador: false },
};

const casos = Object.entries(ESPERADO).flatMap(([accion, porRol]) =>
  Object.entries(porRol).map(
    ([rol, esperado]) => [rol as Rol, accion as Accion, esperado] as const,
  ),
);

describe("puede", () => {
  it.each(casos)("%s / %s → %s", (rol, accion, esperado) => {
    expect(puede(rol, accion, UN_LOCAL)).toBe(esperado);
  });

  it("el dueño con más de un local ve el multilocal", () => {
    expect(puede("dueno", "ver_multilocal", DOS_LOCALES)).toBe(true);
  });

  it("encargado y colaborador no ven el multilocal aunque haya varios locales", () => {
    expect(puede("encargado", "ver_multilocal", DOS_LOCALES)).toBe(false);
    expect(puede("colaborador", "ver_multilocal", DOS_LOCALES)).toBe(false);
  });

  it("el colaborador solo puede ver Inicio, Carta y Equipo y marcar sin stock", () => {
    const permitidas = AccionSchema.options.filter((a) =>
      puede("colaborador", a, DOS_LOCALES),
    );
    expect(permitidas).toEqual([
      "ver_inicio_y_carta",
      "marcar_sin_stock_y_publicar",
      "ver_equipo",
    ]);
  });

  it("ver Equipo no habilita invitar ni quitar a nadie", () => {
    expect(puede("colaborador", "ver_equipo", UN_LOCAL)).toBe(true);
    expect(puede("colaborador", "gestionar_colaboradores", UN_LOCAL)).toBe(
      false,
    );
    expect(puede("colaborador", "gestionar_encargados", UN_LOCAL)).toBe(false);
  });
});

describe("AccionSchema", () => {
  it("acepta una acción de la tabla", () => {
    expect(AccionSchema.safeParse("cambiar_precios").success).toBe(true);
  });

  it("rechaza acciones que no están en la tabla", () => {
    expect(AccionSchema.safeParse("borrar_local").success).toBe(false);
    expect(AccionSchema.safeParse("ver_supervisor").success).toBe(false);
  });
});
