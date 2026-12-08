import { SesionSchema } from "@menu3d/shared";
import type { ApiPanel } from "../puertos.js";
import { sesionDemo } from "./fixtures.js";

interface OpcionesDemo {
  // Latencia simulada, para ver los estados de carga como con la API real.
  latenciaMs?: number;
  // Permite probar el adaptador con otros datos (por ejemplo, inválidos).
  sesion?: unknown;
}

const esperar = (ms: number) =>
  new Promise<void>((resolver) => setTimeout(resolver, ms));

// Adaptador demo: datos fijos en memoria. Valida lo que devuelve con los
// mismos schemas que va a usar el adaptador http, así el contrato no se desvía.
export function crearApiDemo({
  latenciaMs = 300,
  sesion = sesionDemo,
}: OpcionesDemo = {}): ApiPanel {
  return {
    sesion: {
      async obtener() {
        await esperar(latenciaMs);
        return SesionSchema.parse(sesion);
      },
    },
  };
}
