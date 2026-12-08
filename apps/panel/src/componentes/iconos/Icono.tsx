import { obtenerIcono, type NombreIcono } from "./catalogo.js";

interface PropsIcono {
  nombre: NombreIcono;
  tamano?: number;
  // Grosor del trazo; por defecto, el del archivo (1.8).
  grosor?: number;
  // Solo si el ícono es el único contenido de un botón o enlace.
  // Sin etiqueta, el ícono es decorativo y queda oculto para lectores de pantalla.
  etiqueta?: string;
  className?: string | undefined;
}

export function Icono({
  nombre,
  tamano = 24,
  grosor,
  etiqueta,
  className,
}: PropsIcono) {
  const { atributos, contenido } = obtenerIcono(nombre);
  const accesibilidad = etiqueta
    ? { role: "img", "aria-label": etiqueta }
    : { "aria-hidden": true };

  return (
    <svg
      {...atributos}
      {...(grosor !== undefined && { strokeWidth: grosor })}
      {...accesibilidad}
      width={tamano}
      height={tamano}
      focusable="false"
      className={className}
      // Contenido fijo de nuestros propios SVG (no viene del usuario).
      dangerouslySetInnerHTML={{ __html: contenido }}
    />
  );
}
