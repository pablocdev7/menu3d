import {
  aplicarBorrador,
  BORRADOR_VACIO,
  BorradorSchema,
  CartaSchema,
  SesionSchema,
  type Borrador,
  type Carta,
} from "@menu3d/shared";
import { almacenDelNavegador } from "../../logica/plegado.js";
import type { ApiPanel } from "../puertos.js";
import { almacenSeguro, type Almacen } from "./almacen.js";
import { cartasDemo, sesionDemo } from "./fixtures.js";

interface OpcionesDemo {
  // Latencia simulada, para ver los estados de carga como con la API real.
  latenciaMs?: number;
  // Permite probar el adaptador con otros datos (por ejemplo, inválidos).
  sesion?: unknown;
  // Dónde guarda la carta y el borrador. Por defecto, localStorage.
  almacen?: Almacen;
}

// Lo que solo tiene el demo: volver a los datos de ejemplo.
export interface ApiDemo extends ApiPanel {
  restablecer(): Promise<void>;
}

const esperar = (ms: number) =>
  new Promise<void>((resolver) => setTimeout(resolver, ms));

export const claveDemo = (slug: string, parte: "publicada" | "borrador") =>
  `menu3d.demo.${slug}.${parte}`;

// Adaptador demo: los datos de ejemplo más lo que se cambió, guardado por local.
// Valida todo lo que lee y devuelve con los mismos schemas que va a usar el
// adaptador http, así el contrato no se desvía.
export function crearApiDemo({
  latenciaMs = 300,
  sesion = sesionDemo,
  almacen = almacenSeguro(almacenDelNavegador()),
}: OpcionesDemo = {}): ApiDemo {
  function cartaInicial(slug: string): Carta {
    const carta = cartasDemo[slug];
    if (!carta) throw new Error(`El local "${slug}" no existe en el demo`);
    return carta;
  }

  function leerPublicada(slug: string): Carta {
    const inicial = cartaInicial(slug);
    const guardada = almacen.getItem(claveDemo(slug, "publicada"));
    return guardada ? CartaSchema.parse(JSON.parse(guardada)) : inicial;
  }

  function leerBorrador(slug: string): Borrador {
    const guardado = almacen.getItem(claveDemo(slug, "borrador"));
    return guardado
      ? BorradorSchema.parse(JSON.parse(guardado))
      : BORRADOR_VACIO;
  }

  return {
    sesion: {
      async obtener() {
        await esperar(latenciaMs);
        return SesionSchema.parse(sesion);
      },
    },
    carta: {
      async obtener(slug) {
        await esperar(latenciaMs);
        return { publicada: leerPublicada(slug), borrador: leerBorrador(slug) };
      },
      async guardarBorrador(slug, borrador) {
        await esperar(latenciaMs);
        cartaInicial(slug);
        const valido = BorradorSchema.parse(borrador);
        almacen.setItem(claveDemo(slug, "borrador"), JSON.stringify(valido));
      },
      async publicar(slug) {
        await esperar(latenciaMs);
        // Si algo no valida, tira error antes de escribir: no cambia nada.
        const nueva = aplicarBorrador(leerPublicada(slug), leerBorrador(slug));
        almacen.setItem(claveDemo(slug, "publicada"), JSON.stringify(nueva));
        almacen.removeItem(claveDemo(slug, "borrador"));
        return nueva;
      },
    },
    async restablecer() {
      await esperar(latenciaMs);
      for (const slug of Object.keys(cartasDemo)) {
        almacen.removeItem(claveDemo(slug, "publicada"));
        almacen.removeItem(claveDemo(slug, "borrador"));
      }
    },
  };
}
