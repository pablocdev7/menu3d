import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useMostrarAviso } from "../componentes/Aviso.js";
import { Confirmar } from "../componentes/Dialogo.js";
import { restablecerDemo } from "../datos/index.js";
import estilos from "./MenuDemo.module.css";

const ID_MENU = "menu-demo";

// Chip "Demo" junto al usuario. Abre un menú (popover nativo: se cierra con
// Escape o tocando afuera) con "Restablecer datos de ejemplo".
export function MenuDemo() {
  const cliente = useQueryClient();
  const mostrarAviso = useMostrarAviso();
  const menu = useRef<HTMLDivElement>(null);
  const [confirmando, setConfirmando] = useState(false);

  const restablecer = useMutation({
    mutationFn: async () => {
      await restablecerDemo?.();
    },
    onSuccess: async () => {
      await cliente.invalidateQueries();
      mostrarAviso("Datos de ejemplo restablecidos");
    },
    onError: () =>
      mostrarAviso(
        "No pudimos restablecer los datos. Probá de nuevo.",
        "error",
      ),
  });

  return (
    <>
      <button
        type="button"
        className={estilos.chip}
        popoverTarget={ID_MENU}
        title="Estás usando datos de ejemplo"
      >
        Demo
      </button>
      <div id={ID_MENU} ref={menu} popover="auto" className={estilos.menu}>
        <button
          type="button"
          className={estilos.opcion}
          onClick={() => {
            menu.current?.hidePopover();
            setConfirmando(true);
          }}
        >
          Restablecer datos de ejemplo
        </button>
      </div>
      <Confirmar
        abierto={confirmando}
        titulo="¿Restablecer los datos de ejemplo?"
        texto="Se borran los cambios que hiciste en la demo: precios, stock y lo publicado."
        confirmar="Restablecer"
        peligro
        alConfirmar={() => {
          setConfirmando(false);
          restablecer.mutate();
        }}
        alCancelar={() => setConfirmando(false)}
      />
    </>
  );
}
