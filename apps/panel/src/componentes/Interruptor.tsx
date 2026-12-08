import estilos from "./Interruptor.module.css";

interface PropsInterruptor {
  encendido: boolean;
  // Nombre accesible, por ejemplo "Hay stock de Ojo de bife".
  etiqueta: string;
  alCambiar: (encendido: boolean) => void;
  deshabilitado?: boolean;
}

export function Interruptor({
  encendido,
  etiqueta,
  alCambiar,
  deshabilitado = false,
}: PropsInterruptor) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={encendido}
      aria-label={etiqueta}
      disabled={deshabilitado}
      className={estilos.interruptor}
      onClick={() => alCambiar(!encendido)}
    >
      <span className={estilos.perilla} aria-hidden="true" />
    </button>
  );
}
