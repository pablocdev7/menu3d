import type { Rol } from "@menu3d/shared";

// "Laura G." → "LG". Toma la primera letra de las dos primeras palabras.
export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const letras = palabras
    .slice(0, 2)
    .map((p) => p.charAt(0).toLocaleUpperCase("es"));
  return letras.join("");
}

// "Brasa & Copa" → "B". Para el cuadradito del local en la barra lateral.
export function inicialLocal(nombre: string): string {
  const letra = /\p{L}|\p{N}/u.exec(nombre)?.[0];
  return letra ? letra.toLocaleUpperCase("es") : "";
}

// El modelo no guarda género: se usa la forma "Dueño", "Encargado", "Colaborador".
export const ETIQUETA_ROL: Record<Rol, string> = {
  dueno: "Dueño",
  encargado: "Encargado",
  colaborador: "Colaborador",
};
