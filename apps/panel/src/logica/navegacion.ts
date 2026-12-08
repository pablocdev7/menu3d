import { puede, type Accion, type Rol } from "@menu3d/shared";
import type { NombreIcono } from "../componentes/iconos/catalogo.js";

export interface ItemNavegacion {
  ruta: string;
  etiqueta: string;
  icono: NombreIcono;
  // La acción de la tabla de roles que habilita la sección.
  accion: Accion;
}

// Las 5 secciones, en el mismo orden en escritorio y en celular.
export const ITEMS_NAVEGACION: readonly ItemNavegacion[] = [
  {
    ruta: "/",
    etiqueta: "Inicio",
    icono: "inicio",
    accion: "ver_inicio_y_carta",
  },
  {
    ruta: "/carta",
    etiqueta: "Carta",
    icono: "carta",
    accion: "ver_inicio_y_carta",
  },
  {
    ruta: "/nuevo-plato",
    etiqueta: "Nuevo plato",
    icono: "nuevo-plato",
    accion: "pedir_platos",
  },
  { ruta: "/datos", etiqueta: "Datos", icono: "datos", accion: "ver_datos" },
  // Equipo: todos lo ven; el colaborador solo ve "Tu cuenta" (cerrar sesión).
  {
    ruta: "/equipo",
    etiqueta: "Equipo",
    icono: "equipo",
    accion: "ver_equipo",
  },
];

export interface ContextoNavegacion {
  rol: Rol;
  cantidadLocales: number;
}

export function itemsVisibles({ rol, cantidadLocales }: ContextoNavegacion) {
  return ITEMS_NAVEGACION.filter((item) =>
    puede(rol, item.accion, { cantidadLocales }),
  );
}
