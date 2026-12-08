import { useRef, type KeyboardEvent } from "react";
import estilos from "./ControlSegmentado.module.css";

interface PropsControlSegmentado<T extends string> {
  opciones: readonly { valor: T; etiqueta: string }[];
  valor: T;
  alCambiar: (valor: T) => void;
  // Nombre del grupo para lectores de pantalla, por ejemplo "Mostrar".
  etiqueta: string;
  className?: string | undefined;
}

// radiogroup con foco itinerante: Tab entra a la opción elegida y las
// flechas cambian de opción, como un grupo de radios nativo.
export function ControlSegmentado<T extends string>({
  opciones,
  valor,
  alCambiar,
  etiqueta,
  className,
}: PropsControlSegmentado<T>) {
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  const mover = (evento: KeyboardEvent, indice: number) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      evento.key
    ];
    if (delta === undefined) return;
    evento.preventDefault();
    const siguiente = (indice + delta + opciones.length) % opciones.length;
    const opcion = opciones[siguiente];
    if (!opcion) return;
    alCambiar(opcion.valor);
    botones.current[siguiente]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      className={`${estilos.control} ${className ?? ""}`}
    >
      {opciones.map((opcion, i) => {
        const elegida = opcion.valor === valor;
        return (
          <button
            key={opcion.valor}
            ref={(el) => {
              botones.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={elegida}
            tabIndex={elegida ? 0 : -1}
            className={estilos.opcion}
            onClick={() => alCambiar(opcion.valor)}
            onKeyDown={(e) => mover(e, i)}
          >
            {opcion.etiqueta}
          </button>
        );
      })}
    </div>
  );
}
