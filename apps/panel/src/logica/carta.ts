import {
  estadoPlato,
  formatearPrecio,
  type Borrador,
  type Carta,
  type Categoria,
  type EstadoPlato,
  type Plato,
} from "@menu3d/shared";
import { z } from "zod";

// ---------- Filtro (viene de la URL: ?filtro=sin-stock|con-cambios) ----------

export const FiltroSchema = z.enum(["todo", "sin-stock", "con-cambios"]);
export type Filtro = z.infer<typeof FiltroSchema>;

export const OPCIONES_FILTRO: { valor: Filtro; etiqueta: string }[] = [
  { valor: "todo", etiqueta: "Todo" },
  { valor: "sin-stock", etiqueta: "Sin stock" },
  { valor: "con-cambios", etiqueta: "Con cambios" },
];

// Cualquier valor desconocido (o ausente) es "todo".
export function leerFiltro(parametro: string | null): Filtro {
  const resultado = FiltroSchema.safeParse(parametro);
  return resultado.success ? resultado.data : "todo";
}

// ---------- Búsqueda y agrupado ----------

// "Pesca del DÍA " → "pesca del dia": sin tildes, sin mayúsculas, sin espacios de más.
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .replace(/\s+/g, " ")
    .trim();
}

export function disponibleEnBorrador(
  plato: Plato,
  borrador: Borrador,
): boolean {
  return borrador.cambios[plato.id]?.disponible ?? plato.disponible;
}

export interface Grupo {
  categoria: Categoria;
  platos: Plato[];
}

// Platos que pasan la búsqueda y el filtro, agrupados por categoría (en su orden).
// Las categorías sin platos no aparecen.
export function agruparPlatos(
  carta: Carta,
  borrador: Borrador,
  { busqueda, filtro }: { busqueda: string; filtro: Filtro },
): Grupo[] {
  const buscado = normalizar(busqueda);
  const pasa = (plato: Plato) => {
    if (buscado && !normalizar(plato.nombre).includes(buscado)) return false;
    if (filtro === "sin-stock") return !disponibleEnBorrador(plato, borrador);
    if (filtro === "con-cambios") return plato.id in borrador.cambios;
    return true;
  };

  return [...carta.categorias]
    .sort((a, b) => a.orden - b.orden)
    .map((categoria) => ({
      categoria,
      platos: carta.platos.filter(
        (p) => p.categoriaId === categoria.id && pasa(p),
      ),
    }))
    .filter((g) => g.platos.length > 0);
}

// Qué decir cuando no queda nada para mostrar.
export function textoSinResultados(busqueda: string, filtro: Filtro): string {
  if (normalizar(busqueda)) return "No hay platos con ese nombre.";
  if (filtro === "sin-stock") return "No hay platos sin stock.";
  if (filtro === "con-cambios") return "No hay cambios sin publicar.";
  return "Todavía no hay platos en la carta.";
}

// ---------- Textos ----------

export function textoPendientes(cantidad: number): string {
  return cantidad === 1
    ? "1 cambio sin publicar"
    : `${cantidad} cambios sin publicar`;
}

export type TonoEstado = "normal" | "cambio" | "peligro";

export function textoEstado(
  estado: EstadoPlato,
  cantidadFormatos: number,
): { texto: string; tono: TonoEstado } {
  switch (estado.tipo) {
    case "visible":
      return { texto: "En la carta", tono: "normal" };
    case "sin_stock_oculto":
      return { texto: "Sin stock, no se muestra", tono: "peligro" };
    case "sin_stock_visible":
      return { texto: "Sin stock, se ve en gris", tono: "peligro" };
    case "precio_cambiado": {
      const precio = formatearPrecio(estado.anterior.precio);
      if (cantidadFormatos === 1)
        return { texto: `Antes ${precio}`, tono: "cambio" };
      const mas = estado.cantidad > 1 ? ` y ${estado.cantidad - 1} más` : "";
      return {
        texto: `Antes ${precio} (${estado.anterior.formato})${mas}`,
        tono: "cambio",
      };
    }
  }
}

export function estadoEnCarta(carta: Carta, plato: Plato, borrador: Borrador) {
  return estadoPlato(plato, borrador, carta.local.modoSinStock);
}

// ---------- Precios ----------

// El precio que se ve en el panel: el del borrador si cambió, si no el publicado.
export function precioEfectivo(
  plato: Plato,
  borrador: Borrador,
  formato: string,
): number {
  const enBorrador = borrador.cambios[plato.id]?.precios?.[formato];
  const publicado = plato.formatos.find((f) => f.nombre === formato);
  if (enBorrador !== undefined) return enBorrador;
  if (!publicado) throw new Error(`El plato no tiene el formato "${formato}"`);
  return publicado.precio.centavos;
}

// 980000 → "9.800" (pesos con separador de miles, sin el signo, para los campos).
export function pesosSinSigno(centavos: number): string {
  return new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(
    centavos / 100,
  );
}

// ---------- Miniatura ----------

// URL del póster del video, servido por la carta pública (VITE_URL_CARTA).
// Sin base o sin póster no hay imagen: se muestra el bloque de color.
export function urlPoster(
  base: string | undefined,
  poster: string | undefined,
): string | undefined {
  if (!base || !poster) return undefined;
  if (/^https?:\/\//.test(poster)) return poster;
  return `${base.replace(/\/+$/, "")}/${poster.replace(/^\/+/, "")}`;
}

// Tonos de las miniaturas del diseño: cálidos y apagados, con texto blanco legible.
export const TONOS_MINIATURA = [
  "#9B3B2B",
  "#9A6A2E",
  "#8C4A3A",
  "#6F8A96",
  "#6E3B2E",
  "#7A5C3E",
] as const;

// Siempre el mismo tono para el mismo plato.
export function tonoMiniatura(id: string): string {
  let hash = 0;
  for (const letra of id) hash = (hash * 31 + letra.charCodeAt(0)) >>> 0;
  return TONOS_MINIATURA[hash % TONOS_MINIATURA.length] ?? TONOS_MINIATURA[0];
}
