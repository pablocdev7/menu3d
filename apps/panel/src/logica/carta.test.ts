import { BORRADOR_VACIO, type Borrador, type Carta } from "@menu3d/shared";
import { describe, expect, it } from "vitest";
import { cartasDemo } from "../datos/demo/fixtures.js";
import {
  agruparPlatos,
  leerFiltro,
  normalizar,
  pesosSinSigno,
  precioEfectivo,
  textoEstado,
  textoPendientes,
  textoSinResultados,
  tonoMiniatura,
  TONOS_MINIATURA,
  urlPoster,
} from "./carta.js";

const carta = Object.values(cartasDemo)[0] as Carta;
const plato = (id: string) => {
  const p = carta.platos.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
};
const nombres = (grupos: ReturnType<typeof agruparPlatos>) =>
  grupos.flatMap((g) => g.platos.map((p) => p.id));

describe("leerFiltro", () => {
  it("lee los filtros válidos", () => {
    expect(leerFiltro("sin-stock")).toBe("sin-stock");
    expect(leerFiltro("con-cambios")).toBe("con-cambios");
  });

  it("cualquier otra cosa es todo", () => {
    expect(leerFiltro(null)).toBe("todo");
    expect(leerFiltro("")).toBe("todo");
    expect(leerFiltro("SIN-STOCK")).toBe("todo");
    expect(leerFiltro("<script>")).toBe("todo");
  });
});

describe("normalizar", () => {
  it("saca tildes, mayúsculas y espacios de más", () => {
    expect(normalizar("  Pesca  del DÍA ")).toBe("pesca del dia");
    expect(normalizar("Limonada, menta y JENGIBRE")).toBe(
      "limonada, menta y jengibre",
    );
  });

  it("con texto vacío devuelve vacío", () => {
    expect(normalizar("   ")).toBe("");
  });
});

describe("agruparPlatos", () => {
  it("agrupa todo por categoría, en orden", () => {
    const grupos = agruparPlatos(carta, BORRADOR_VACIO, {
      busqueda: "",
      filtro: "todo",
    });
    expect(grupos.map((g) => g.categoria.id)).toEqual([
      "entradas",
      "para-compartir",
      "principales",
      "bebidas",
    ]);
    expect(nombres(grupos)).toHaveLength(carta.platos.length);
  });

  it("busca sin distinguir tildes ni mayúsculas", () => {
    const grupos = agruparPlatos(carta, BORRADOR_VACIO, {
      busqueda: "LIMÓN",
      filtro: "todo",
    });
    expect(nombres(grupos)).toEqual(["limonada-menta-jengibre"]);
  });

  it("filtra sin stock según el borrador", () => {
    const borrador: Borrador = {
      cambios: {
        "bife-de-chorizo": { disponible: false },
        "pinchos-de-cerdo": { disponible: true },
      },
    };
    const grupos = agruparPlatos(carta, borrador, {
      busqueda: "",
      filtro: "sin-stock",
    });
    expect(nombres(grupos)).toEqual(["bife-de-chorizo"]);
  });

  it("filtra con cambios y saca las categorías vacías", () => {
    const borrador: Borrador = {
      cambios: { "rosado-de-la-casa": { precios: { Copa: 700000 } } },
    };
    const grupos = agruparPlatos(carta, borrador, {
      busqueda: "",
      filtro: "con-cambios",
    });
    expect(grupos.map((g) => g.categoria.id)).toEqual(["bebidas"]);
  });

  it("sin coincidencias devuelve una lista vacía", () => {
    expect(
      agruparPlatos(carta, BORRADOR_VACIO, {
        busqueda: "pizza",
        filtro: "todo",
      }),
    ).toEqual([]);
  });
});

describe("textoSinResultados", () => {
  it("con búsqueda habla del nombre", () => {
    expect(textoSinResultados("pizza", "sin-stock")).toBe(
      "No hay platos con ese nombre.",
    );
  });

  it("sin búsqueda habla del filtro", () => {
    expect(textoSinResultados(" ", "sin-stock")).toBe(
      "No hay platos sin stock.",
    );
    expect(textoSinResultados("", "con-cambios")).toBe(
      "No hay cambios sin publicar.",
    );
  });
});

