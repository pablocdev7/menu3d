import type { Sesion } from "@menu3d/shared";
import { NavLink } from "react-router";
import { Icono } from "../componentes/iconos/Icono.js";
import { itemsVisibles } from "../logica/navegacion.js";
import estilos from "./BarraPestanas.module.css";

export function BarraPestanas({ sesion }: { sesion: Sesion }) {
  const items = itemsVisibles({
    rol: sesion.rol,
    cantidadLocales: sesion.locales.length,
  });

  return (
    <nav aria-label="Secciones" className={estilos.barra}>
      {items.map((item) => (
        <NavLink
          key={item.ruta}
          to={item.ruta}
          end={item.ruta === "/"}
          className={({ isActive }) =>
            `${estilos.item} ${isActive ? estilos.activo : ""}`
          }
        >
          <Icono nombre={item.icono} tamano={24} />
          {item.etiqueta}
        </NavLink>
      ))}
    </nav>
  );
}
