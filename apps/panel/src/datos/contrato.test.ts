import {
  BORRADOR_VACIO,
  BorradorSchema,
  CartaSchema,
  registrarCambio,
  SesionSchema,
} from "@menu3d/shared";
import { describe, expect, it } from "vitest";
import {
  almacenEnMemoria,
  almacenSeguro,
  type Almacen,
} from "./demo/almacen.js";
import { claveDemo, crearApiDemo } from "./demo/adaptador.js";
import { cartasDemo, sesionDemo } from "./demo/fixtures.js";
import type { ApiPanel } from "./puertos.js";

const SLUG = sesionDemo.localActual.slug;

interface Adaptador {
  crear: () => ApiPanel;
  // Un local cuya carta publicada no es válida, para probar que publicar falla.
  crearConCartaInvalida: () => ApiPanel;
}

function almacenConCartaInvalida(): Almacen {
  const almacen = almacenEnMemoria();
  const rota = { ...cartasDemo[SLUG], categorias: [] };
  almacen.setItem(claveDemo(SLUG, "publicada"), JSON.stringify(rota));
  return almacen;
}

// Todos los adaptadores tienen que cumplir el mismo contrato.
// Cuando llegue el http, se suma acá y corre las mismas pruebas.
const adaptadores: [string, Adaptador][] = [
  [
    "demo",
    {
      crear: () => crearApiDemo({ latenciaMs: 0, almacen: almacenEnMemoria() }),
      crearConCartaInvalida: () =>
        crearApiDemo({ latenciaMs: 0, almacen: almacenConCartaInvalida() }),
    },
  ],
];

describe.each(adaptadores)("contrato del adaptador %s", (_nombre, a) => {
  it("la sesión cumple SesionSchema", async () => {
    const sesion = await a.crear().sesion.obtener();
    expect(SesionSchema.safeParse(sesion).success).toBe(true);
  });

  it("carta.obtener devuelve la carta del local y un borrador vacío", async () => {
    const { publicada, borrador } = await a.crear().carta.obtener(SLUG);
    expect(CartaSchema.safeParse(publicada).success).toBe(true);
    expect(BorradorSchema.safeParse(borrador).success).toBe(true);
    expect(publicada.local.slug).toBe(SLUG);
    expect(borrador).toEqual(BORRADOR_VACIO);
  });

  it("carta.obtener falla con un local que no existe", async () => {
    await expect(a.crear().carta.obtener("no-existe")).rejects.toThrow();
  });

  it("guardarBorrador guarda y obtener lo devuelve", async () => {
    const api = a.crear();
    const { publicada } = await api.carta.obtener(SLUG);
    const borrador = registrarCambio(
      publicada,
      BORRADOR_VACIO,
      "bife-de-chorizo",
      {
        disponible: false,
      },
    );
    await api.carta.guardarBorrador(SLUG, borrador);
    expect((await api.carta.obtener(SLUG)).borrador).toEqual(borrador);
  });

  it("guardarBorrador rechaza un borrador inválido", async () => {
    const invalido = {
      cambios: { "bife-de-chorizo": { precios: { Individual: 0 } } },
    };
    await expect(
      a.crear().carta.guardarBorrador(SLUG, invalido as never),
    ).rejects.toThrow();
  });

  it("publicar aplica el borrador, sube la versión y lo vacía", async () => {
    const api = a.crear();
    const { publicada } = await api.carta.obtener(SLUG);
    const borrador = registrarCambio(
      publicada,
      BORRADOR_VACIO,
      "bife-de-chorizo",
      {
        precios: { Individual: 2800000 },
      },
    );
    await api.carta.guardarBorrador(SLUG, borrador);

    const nueva = await api.carta.publicar(SLUG);
    expect(nueva.version).toBe(publicada.version + 1);

    const despues = await api.carta.obtener(SLUG);
    expect(despues.publicada).toEqual(nueva);
    expect(despues.borrador).toEqual(BORRADOR_VACIO);
    const bife = despues.publicada.platos.find(
      (p) => p.id === "bife-de-chorizo",
    );
    expect(bife?.formatos[0]?.precio.centavos).toBe(2800000);
  });

  it("publicar con una carta inválida falla", async () => {
    await expect(
      a.crearConCartaInvalida().carta.publicar(SLUG),
    ).rejects.toThrow();
  });
});

