import { z } from "zod";

// Roles por local (usuario × local × rol). Ver docs/diseno/panel/DECISIONES-PANEL.md.
export const RolSchema = z.enum(["dueno", "encargado", "colaborador"]);

// Los roles que se invitan desde el panel. El dueño se da de alta desde el backoffice.
export const RolInvitableSchema = RolSchema.exclude(["dueno"]);

export type Rol = z.infer<typeof RolSchema>;
export type RolInvitable = z.infer<typeof RolInvitableSchema>;
