import type { ReactNode } from "react";
import estilos from "./TituloPagina.module.css";

interface PropsTituloPagina {
  titulo: string;
  subtitulo?: string;
  // En el diseño, Carta, Datos, Inicio y Nuevo plato no llevan subtítulo en celular.
  subtituloEnCelular?: boolean;
  // Botón principal de la pantalla (por ejemplo, "Pedir un plato nuevo").
  accion?: ReactNode;
}

export function TituloPagina({
  titulo,
  subtitulo,
  subtituloEnCelular = true,
  accion,
}: PropsTituloPagina) {
  const claseSubtitulo = subtituloEnCelular
    ? estilos.subtitulo
    : `${estilos.subtitulo} ${estilos.soloEscritorio}`;

  return (
    <header className={estilos.encabezado}>
      <div>
        <h1 className={estilos.titulo}>{titulo}</h1>
        {subtitulo && <p className={claseSubtitulo}>{subtitulo}</p>}
      </div>
      {accion}
    </header>
  );
}
