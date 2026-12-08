import { useSyncExternalStore } from "react";

// Mismo corte que los CSS: por debajo de 768px es celular.
const CONSULTA = "(max-width: 767.98px)";

function suscribir(avisar: () => void) {
  const lista = window.matchMedia(CONSULTA);
  lista.addEventListener("change", avisar);
  return () => lista.removeEventListener("change", avisar);
}

// Solo para textos que cambian según el ancho. El diseño adaptable va en CSS.
export function useEsCelular(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  );
}
