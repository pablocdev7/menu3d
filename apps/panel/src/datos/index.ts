import { z } from "zod";
import { crearApiDemo } from "./demo/adaptador.js";
import type { ApiPanel } from "./puertos.js";

// Qué adaptador usa el panel, según VITE_ADAPTADOR (por defecto, demo).
// El adaptador http llega con la API: se suma "http" al enum y su caso abajo.
const AdaptadorSchema = z.enum(["demo"]).default("demo");

export const adaptador = AdaptadorSchema.parse(import.meta.env.VITE_ADAPTADOR);

export const esDemo = adaptador === "demo";

interface Elegido {
  api: ApiPanel;
  // Solo existe con el adaptador demo.
  restablecerDemo: (() => Promise<void>) | undefined;
}

const ADAPTADORES: Record<typeof adaptador, () => Elegido> = {
  demo: () => {
    const demo = crearApiDemo();
    return { api: demo, restablecerDemo: () => demo.restablecer() };
  },
};

export const { api, restablecerDemo } = ADAPTADORES[adaptador]();

export type { ApiPanel, CartaConBorrador } from "./puertos.js";
