import { useQuery } from "@tanstack/react-query";
import { api } from "../datos/index.js";

export const CLAVE_SESION = ["sesion"] as const;

// La sesión casi no cambia mientras se usa el panel: se pide una vez
// y se comparte entre todos los componentes por la caché de TanStack Query.
export function useSesion() {
  return useQuery({
    queryKey: CLAVE_SESION,
    queryFn: () => api.sesion.obtener(),
    staleTime: Infinity,
    retry: 1,
  });
}

// Vocabulario fijo (DISENO-PANEL.md, sección 8): el error dice qué pasó y cómo seguir.
export const TEXTOS_SESION = {
  cargando: "Cargando tu panel",
  errorTitulo: "No pudimos abrir tu panel",
  errorDetalle: "Revisá tu conexión y probá de nuevo.",
  reintentar: "Probar de nuevo",
} as const;
