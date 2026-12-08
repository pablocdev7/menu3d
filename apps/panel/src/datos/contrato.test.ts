import { SesionSchema } from "@menu3d/shared";
import { describe, expect, it } from "vitest";
import { crearApiDemo } from "./demo/adaptador.js";
import type { ApiPanel } from "./puertos.js";

// Todos los adaptadores tienen que cumplir el mismo contrato.
// Cuando llegue el http, se suma acá y corre las mismas pruebas.
const adaptadores: [string, () => ApiPanel][] = [
  ["demo", () => crearApiDemo({ latenciaMs: 0 })],
];

describe.each(adaptadores)("contrato del adaptador %s", (_nombre, crear) => {
  it("la sesión cumple SesionSchema", async () => {
    const sesion = await crear().sesion.obtener();
    expect(SesionSchema.safeParse(sesion).success).toBe(true);
  });
});

describe("adaptador demo", () => {
  it("devuelve a Laura G., dueña de Palermo y Belgrano con plan carta_datos", async () => {
    const sesion = await crearApiDemo({ latenciaMs: 0 }).sesion.obtener();
    expect(sesion.usuario.nombre).toBe("Laura G.");
    expect(sesion.rol).toBe("dueno");
    expect(sesion.plan).toBe("carta_datos");
    expect(sesion.locales.map((l) => l.barrio)).toEqual([
      "Palermo",
      "Belgrano",
    ]);
    expect(sesion.localActual.nombre).toBe("Brasa & Copa");
  });

  it("rechaza datos que no cumplen el schema", async () => {
    const api = crearApiDemo({ latenciaMs: 0, sesion: { usuario: {} } });
    await expect(api.sesion.obtener()).rejects.toThrow();
  });
});
