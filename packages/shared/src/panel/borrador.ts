import { z } from "zod";
import { CartaSchema, type Carta, type ModoSinStock } from "../carta.js";
import type { Plato, Precio } from "../plato.js";
import { esquemaSlug } from "../slug.js";

// El borrador guarda solo las diferencias con la carta publicada:
// por plato, los precios (en centavos, por nombre de formato) y el stock.
export const CambioPlatoSchema = z.object({
  precios: z
    .record(z.string().min(1).max(30), z.number().int().positive())
    .optional(),
  disponible: z.boolean().optional(),
});

export const BorradorSchema = z.object({
  cambios: z.record(esquemaSlug, CambioPlatoSchema),
});

export type CambioPlato = z.infer<typeof CambioPlatoSchema>;
export type Borrador = z.infer<typeof BorradorSchema>;

export const BORRADOR_VACIO: Borrador = { cambios: {} };

function buscarPlato(carta: Carta, platoId: string): Plato {
  const plato = carta.platos.find((p) => p.id === platoId);
  if (!plato) throw new Error(`El plato "${platoId}" no existe en la carta`);
  return plato;
}

// Suma un cambio al borrador y devuelve uno nuevo (no modifica el recibido).
// Si un valor vuelve a ser el de la carta publicada, esa diferencia se borra,
// y si el plato queda sin diferencias, sale del borrador.
export function registrarCambio(
  carta: Carta,
  borrador: Borrador,
  platoId: string,
  cambio: CambioPlato,
): Borrador {
  const plato = buscarPlato(carta, platoId);
  const valido = CambioPlatoSchema.parse(cambio);

  const precioPublicado = new Map(
    plato.formatos.map((f) => [f.nombre, f.precio.centavos]),
  );
  for (const formato of Object.keys(valido.precios ?? {})) {
    if (!precioPublicado.has(formato)) {
      throw new Error(`El plato "${platoId}" no tiene el formato "${formato}"`);
    }
  }

  const previo = borrador.cambios[platoId] ?? {};

  const precios: Record<string, number> = {};
  for (const [formato, centavos] of Object.entries({
    ...previo.precios,
    ...valido.precios,
  })) {
    if (centavos !== precioPublicado.get(formato)) precios[formato] = centavos;
  }

  const disponible = valido.disponible ?? previo.disponible;

  const nuevo: CambioPlato = {};
  if (Object.keys(precios).length > 0) nuevo.precios = precios;
  if (disponible !== undefined && disponible !== plato.disponible) {
    nuevo.disponible = disponible;
  }

  const cambios = { ...borrador.cambios };
  if (Object.keys(nuevo).length > 0) cambios[platoId] = nuevo;
  else delete cambios[platoId];
  return { cambios };
}

// Cantidad de platos con algún cambio sin publicar.
export function contarCambios(borrador: Borrador): number {
  return Object.keys(borrador.cambios).length;
}

// La carta como queda al publicar: cambios aplicados, versión + 1 y validada.
// Los platos o formatos del borrador que ya no existen se ignoran.
export function aplicarBorrador(carta: Carta, borrador: Borrador): Carta {
  const platos = carta.platos.map((plato) => {
    const cambio = borrador.cambios[plato.id];
    if (!cambio) return plato;
    return {
      ...plato,
      formatos: plato.formatos.map((f) => {
        const centavos = cambio.precios?.[f.nombre];
        return centavos === undefined
          ? f
          : { ...f, precio: { ...f.precio, centavos } };
      }),
      disponible: cambio.disponible ?? plato.disponible,
    };
  });
  return CartaSchema.parse({ ...carta, version: carta.version + 1, platos });
}

export type EstadoPlato =
  | { tipo: "visible" }
  | {
      tipo: "precio_cambiado";
      // El primer formato cambiado (en el orden del plato) y su precio publicado.
      anterior: { formato: string; precio: Precio };
      cantidad: number;
    }
  | { tipo: "sin_stock_oculto" }
  | { tipo: "sin_stock_visible" };

// Cómo queda el plato con el borrador. "Sin stock" gana sobre "precio cambiado",
// porque es lo que más cambia lo que ve el comensal.
export function estadoPlato(
  plato: Plato,
  borrador: Borrador,
  modoSinStock: ModoSinStock,
): EstadoPlato {
  const cambio = borrador.cambios[plato.id];
  const disponible = cambio?.disponible ?? plato.disponible;
  if (!disponible) {
    return {
      tipo:
        modoSinStock === "ocultar" ? "sin_stock_oculto" : "sin_stock_visible",
    };
  }

  const cambiados = plato.formatos.filter(
    (f) =>
      cambio?.precios?.[f.nombre] !== undefined &&
      cambio.precios[f.nombre] !== f.precio.centavos,
  );
  const primero = cambiados[0];
  if (!primero) return { tipo: "visible" };
  return {
    tipo: "precio_cambiado",
    anterior: { formato: primero.nombre, precio: primero.precio },
    cantidad: cambiados.length,
  };
}

const PRECIO_MAXIMO_PESOS = 99_999_999;

export type ResultadoPrecio =
  { ok: true; centavos: number } | { ok: false; error: string };

// Lee un precio en pesos enteros como lo escribe una persona:
// "31.000", "31000" y "$ 31.000" valen 3.100.000 centavos.
export function parsearPrecioPesos(texto: string): ResultadoPrecio {
  const limpio = texto
    .trim()
    .replace(/^\$\s*/, "")
    .trim();
  if (limpio === "") return { ok: false, error: "Escribí un precio." };
  if (limpio.startsWith("-")) {
    return { ok: false, error: "El precio tiene que ser mayor que 0." };
  }
  if (/[^\d.,]/.test(limpio)) {
    return { ok: false, error: "Usá solo números, por ejemplo 31.000." };
  }
  // Puntos solo como separador de miles: 31.000 o 1.250.000.
  if (!/^\d+$/.test(limpio) && !/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    return {
      ok: false,
      error: "Escribí el precio sin centavos, por ejemplo 31.000.",
    };
  }
  const pesos = Number(limpio.replaceAll(".", ""));
  if (pesos === 0) {
    return { ok: false, error: "El precio tiene que ser mayor que 0." };
  }
  if (pesos > PRECIO_MAXIMO_PESOS) {
    return { ok: false, error: "El precio es demasiado alto. Revisalo." };
  }
  return { ok: true, centavos: pesos * 100 };
}

// Un cambio es grande si el precio nuevo es más del doble o menos de la mitad.
export function cambioGrande(anterior: number, nuevo: number): boolean {
  return nuevo > anterior * 2 || nuevo < anterior / 2;
}
