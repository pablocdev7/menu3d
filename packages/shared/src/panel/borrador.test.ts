import { describe, expect, it } from "vitest";
import type { Carta } from "../carta.js";
import { platoMinimo } from "../plato.fixture.js";
import {
  aplicarBorrador,
  BORRADOR_VACIO,
  BorradorSchema,
  cambioGrande,
  contarCambios,
  estadoPlato,
  parsearPrecioPesos,
  registrarCambio,
  type Borrador,
} from "./borrador.js";

const ars = (centavos: number) => ({ centavos, moneda: "ARS" as const });

const carta: Carta = {
  version: 3,
  local: {
    slug: "el-bodegon",
    nombre: "El Bodegón",
    marca: { colorPrincipal: "#B5462F" },
    modoSinStock: "mostrar",
  },
  categorias: [{ id: "entradas", nombre: "Entradas", orden: 0 }],
  platos: [
    { ...platoMinimo, id: "empanada" },
    {
      ...platoMinimo,
      id: "vino",
      nombre: "Vino",
      formatos: [
        { nombre: "Copa", precio: ars(650000) },
        { nombre: "Botella", precio: ars(2400000) },
      ],
    },
    { ...platoMinimo, id: "flan", disponible: false },
  ],
};

describe("BorradorSchema", () => {
  it("acepta un borrador con precios y stock", () => {
    const borrador = {
      cambios: { vino: { precios: { Copa: 700000 }, disponible: false } },
    };
    expect(BorradorSchema.safeParse(borrador).success).toBe(true);
  });

  it("acepta el borrador vacío", () => {
    expect(BorradorSchema.safeParse(BORRADOR_VACIO).success).toBe(true);
  });

  it.each([0, -100, 15.5])("rechaza el precio %s", (centavos) => {
    const borrador = { cambios: { vino: { precios: { Copa: centavos } } } };
    expect(BorradorSchema.safeParse(borrador).success).toBe(false);
  });

  it("rechaza un id de plato inválido", () => {
    const borrador = { cambios: { "Vino!": { disponible: false } } };
    expect(BorradorSchema.safeParse(borrador).success).toBe(false);
  });
});

describe("registrarCambio", () => {
  it("guarda un precio distinto al publicado", () => {
    const b = registrarCambio(carta, BORRADOR_VACIO, "empanada", {
      precios: { Unidad: 180000 },
    });
    expect(b).toEqual({
      cambios: { empanada: { precios: { Unidad: 180000 } } },
    });
  });

  it("guarda el stock y suma cambios al mismo plato", () => {
    let b = registrarCambio(carta, BORRADOR_VACIO, "vino", {
      disponible: false,
    });
    b = registrarCambio(carta, b, "vino", { precios: { Copa: 700000 } });
    expect(b.cambios.vino).toEqual({
      disponible: false,
      precios: { Copa: 700000 },
    });
  });

  it("no modifica el borrador recibido", () => {
    const original: Borrador = {
      cambios: { vino: { precios: { Copa: 700000 } } },
    };
    const copia = JSON.parse(JSON.stringify(original)) as typeof original;
    registrarCambio(carta, original, "vino", { precios: { Botella: 2500000 } });
    registrarCambio(carta, original, "vino", { precios: { Copa: 650000 } });
    expect(original).toEqual(copia);
  });

  it("si el precio vuelve al publicado, borra la diferencia y el plato", () => {
    const b1 = registrarCambio(carta, BORRADOR_VACIO, "vino", {
      precios: { Copa: 700000 },
    });
    const b2 = registrarCambio(carta, b1, "vino", {
      precios: { Copa: 650000 },
    });
    expect(b2).toEqual(BORRADOR_VACIO);
  });

  it("si el stock vuelve al publicado, deja los precios", () => {
    let b = registrarCambio(carta, BORRADOR_VACIO, "vino", {
      disponible: false,
      precios: { Botella: 2500000 },
    });
    b = registrarCambio(carta, b, "vino", { disponible: true });
    expect(b.cambios.vino).toEqual({ precios: { Botella: 2500000 } });
  });

  it("no registra un cambio igual a lo publicado", () => {
    const b = registrarCambio(carta, BORRADOR_VACIO, "flan", {
      disponible: false,
    });
    expect(b).toEqual(BORRADOR_VACIO);
  });

  it("rechaza un plato que no existe", () => {
    expect(() =>
      registrarCambio(carta, BORRADOR_VACIO, "pizza", { disponible: false }),
    ).toThrow('El plato "pizza" no existe');
  });

  it("rechaza un formato que el plato no tiene", () => {
    expect(() =>
      registrarCambio(carta, BORRADOR_VACIO, "vino", {
        precios: { Jarra: 100 },
      }),
    ).toThrow('no tiene el formato "Jarra"');
  });

  it("rechaza un precio inválido", () => {
    expect(() =>
      registrarCambio(carta, BORRADOR_VACIO, "empanada", {
        precios: { Unidad: 0 },
      }),
    ).toThrow();
  });
});

