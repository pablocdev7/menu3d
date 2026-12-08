// Convierte el texto de un SVG del diseño en atributos (en camelCase, listos para JSX)
// y el contenido interno. Así <Icono> usa los archivos tal cual, sin copiar trazos a mano.

export interface SvgParseado {
  atributos: Record<string, string>;
  contenido: string;
}

// El tamaño lo pone <Icono>; xmlns lo agrega React solo.
const IGNORADOS = new Set(["xmlns", "width", "height"]);

const aCamello = (nombre: string) =>
  nombre.replace(/-([a-z])/g, (_, letra: string) => letra.toUpperCase());

export function parsearSvg(crudo: string): SvgParseado {
  const coincidencia = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(crudo);
  if (!coincidencia) throw new Error("El archivo no es un SVG");
  const [, textoAtributos = "", contenido = ""] = coincidencia;

  const atributos: Record<string, string> = {};
  for (const [, nombre, valor] of textoAtributos.matchAll(
    /([a-zA-Z:-]+)="([^"]*)"/g,
  )) {
    if (nombre && valor !== undefined && !IGNORADOS.has(nombre)) {
      atributos[aCamello(nombre)] = valor;
    }
  }
  if (!atributos.viewBox) throw new Error("Al SVG le falta el viewBox");
  return { atributos, contenido: contenido.trim() };
}
