import { z } from "zod";
import type { RolInvitable } from "./rol.js";

// carta: solo la carta. carta_datos: suma Datos. datos_pro: suma la matriz de menú.
export const PlanSchema = z.enum(["carta", "carta_datos", "datos_pro"]);

export type Plan = z.infer<typeof PlanSchema>;

export function tieneDatos(plan: Plan): boolean {
  return plan === "carta_datos" || plan === "datos_pro";
}

export function tieneMatriz(plan: Plan): boolean {
  return plan === "datos_pro";
}

// Provisorio: 3 encargados y 3 colaboradores por local en todos los planes.
// Cuando se decida por plan, se cambia solo esta tabla.
const LIMITES: Record<Plan, Record<RolInvitable, number>> = {
  carta: { encargado: 3, colaborador: 3 },
  carta_datos: { encargado: 3, colaborador: 3 },
  datos_pro: { encargado: 3, colaborador: 3 },
};

export function limiteMiembros(plan: Plan, rol: RolInvitable): number {
  return LIMITES[plan][rol];
}