describe("adaptador demo", () => {
  it("devuelve a Laura G., dueña de Palermo y Belgrano con plan carta_datos", async () => {
    const sesion = await crearApiDemo({ latenciaMs: 0 }).sesion.obtener();
    expect(sesion.usuario.nombre).toBe("Laura G.");
    expect(sesion.rol).toBe("dueno");
    expect(sesion.plan).toBe("carta_datos");
    expect(sesion.locales.map((l) => l.barrio)).toEqual([
      "Palermo",
      "Belgrano",
    ]);
    expect(sesion.localActual.nombre).toBe("Brasa & Copa");
  });

  it("rechaza datos de sesión que no cumplen el schema", async () => {
    const api = crearApiDemo({ latenciaMs: 0, sesion: { usuario: {} } });
    await expect(api.sesion.obtener()).rejects.toThrow();
  });

  it("guarda por local: el borrador de Palermo no aparece en Belgrano", async () => {
    const almacen = almacenEnMemoria();
    const api = crearApiDemo({ latenciaMs: 0, almacen });
    const otro = sesionDemo.locales[1]?.slug ?? "";
    await api.carta.guardarBorrador(SLUG, {
      cambios: { "bife-de-chorizo": { disponible: false } },
    });
    expect((await api.carta.obtener(otro)).borrador).toEqual(BORRADOR_VACIO);
  });

  it("persiste en el almacén: otra instancia ve los cambios", async () => {
    const almacen = almacenEnMemoria();
    const borrador = { cambios: { "bife-de-chorizo": { disponible: false } } };
    await crearApiDemo({ latenciaMs: 0, almacen }).carta.guardarBorrador(
      SLUG,
      borrador,
    );
    const otra = crearApiDemo({ latenciaMs: 0, almacen });
    expect((await otra.carta.obtener(SLUG)).borrador).toEqual(borrador);
  });

  it("restablecer vuelve a los datos de ejemplo", async () => {
    const api = crearApiDemo({ latenciaMs: 0, almacen: almacenEnMemoria() });
    await api.carta.guardarBorrador(SLUG, {
      cambios: { "bife-de-chorizo": { disponible: false } },
    });
    await api.carta.publicar(SLUG);
    await api.restablecer();
    const { publicada, borrador } = await api.carta.obtener(SLUG);
    expect(publicada).toEqual(cartasDemo[SLUG]);
    expect(borrador).toEqual(BORRADOR_VACIO);
  });

  it("publicar inválido no cambia nada en el almacén", async () => {
    const almacen = almacenConCartaInvalida();
    const borrador = JSON.stringify({
      cambios: { "bife-de-chorizo": { disponible: false } },
    });
    almacen.setItem(claveDemo(SLUG, "borrador"), borrador);
    const publicadaAntes = almacen.getItem(claveDemo(SLUG, "publicada"));

    const api = crearApiDemo({ latenciaMs: 0, almacen });
    await expect(api.carta.publicar(SLUG)).rejects.toThrow();
    expect(almacen.getItem(claveDemo(SLUG, "publicada"))).toBe(publicadaAntes);
    expect(almacen.getItem(claveDemo(SLUG, "borrador"))).toBe(borrador);
  });

  it("si localStorage falla, sigue funcionando en memoria", async () => {
    const roto: Almacen = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };
    const api = crearApiDemo({ latenciaMs: 0, almacen: almacenSeguro(roto) });
    const borrador = { cambios: { "bife-de-chorizo": { disponible: false } } };
    await api.carta.guardarBorrador(SLUG, borrador);
    expect((await api.carta.obtener(SLUG)).borrador).toEqual(borrador);
  });
});