describe("contarCambios", () => {
  it("cuenta platos, no campos", () => {
    const b: Borrador = {
      cambios: {
        vino: { precios: { Copa: 1, Botella: 2 }, disponible: false },
        flan: { disponible: true },
      },
    };
    expect(contarCambios(b)).toBe(2);
  });

  it("es 0 sin cambios", () => {
    expect(contarCambios(BORRADOR_VACIO)).toBe(0);
  });
});

describe("aplicarBorrador", () => {
  it("aplica precios y stock y sube la versión", () => {
    const b: Borrador = {
      cambios: { vino: { precios: { Botella: 2500000 }, disponible: false } },
    };
    const nueva = aplicarBorrador(carta, b);
    const vino = nueva.platos.find((p) => p.id === "vino");
    expect(nueva.version).toBe(4);
    expect(vino?.disponible).toBe(false);
    expect(vino?.formatos.map((f) => f.precio.centavos)).toEqual([
      650000, 2500000,
    ]);
  });

  it("no modifica la carta recibida", () => {
    const copia = JSON.parse(JSON.stringify(carta)) as typeof carta;
    aplicarBorrador(carta, { cambios: { flan: { disponible: true } } });
    expect(carta).toEqual(copia);
  });

  it("ignora platos y formatos que ya no existen", () => {
    const b: Borrador = {
      cambios: {
        pizza: { disponible: false },
        vino: { precios: { Jarra: 100 } },
      },
    };
    const nueva = aplicarBorrador(carta, b);
    expect(nueva.platos).toEqual(carta.platos);
  });

  it("falla si la carta resultante no es válida", () => {
    const rota = {
      ...carta,
      platos: [{ ...platoMinimo, categoriaId: "postres" }],
    };
    expect(() => aplicarBorrador(rota, BORRADOR_VACIO)).toThrow("postres");
  });
});

describe("estadoPlato", () => {
  const [empanada, vino, flan] = carta.platos as [
    Carta["platos"][number],
    Carta["platos"][number],
    Carta["platos"][number],
  ];

  it("visible sin cambios", () => {
    expect(estadoPlato(empanada, BORRADOR_VACIO, "mostrar")).toEqual({
      tipo: "visible",
    });
  });

  it("precio cambiado, con el precio anterior del primer formato cambiado", () => {
    const b: Borrador = {
      cambios: { vino: { precios: { Botella: 2500000, Copa: 700000 } } },
    };
    expect(estadoPlato(vino, b, "mostrar")).toEqual({
      tipo: "precio_cambiado",
      anterior: { formato: "Copa", precio: ars(650000) },
      cantidad: 2,
    });
  });

  it("sin stock según el modo del local", () => {
    expect(estadoPlato(flan, BORRADOR_VACIO, "mostrar").tipo).toBe(
      "sin_stock_visible",
    );
    expect(estadoPlato(flan, BORRADOR_VACIO, "ocultar").tipo).toBe(
      "sin_stock_oculto",
    );
  });

  it("sin stock gana sobre precio cambiado", () => {
    const b: Borrador = {
      cambios: { vino: { precios: { Copa: 700000 }, disponible: false } },
    };
    expect(estadoPlato(vino, b, "ocultar").tipo).toBe("sin_stock_oculto");
  });

  it("si el borrador vuelve a poner stock, queda visible", () => {
    const b: Borrador = { cambios: { flan: { disponible: true } } };
    expect(estadoPlato(flan, b, "mostrar").tipo).toBe("visible");
  });
});

describe("parsearPrecioPesos", () => {
  it.each([
    ["31.000", 3100000],
    ["31000", 3100000],
    ["$ 31.000", 3100000],
    ["$31.000", 3100000],
    ["  9.800 ", 980000],
    ["1.250.000", 125000000],
    ["5", 500],
  ])("lee %s", (texto, centavos) => {
    expect(parsearPrecioPesos(texto)).toEqual({ ok: true, centavos });
  });

  it.each([
    ["", "Escribí un precio."],
    ["$ ", "Escribí un precio."],
    ["0", "El precio tiene que ser mayor que 0."],
    ["0.000", "El precio tiene que ser mayor que 0."],
    ["-500", "El precio tiene que ser mayor que 0."],
    ["31.000,50", "Escribí el precio sin centavos, por ejemplo 31.000."],
    ["9.5", "Escribí el precio sin centavos, por ejemplo 31.000."],
    ["31.00", "Escribí el precio sin centavos, por ejemplo 31.000."],
    ["treinta", "Usá solo números, por ejemplo 31.000."],
    ["31k", "Usá solo números, por ejemplo 31.000."],
    ["100.000.000", "El precio es demasiado alto. Revisalo."],
  ])("rechaza %j", (texto, error) => {
    expect(parsearPrecioPesos(texto)).toEqual({ ok: false, error });
  });
});

describe("cambioGrande", () => {
  it("es verdadero si más que duplica o baja a menos de la mitad", () => {
    expect(cambioGrande(920000, 1840001)).toBe(true);
    expect(cambioGrande(920000, 459999)).toBe(true);
  });

  it("es falso en el doble o la mitad exactos y en cambios chicos", () => {
    expect(cambioGrande(920000, 1840000)).toBe(false);
    expect(cambioGrande(920000, 460000)).toBe(false);
    expect(cambioGrande(920000, 980000)).toBe(false);
  });
});
