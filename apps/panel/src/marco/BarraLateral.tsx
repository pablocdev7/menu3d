import { puede, type Sesion } from "@menu3d/shared";
import { Link, NavLink } from "react-router";
import { Icono } from "../componentes/iconos/Icono.js";
import a11y from "../estilos/accesibilidad.module.css";
import { itemsVisibles } from "../logica/navegacion.js";
import { ETIQUETA_ROL, iniciales, inicialLocal } from "../logica/textos.js";
import estilos from "./BarraLateral.module.css";

const ID_BARRA = "barra-lateral";

interface PropsBarraLateral {
  sesion: Sesion;
  plegada: boolean;
  alAlternar: () => void;
  esDemo: boolean;
}

export function BarraLateral({
  sesion,
  plegada,
  alAlternar,
  esDemo,
}: PropsBarraLateral) {
  const { usuario, localActual, rol, locales } = sesion;
  const ctx = { cantidadLocales: locales.length };
  // Plegada, los textos siguen ahí para lectores de pantalla, pero no se ven.
  const texto = plegada ? a11y.soloLector : undefined;

  const contenidoLocal = (
    <>
      <span className={estilos.inicial} aria-hidden="true">
        {inicialLocal(localActual.nombre)}
      </span>
      <span className={`${estilos.dosLineas} ${texto ?? ""}`}>
        <span className={estilos.localNombre}>{localActual.nombre}</span>
        <span className={estilos.localBarrio}>{localActual.barrio}</span>
      </span>
    </>
  );

  return (
    <nav
      id={ID_BARRA}
      aria-label="Secciones"
      className={`${estilos.barra} ${plegada ? estilos.plegada : ""}`}
    >
      <button
        type="button"
        className={estilos.botonPlegar}
        onClick={alAlternar}
        aria-expanded={!plegada}
        aria-controls={ID_BARRA}
      >
        <Icono
          nombre="plegar-menu"
          tamano={20}
          etiqueta={plegada ? "Desplegar menú" : "Plegar menú"}
        />
      </button>

      {puede(rol, "ver_multilocal", ctx) ? (
        <Link to="/locales" className={estilos.local} title="Cambiar de local">
          {contenidoLocal}
        </Link>
      ) : (
        <div className={estilos.local}>{contenidoLocal}</div>
      )}

      {itemsVisibles({ rol, cantidadLocales: locales.length }).map((item) => (
        <NavLink
          key={item.ruta}
          to={item.ruta}
          end={item.ruta === "/"}
          title={plegada ? item.etiqueta : undefined}
          className={({ isActive }) =>
            `${estilos.item} ${isActive ? estilos.activo : ""}`
          }
        >
          <Icono nombre={item.icono} tamano={18} className={estilos.icono} />
          <span className={texto}>{item.etiqueta}</span>
        </NavLink>
      ))}

      <div
        className={estilos.usuario}
        title={plegada ? `${usuario.nombre}, ${ETIQUETA_ROL[rol]}` : undefined}
      >
        <span className={estilos.avatar} aria-hidden="true">
          {iniciales(usuario.nombre)}
        </span>
        <span className={`${estilos.dosLineas} ${texto ?? ""}`}>
          <span className={estilos.usuarioNombre}>{usuario.nombre}</span>
          <span className={estilos.usuarioRol}>{ETIQUETA_ROL[rol]}</span>
        </span>
        {esDemo && !plegada && (
          <span className={estilos.chipDemo} title="Datos de ejemplo">
            Demo
          </span>
        )}
      </div>
    </nav>
  );
}
