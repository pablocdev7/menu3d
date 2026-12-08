import { describe, expect, it } from "vitest";
import {
  ARCHIVOS_ICONO,
  NOMBRES_ICONO,
  nombreDeRuta,
  obtenerIcono,
  type NombreIcono,
} from "./catalogo.js";
import { parsearSvg } from "./svg.js";

const MAS =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/></svg>\n';

describe("parsearSvg", () => {
  it("separa atributos en camelCase y contenido", () => {
    const { atributos, contenido } = parsearSvg(MAS);
    expect(atributos).toEqual({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
    });
    expect(contenido).toBe('<line x1="12" y1="5" x2="12" y2="19"/>');
  });

  it("descarta xmlns, width y height", () => {
    const { atributos } = parsearSvg(MAS);
    expect(atributos).not.toHaveProperty("xmlns");
    expect(atributos).not.toHaveProperty("width");
    expect(atributos).not.toHaveProperty("height");
  });

  it("rechaza texto que no es un SVG", () => {
    expect(() => parsearSvg("<div></div>")).toThrow("no es un SVG");
    expect(() => parsearSvg("")).toThrow("no es un SVG");
  });

  it("rechaza un SVG sin viewBox", () => {
    expect(() => parsearSvg('<svg fill="none"><path d="M0 0"/></svg>')).toThrow(
      "viewBox",
    );
  });
});

describe("catálogo de íconos", () => {
  it("tiene exactamente los 18 archivos del diseño", () => {
    expect(NOMBRES_ICONO).toHaveLength(18);
    expect([...ARCHIVOS_ICONO.keys()].sort()).toEqual(
      [...NOMBRES_ICONO].sort(),
    );
  });

  it("todos usan currentColor (trazo o relleno)", () => {
    for (const nombre of NOMBRES_ICONO) {
      const { atributos } = obtenerIcono(nombre);
      expect([atributos.stroke, atributos.fill]).toContain("currentColor");
    }
  });

  it("nombreDeRuta saca carpeta y extensión", () => {
    expect(nombreDeRuta("./svg/nuevo-plato.svg")).toBe("nuevo-plato");
  });

  it("obtenerIcono falla con un nombre que no existe", () => {
    expect(() => obtenerIcono("pizza" as NombreIcono)).toThrow("pizza");
  });
});
