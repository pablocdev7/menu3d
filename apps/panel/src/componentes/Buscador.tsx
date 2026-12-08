import a11y from "../estilos/accesibilidad.module.css";
import estilos from "./Buscador.module.css";
import { Icono } from "./iconos/Icono.js";

interface PropsBuscador {
  valor: string;
  alCambiar: (valor: string) => void;
  etiqueta: string;
  placeholder: string;
}

export function Buscador({
  valor,
  alCambiar,
  etiqueta,
  placeholder,
}: PropsBuscador) {
  return (
    <label className={estilos.buscador}>
      <Icono nombre="buscar" tamano={16} grosor={2} />
      <span className={a11y.soloLector}>{etiqueta}</span>
      <input
        className={estilos.entrada}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={placeholder}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
      />
    </label>
  );
}
