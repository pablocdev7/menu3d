import { z } from "zod";
import type { Rol } from "./rol.js";

// Una acción por fila de la tabla de roles de DECISIONES-PANEL.md.
export const AccionSchema = z.enum([
  "ver_inicio_y_carta",
  "marcar_sin_stock_y_publicar",
  "cambiar_precios",
  "pedir_platos", // pedir platos nuevos y correcciones, revisar videos
  "ver_datos", // el dueño ve todos sus locales; el encargado, el suyo
  "ver_equipo", // entrar a /equipo; el colaborador solo ve "Tu cuenta"
  "gestionar_encargados", // invitar y quitar
  "gestionar_colaboradores", // invitar y quitar
  "ver_multilocal", // /locales
]);

export type Accion = z.infer<typeof AccionSchema>;

export interface ContextoPermiso {
  cantidadLocales: number;
}

type Regla = boolean | ((ctx: ContextoPermiso) => boolean);

const TABLA: Record<Accion, Record<Rol, Regla>> = {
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
  gestionar_colaboradores: {
    dueno: true,
    encargado: true,
    colaborador: false,
  },
  ver_multilocal: {
    dueno: ({ cantidadLocales }) => cantidadLocales > 1,
    encargado: false,
    colaborador: false,
  },
};

export function puede(rol: Rol, accion: Accion, ctx: ContextoPermiso): boolean {
  const regla = TABLA[accion][rol];
  return typeof regla === "function" ? regla(ctx) : regla;
}
