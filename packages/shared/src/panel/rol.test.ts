import { describe, expect, it } from "vitest";
import { RolInvitableSchema, RolSchema } from "./rol.js";

describe("RolSchema", () => {
  it.each(["dueno", "encargado", "colaborador"])("acepta %s", (rol) => {
    expect(RolSchema.safeParse(rol).success).toBe(true);
  });

  it.each(["supervisor", "Dueño", "admin", "", 1])("rechaza %s", (rol) => {
    expect(RolSchema.safeParse(rol).success).toBe(false);
  });
});

describe("RolInvitableSchema", () => {
  it("acepta encargado y colaborador", () => {
    expect(RolInvitableSchema.safeParse("encargado").success).toBe(true);
    expect(RolInvitableSchema.safeParse("colaborador").success).toBe(true);
  });

  it("rechaza dueno: no se invita desde el panel", () => {
    expect(RolInvitableSchema.safeParse("dueno").success).toBe(false);
  });
});
