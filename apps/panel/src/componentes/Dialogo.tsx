import { useEffect, useId, useRef, type ReactNode } from "react";
import { Boton } from "./Boton.js";
import estilos from "./Dialogo.module.css";

interface PropsDialogo {
  abierto: boolean;
  titulo: string;
  // Se llama al cerrar con Escape, tocando el fondo o con un botón.
  alCerrar: () => void;
  children?: ReactNode;
  // Botones de abajo. El principal va último (a la derecha o arriba en celular).
  acciones: ReactNode;
}

// Usa <dialog> con showModal(): el navegador se ocupa del foco atrapado,
// de Escape y de que el resto de la página quede inerte.
export function Dialogo({
  abierto,
  titulo,
  alCerrar,
  children,
  acciones,
}: PropsDialogo) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      className={estilos.dialogo}
      onClose={alCerrar}
      // Un toque en el fondo (fuera del contenido) cierra.
      onClick={(e) => {
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      {abierto && (
        <>
          <h2 id={idTitulo} className={estilos.titulo}>
            {titulo}
          </h2>
          {children && <div className={estilos.cuerpo}>{children}</div>}
          <div className={estilos.acciones}>{acciones}</div>
        </>
      )}
    </dialog>
  );
}

interface PropsConfirmar {
  abierto: boolean;
  titulo: string;
  texto: string;
  confirmar: string;
  cancelar?: string;
  peligro?: boolean;
  alConfirmar: () => void;
  alCancelar: () => void;
}

// Pregunta de sí o no, por ejemplo "¿Seguro? El precio cambia mucho".
export function Confirmar({
  abierto,
  titulo,
  texto,
  confirmar,
  cancelar = "Cancelar",
  peligro = false,
  alConfirmar,
  alCancelar,
}: PropsConfirmar) {
  return (
    <Dialogo
      abierto={abierto}
      titulo={titulo}
      alCerrar={alCancelar}
      acciones={
        <>
          <Boton variante="secundario" onClick={alCancelar}>
            {cancelar}
          </Boton>
          <Boton
            variante={peligro ? "peligro" : "principal"}
            onClick={alConfirmar}
          >
            {confirmar}
          </Boton>
        </>
      }
    >
      <p>{texto}</p>
    </Dialogo>
  );
}
