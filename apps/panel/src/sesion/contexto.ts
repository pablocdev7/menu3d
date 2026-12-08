import type { Sesion } from "@menu3d/shared";
import { useOutletContext } from "react-router";

// El Marco solo muestra las páginas cuando la sesión ya cargó y se la pasa
// por el contexto del Outlet. Así cada página la tiene sin chequear "undefined".
export function useSesionActual(): Sesion {
  return useOutletContext<Sesion>();
}
