import { parsearSvg, type SvgParseado } from "./svg.js";

// Los 18 íconos de docs/diseno/panel/iconos (copiados en ./svg).
export const NOMBRES_ICONO = [
  "aviso",
  "buscar",
  "camara",
  "carta",
  "cerrar",
  "datos",
  "equipo",
  "etiqueta-precio",
  "flecha-derecha",
  "flecha-izquierda",
  "inicio",
  "lapiz",
  "mas",
  "matriz",
  "nuevo-plato",
  "play",
  "plegar-menu",
  "sin-stock",
] as const;

export type NombreIcono = (typeof NOMBRES_ICONO)[number];

const crudos = import.meta.glob<string>("./svg/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

// "./svg/nuevo-plato.svg" → "nuevo-plato"
export const nombreDeRuta = (ruta: string) =>
  ruta.replace(/^.*\//, "").replace(/\.svg$/, "");

export const ARCHIVOS_ICONO: ReadonlyMap<string, SvgParseado> = new Map(
  Object.entries(crudos).map(([ruta, crudo]) => [
    nombreDeRuta(ruta),
    parsearSvg(crudo),
  ]),
);

export function obtenerIcono(nombre: NombreIcono): SvgParseado {
  const icono = ARCHIVOS_ICONO.get(nombre);
  if (!icono) throw new Error(`Falta el archivo del ícono "${nombre}"`);
  return icono;
}
