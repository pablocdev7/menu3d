import type { Plato } from "@menu3d/shared";
import { useState } from "react";
import { inicialLocal } from "../logica/textos.js";
import { tonoMiniatura, urlPoster } from "../logica/carta.js";
import estilos from "./Miniatura.module.css";

const BASE_CARTA = import.meta.env.VITE_URL_CARTA;

// Fotograma del video (póster). Sin póster, o si no carga, un bloque de color
// con la inicial del plato. Es decorativa: el nombre ya está al lado.
export function Miniatura({ plato }: { plato: Plato }) {
  const url = urlPoster(BASE_CARTA, plato.media?.poster);
  const [fallo, setFallo] = useState(false);

  if (url && !fallo) {
    return (
      <img
        className={estilos.miniatura}
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFallo(true)}
      />
    );
  }

  return (
    <span
      className={`${estilos.miniatura} ${estilos.bloque}`}
      style={{ background: tonoMiniatura(plato.id) }}
      aria-hidden="true"
    >
      {inicialLocal(plato.nombre)}
    </span>
  );
}