describe("textoPendientes", () => {
  it("singular y plural", () => {
    expect(textoPendientes(1)).toBe("1 cambio sin publicar");
    expect(textoPendientes(3)).toBe("3 cambios sin publicar");
  });

  it("cero va en plural", () => {
    expect(textoPendientes(0)).toBe("0 cambios sin publicar");
  });
});

describe("textoEstado", () => {
  const ars = (centavos: number) => ({ centavos, moneda: "ARS" as const });

  it("visible", () => {
    expect(textoEstado({ tipo: "visible" }, 1)).toEqual({
      texto: "En la carta",
      tono: "normal",
    });
  });

  it("sin stock según el modo", () => {
    expect(textoEstado({ tipo: "sin_stock_oculto" }, 1).texto).toBe(
      "Sin stock, no se muestra",
    );
    expect(textoEstado({ tipo: "sin_stock_visible" }, 1)).toEqual({
      texto: "Sin stock, se ve en gris",
      tono: "peligro",
    });
  });

  it("precio cambiado con un formato", () => {
    const estado = {
      tipo: "precio_cambiado" as const,
      anterior: { formato: "Individual", precio: ars(920000) },
      cantidad: 1,
    };
    expect(textoEstado(estado, 1)).toEqual({
      texto: "Antes $\u00a09.200",
      tono: "cambio",
    });
  });

  it("precio cambiado con varios formatos nombra el formato", () => {
    const estado = {
      tipo: "precio_cambiado" as const,
      anterior: { formato: "Copa", precio: ars(650000) },
      cantidad: 2,
    };
    expect(textoEstado(estado, 2).texto).toBe(
      "Antes $\u00a06.500 (Copa) y 1 más",
    );
  });
});

describe("precioEfectivo", () => {
  it("usa el borrador si cambió y si no el publicado", () => {
    const vino = plato("rosado-de-la-casa");
    const borrador: Borrador = {
      cambios: { "rosado-de-la-casa": { precios: { Copa: 700000 } } },
    };
    expect(precioEfectivo(vino, borrador, "Copa")).toBe(700000);
    expect(precioEfectivo(vino, borrador, "Botella")).toBe(2400000);
  });

  it("falla con un formato que no existe", () => {
    expect(() =>
      precioEfectivo(plato("rosado-de-la-casa"), BORRADOR_VACIO, "Jarra"),
    ).toThrow("Jarra");
  });
});

describe("pesosSinSigno", () => {
  it("formatea con separador de miles", () => {
    expect(pesosSinSigno(980000)).toBe("9.800");
    expect(pesosSinSigno(125000000)).toBe("1.250.000");
  });

  it("muestra centavos si los hay", () => {
    expect(pesosSinSigno(980050)).toBe("9.800,5");
  });
});

describe("urlPoster", () => {
  it("une base y póster sin barras dobles", () => {
    expect(urlPoster("https://carta.example/", "/videos/bifes.jpg")).toBe(
      "https://carta.example/videos/bifes.jpg",
    );
    expect(urlPoster("http://localhost:5173", "videos/bifes.jpg")).toBe(
      "http://localhost:5173/videos/bifes.jpg",
    );
  });

  it("respeta un póster con URL completa", () => {
    expect(urlPoster("https://a.example", "https://cdn.example/p.jpg")).toBe(
      "https://cdn.example/p.jpg",
    );
  });

  it("sin base o sin póster no hay imagen", () => {
    expect(urlPoster(undefined, "/videos/bifes.jpg")).toBeUndefined();
    expect(urlPoster("", "/videos/bifes.jpg")).toBeUndefined();
    expect(urlPoster("https://a.example", undefined)).toBeUndefined();
  });
});

describe("tonoMiniatura", () => {
  it("siempre da el mismo tono de la paleta para el mismo plato", () => {
    expect(tonoMiniatura("bife-de-chorizo")).toBe(
      tonoMiniatura("bife-de-chorizo"),
    );
    expect(TONOS_MINIATURA).toContain(tonoMiniatura("bife-de-chorizo"));
  });

  it("funciona con un id vacío", () => {
    expect(TONOS_MINIATURA).toContain(tonoMiniatura(""));
  });
});
