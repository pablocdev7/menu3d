import { registrarCambio, type CambioPlato } from "@menu3d/shared";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useMostrarAviso } from "../componentes/Aviso.js";
import { api, type CartaConBorrador } from "../datos/index.js";

export const claveCarta = (localSlug: string) => ["carta", localSlug] as const;

// Las mutaciones del mismo local van en fila (scope): un guardado no pisa a
// otro y "Publicar" espera a que termine el último guardado.
const scopeCarta = (localSlug: string) => ({ id: `carta-${localSlug}` });

export const TEXTOS_CARTA = {
  cargando: "Cargando la carta",
  errorTitulo: "No pudimos cargar la carta",
  errorDetalle: "Revisá tu conexión y probá de nuevo.",
  reintentar: "Probar de nuevo",
  errorGuardar: "No pudimos guardar el último cambio. Probá de nuevo.",
  errorPublicar:
    "No pudimos publicar. Tus cambios siguen guardados; probá de nuevo.",
  publicados: "Cambios publicados",
} as const;

export function useCarta(localSlug: string) {
  return useQuery({
    queryKey: claveCarta(localSlug),
    queryFn: () => api.carta.obtener(localSlug),
  });
}

function leerCache(cliente: QueryClient, localSlug: string) {
  return cliente.getQueryData<CartaConBorrador>(claveCarta(localSlug));
}

// Registra un cambio: se ve al instante (actualiza la caché) y se guarda en
// el borrador. Si guardar falla, vuelve a pedir la carta y avisa.
export function useCambiarCarta(localSlug: string) {
  const cliente = useQueryClient();
  const mostrarAviso = useMostrarAviso();

  const guardar = useMutation({
    scope: scopeCarta(localSlug),
    mutationFn: (borrador: CartaConBorrador["borrador"]) =>
      api.carta.guardarBorrador(localSlug, borrador),
    onError: () => {
      mostrarAviso(TEXTOS_CARTA.errorGuardar, "error");
      void cliente.invalidateQueries({ queryKey: claveCarta(localSlug) });
    },
  });

  return (platoId: string, cambio: CambioPlato) => {
    const actual = leerCache(cliente, localSlug);
    if (!actual) return;
    const borrador = registrarCambio(
      actual.publicada,
      actual.borrador,
      platoId,
      cambio,
    );
    void cliente.cancelQueries({ queryKey: claveCarta(localSlug) });
    cliente.setQueryData<CartaConBorrador>(claveCarta(localSlug), {
      ...actual,
      borrador,
    });
    guardar.mutate(borrador);
  };
}

export function usePublicar(localSlug: string) {
  const cliente = useQueryClient();
  const navegar = useNavigate();
  const mostrarAviso = useMostrarAviso();

  return useMutation({
    scope: scopeCarta(localSlug),
    mutationFn: () => api.carta.publicar(localSlug),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: claveCarta(localSlug) });
      void navegar("/");
      mostrarAviso(TEXTOS_CARTA.publicados);
    },
    onError: () => mostrarAviso(TEXTOS_CARTA.errorPublicar, "error"),
  });
}
