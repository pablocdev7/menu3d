import { z } from "zod";
import { esquemaSlug } from "../slug.js";
import { PlanSchema } from "./plan.js";
import { RolSchema } from "./rol.js";

export const UsuarioSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().trim().min(1).max(80),
  email: z.email(),
});

export const MembresiaSchema = z.object({
  localSlug: esquemaSlug,
  rol: RolSchema,
});

export const LocalResumenSchema = z.object({
  slug: esquemaSlug,
  nombre: z.string().min(1).max(80),
  barrio: z.string().min(1).max(60),
});

export const SesionSchema = z
  .object({
    usuario: UsuarioSchema,
    localActual: LocalResumenSchema,
    rol: RolSchema, // rol en el local actual
    locales: z.array(LocalResumenSchema).min(1),
    plan: PlanSchema,
  })
  .superRefine((sesion, ctx) => {
    // El local actual tiene que ser uno de los locales del usuario.
    if (!sesion.locales.some((l) => l.slug === sesion.localActual.slug)) {
      ctx.addIssue({
        code: "custom",
        message: `El local "${sesion.localActual.slug}" no está entre los locales del usuario`,
        path: ["localActual", "slug"],
      });
    }
  });

export type Usuario = z.infer<typeof UsuarioSchema>;
export type Membresia = z.infer<typeof MembresiaSchema>;
export type LocalResumen = z.infer<typeof LocalResumenSchema>;
export type Sesion = z.infer<typeof SesionSchema>;
