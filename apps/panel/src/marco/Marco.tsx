import { useState } from "react";
import { Outlet } from "react-router";
import { Boton } from "../componentes/Boton.js";
import { esDemo } from "../datos/index.js";
import {
  almacenDelNavegador,
  guardarPlegado,
  leerPlegado,
} from "../logica/plegado.js";
import { TEXTOS_SESION, useSesion } from "../sesion/useSesion.js";
import { BarraLateral } from "./BarraLateral.js";
import { BarraPestanas } from "./BarraPestanas.js";
import estilos from "./Marco.module.css";

// Estructura de todas las pantallas con sesión: barra lateral (escritorio)
// o barra de pestañas (celular) y el contenido de la ruta en el medio.
export function Marco() {
  const { data: sesion, isPending, isError, refetch } = useSesion();
  const [plegada, setPlegada] = useState(() =>
    leerPlegado(almacenDelNavegador()),
  );

  const alternar = () => {
    const nueva = !plegada;
    setPlegada(nueva);
    guardarPlegado(almacenDelNavegador(), nueva);
  };

  if (isPending) {
    return (
      <div className={estilos.estado} role="status">
        <p className={estilos.estadoDetalle}>{TEXTOS_SESION.cargando}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={estilos.estado} role="alert">
        <p className={estilos.estadoTitulo}>{TEXTOS_SESION.errorTitulo}</p>
        <p className={estilos.estadoDetalle}>{TEXTOS_SESION.errorDetalle}</p>
        <Boton onClick={() => void refetch()}>{TEXTOS_SESION.reintentar}</Boton>
      </div>
    );
  }

  return (
    <div className={estilos.marco}>
      <a href="#contenido" className={estilos.saltar}>
        Ir al contenido
      </a>
      <BarraLateral
        sesion={sesion}
        plegada={plegada}
        alAlternar={alternar}
        esDemo={esDemo}
      />
      <main id="contenido" tabIndex={-1} className={estilos.contenido}>
        <Outlet context={sesion} />
      </main>
      <BarraPestanas sesion={sesion} />
    </div>
  );
}
