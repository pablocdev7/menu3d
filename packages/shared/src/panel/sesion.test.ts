import { describe, expect, it } from "vitest";
import {
  LocalResumenSchema,
  MembresiaSchema,
  SesionSchema,
  UsuarioSchema,
  type Sesion,
} from "./sesion.js";

const palermo = {
  slug: "brasa-y-copa-palermo",
  nombre: "Brasa & Copa",
  barrio: "Palermo",
};
const belgrano = {
  slug: "brasa-y-copa-belgrano",
  nombre: "Brasa & Copa",
  barrio: "Belgrano",
};

const sesionValida: Sesion = {
  usuario: { id: "u1", nombre: "Laura G.", email: "laura@example.com" },
  localActual: palermo,
  rol: "dueno",
  locales: [palermo, belgrano],
  plan: "carta_datos",
};

describe("UsuarioSchema", () => {
  it("acepta un usuario válido", () => {
    expect(UsuarioSchema.safeParse(sesionValida.usuario).success).toBe(true);
  });

  it("rechaza email inválido y nombre vacío", () => {
    expect(
      UsuarioSchema.safeParse({ ...sesionValida.usuario, email: "laura" })
        .success,
    ).toBe(false);
    expect(
      UsuarioSchema.safeParse({ ...sesionValida.usuario, nombre: "  " })
        .success,
    ).toBe(false);
  });
});

describe("MembresiaSchema", () => {
  it("acepta slug y rol válidos", () => {
    expect(
      MembresiaSchema.safeParse({ localSlug: palermo.slug, rol: "encargado" })
        .success,
    ).toBe(true);
  });

  it("rechaza slug inválido o rol desconocido", () => {
    expect(
      MembresiaSchema.safeParse({ localSlug: "Palermo!", rol: "encargado" })
        .success,
    ).toBe(false);
    expect(
      MembresiaSchema.safeParse({ localSlug: palermo.slug, rol: "supervisor" })
        .success,
    ).toBe(false);
  });
});

describe("LocalResumenSchema", () => {
  it("acepta un local válido", () => {
    expect(LocalResumenSchema.safeParse(palermo).success).toBe(true);
  });

  it("rechaza un local sin barrio", () => {
    expect(
      LocalResumenSchema.safeParse({ ...palermo, barrio: "" }).success,
    ).toBe(false);
  });
});

describe("SesionSchema", () => {
  it("acepta una sesión válida", () => {
    expect(SesionSchema.safeParse(sesionValida).success).toBe(true);
  });

  it("rechaza una sesión sin locales", () => {
    expect(
      SesionSchema.safeParse({ ...sesionValida, locales: [] }).success,
    ).toBe(false);
  });

  it("rechaza un local actual que no está entre los locales", () => {
    const resultado = SesionSchema.safeParse({
      ...sesionValida,
      locales: [belgrano],
    });
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0]?.path).toEqual(["localActual", "slug"]);
  });

  it("rechaza un plan desconocido", () => {
    expect(
      SesionSchema.safeParse({ ...sesionValida, plan: "gratis" }).success,
    ).toBe(false);
  });
});
